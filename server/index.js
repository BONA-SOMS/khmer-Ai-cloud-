import express from "express";
import multer from "multer";
const app=express();
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:100*1024*1024,files:8}});
app.use(express.json({limit:"2mb"}));
app.use(express.static("dist"));
app.get("/api/health",(_req,res)=>res.json({ok:true,service:"BONA Cloud AI",providers:{anthropic:Boolean(process.env.ANTHROPIC_API_KEY),freellm:Boolean(process.env.FREELLM_API_KEY&&process.env.FREELLM_BASE_URL)}}));
app.post("/api/chat",async(req,res)=>{try{
 const {message,provider="anthropic",model,history=[]}=req.body||{};
 if(typeof message!=="string"||!message.trim())return res.status(400).json({error:"A message is required."});
 const past=Array.isArray(history)?history.slice(-12).filter(x=>["user","assistant"].includes(x.role)&&typeof x.content==="string").map(x=>({role:x.role,content:x.content.slice(0,12000)})):[];
 if(provider==="anthropic"){
  if(!process.env.ANTHROPIC_API_KEY)return res.status(503).json({error:"Anthropic is not configured. Add ANTHROPIC_API_KEY to your server environment."});
  const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"content-type":"application/json","x-api-key":process.env.ANTHROPIC_API_KEY,"anthropic-version":"2023-06-01"},body:JSON.stringify({model:model||process.env.ANTHROPIC_MODEL||"claude-3-5-haiku-latest",max_tokens:2048,messages:[...past,{role:"user",content:message}]})});
  const d=await r.json();if(!r.ok)return res.status(r.status).json({error:d.error?.message||"Anthropic request failed."});
  return res.json({reply:(d.content||[]).filter(x=>x.type==="text").map(x=>x.text).join("\n")});
 }
 if(provider==="freellm"){
  if(!process.env.FREELLM_API_KEY||!process.env.FREELLM_BASE_URL)return res.status(503).json({error:"FreeLLM is not configured. Set FREELLM_API_KEY and FREELLM_BASE_URL on the server."});
  const base=process.env.FREELLM_BASE_URL.replace(/\/$/,"");
  const r=await fetch(base+"/chat/completions",{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+process.env.FREELLM_API_KEY},body:JSON.stringify({model:model||process.env.FREELLM_MODEL||"default",messages:[...past,{role:"user",content:message}]})});
  const d=await r.json();if(!r.ok)return res.status(r.status).json({error:d.error?.message||"FreeLLM request failed."});
  return res.json({reply:d.choices?.[0]?.message?.content||""});
 }
 return res.status(400).json({error:"Unknown provider."});
 }catch(e){return res.status(500).json({error:"Server error: "+e.message})}});
app.post("/api/upload",upload.array("files",8),(req,res)=>res.status(501).json({error:"Cloud storage is not configured yet. No files were saved.",received:(req.files||[]).map(f=>({name:f.originalname,size:f.size,type:f.mimetype}))}));
app.get("*",(req,res)=>res.sendFile("index.html",{root:"dist"}));
const port=Number(process.env.PORT||3000);app.listen(port,()=>console.log("BONA Cloud AI listening on "+port));