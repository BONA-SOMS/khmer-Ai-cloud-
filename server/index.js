import express from "express";
import multer from "multer";
import crypto from "node:crypto";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
const upload = multer({storage:multer.memoryStorage(),limits:{fileSize:100*1024*1024,files:8}});
app.use(express.json({limit:"2mb"}));
app.use(express.static("dist"));

const COOKIE_NAME = "bona_session";
const SESSION_TTL = 7 * 24 * 60 * 60;
const loginAttempts = new Map();

function sign(value) {
  return crypto.createHmac("sha256", process.env.SESSION_SECRET || "missing-secret").update(value).digest("base64url");
}
function safeEqual(a,b) {
  const aa=Buffer.from(String(a)); const bb=Buffer.from(String(b));
  return aa.length===bb.length && crypto.timingSafeEqual(aa,bb);
}
function createSession() {
  const payload=Buffer.from(JSON.stringify({exp:Math.floor(Date.now()/1000)+SESSION_TTL,nonce:crypto.randomBytes(16).toString("hex")})).toString("base64url");
  return payload+"."+sign(payload);
}
function validSession(req) {
  const bearer=req.headers.authorization?.startsWith("Bearer ")?req.headers.authorization.slice(7):"";
  const raw=bearer || req.headers.cookie?.split(";").map(x=>x.trim()).find(x=>x.startsWith(COOKIE_NAME+"="))?.slice(COOKIE_NAME.length+1);
  if(!raw)return false;
  const [payload,signature]=raw.split(".");
  if(!payload||!signature||!safeEqual(signature,sign(payload)))return false;
  try { const data=JSON.parse(Buffer.from(payload,"base64url").toString("utf8")); return Number(data.exp)>Math.floor(Date.now()/1000); }
  catch { return false; }
}
function requireAuth(req,res,next) {
  if(!validSession(req))return res.status(401).json({error:"Please sign in to BONA CLOUD first."});
  next();
}
function secureCookie(req) {
  const https=req.secure || req.headers["x-forwarded-proto"]==="https";
  return COOKIE_NAME+"=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0"+(https?"; Secure":"");
}
function loginLimiter(req,res,next) {
  const ip=req.ip||req.socket.remoteAddress||"unknown";
  const now=Date.now(); const item=loginAttempts.get(ip)||{count:0,start:now};
  if(now-item.start>15*60*1000){item.count=0;item.start=now;}
  item.count++;loginAttempts.set(ip,item);
  if(item.count>8)return res.status(429).json({error:"Too many sign-in attempts. Try again in 15 minutes."});
  next();
}

app.get("/api/health",(_req,res)=>res.json({ok:true,service:"BONA Cloud AI",authenticationConfigured:Boolean(process.env.APP_ACCESS_PASSWORD&&process.env.SESSION_SECRET),providers:{anthropic:Boolean(process.env.ANTHROPIC_API_KEY),freellm:Boolean(process.env.FREELLM_API_KEY&&process.env.FREELLM_BASE_URL)}}));

app.get("/api/session",(req,res)=>res.json({authenticated:validSession(req)}));
app.post("/api/login",loginLimiter,(req,res)=>{
  const expected=process.env.APP_ACCESS_PASSWORD;
  const secret=process.env.SESSION_SECRET;
  if(!expected||!secret||secret.length<32)return res.status(503).json({error:"The owner has not finished configuring private access yet."});
  const supplied=typeof req.body?.password==="string"?req.body.password:"";
  if(!safeEqual(supplied,expected))return res.status(401).json({error:"That access password is incorrect."});
  const https=req.secure || req.headers["x-forwarded-proto"]==="https";
  res.setHeader("Set-Cookie",COOKIE_NAME+"="+createSession()+"; HttpOnly; SameSite=Strict; Path=/; Max-Age="+SESSION_TTL+(https?"; Secure":""));
  res.json({ok:true,token:createSession()});
});
app.post("/api/logout",(req,res)=>{res.setHeader("Set-Cookie",secureCookie(req));res.json({ok:true});});

app.post("/api/chat",requireAuth,async(req,res)=>{
 try {
  const {message,provider="anthropic",model,history=[]}=req.body||{};
  if(typeof message!=="string"||!message.trim())return res.status(400).json({error:"A message is required."});
  if(message.length>100000)return res.status(413).json({error:"This message is too large. Split it into smaller parts."});
  const past=Array.isArray(history)?history.slice(-12).filter(x=>["user","assistant"].includes(x.role)&&typeof x.content==="string").map(x=>({role:x.role,content:x.content.slice(0,12000)})):[];
  if(provider==="anthropic"){
   if(!process.env.ANTHROPIC_API_KEY)return res.status(503).json({error:"Anthropic is not configured on the server."});
   const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"content-type":"application/json","x-api-key":process.env.ANTHROPIC_API_KEY,"anthropic-version":"2023-06-01"},body:JSON.stringify({model:model||process.env.ANTHROPIC_MODEL||"claude-3-5-haiku-latest",max_tokens:2048,messages:[...past,{role:"user",content:message}]})});
   const d=await r.json();if(!r.ok)return res.status(r.status).json({error:d.error?.message||"Anthropic request failed."});
   return res.json({reply:(d.content||[]).filter(x=>x.type==="text").map(x=>x.text).join("\n")});
  }
  if(provider==="freellm"){
   if(!process.env.FREELLM_API_KEY||!process.env.FREELLM_BASE_URL)return res.status(503).json({error:"FreeLLM is not configured on the server."});
   const base=process.env.FREELLM_BASE_URL.replace(/\/$/,"");
   const r=await fetch(base+"/chat/completions",{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+process.env.FREELLM_API_KEY},body:JSON.stringify({model:model||process.env.FREELLM_MODEL||"default",messages:[...past,{role:"user",content:message}]})});
   const d=await r.json();if(!r.ok)return res.status(r.status).json({error:d.error?.message||"FreeLLM request failed."});
   return res.json({reply:d.choices?.[0]?.message?.content||""});
  }
  return res.status(400).json({error:"Unknown provider."});
 } catch(e) { return res.status(500).json({error:"The AI service could not complete this request."}); }
});

app.post("/api/upload",requireAuth,upload.array("files",8),(req,res)=>res.status(501).json({error:"Cloud storage is not configured yet. Files were not saved.",received:(req.files||[]).map(f=>({name:f.originalname,size:f.size,type:f.mimetype}))}));
app.get("*",(req,res)=>res.sendFile("index.html",{root:"dist"}));
const port=Number(process.env.PORT||3000);
app.listen(port,()=>console.log("BONA Cloud AI listening on "+port));
