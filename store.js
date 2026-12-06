const fs = require("node:fs/promises");
const path = require("node:path");
const dir = path.join(process.cwd(),"data");
const file = path.join(dir,"users.json");
let state = { users: {} };
let queue = Promise.resolve();
async function loadStore() {
 await fs.mkdir(dir,{recursive:true});
 try { const parsed=JSON.parse(await fs.readFile(file,"utf8")); state={users:parsed.users||{}}; }
 catch(e) { if(e.code!=="ENOENT") throw e; await saveStore(); }
}
function saveStore() {
 const job=queue.then(async()=>{ await fs.mkdir(dir,{recursive:true}); const tmp=file+".tmp"; await fs.writeFile(tmp,JSON.stringify(state,null,2),"utf8"); await fs.rename(tmp,file); });
 queue=job.catch(e=>console.error("Storage write failed:",e));
 return job;
}
function ensureUser(id,from={}) {
 const key=String(id); let changed=false;
 if(!state.users[key]) { state.users[key]={id:key,firstName:from.first_name||"",username:from.username||"",language:"ar",createdAt:new Date().toISOString()}; changed=true; }
 else { const u=state.users[key]; if(from.first_name&&u.firstName!==from.first_name){u.firstName=from.first_name;changed=true;} if(from.username&&u.username!==from.username){u.username=from.username;changed=true;} }
 if(changed) saveStore().catch(()=>{}); return state.users[key];
}
function getUser(id){return state.users[String(id)]||null;}
async function setLanguage(id,language){if(!["ar","en"].includes(language))throw new Error("Unsupported language");ensureUser(id);state.users[String(id)].language=language;await saveStore();}
function getStats(){return {users:Object.keys(state.users).length};}
module.exports={loadStore,saveStore,ensureUser,getUser,setLanguage,getStats};
