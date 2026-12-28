const {app,BrowserWindow,ipcMain,dialog}=require('electron');
const fs=require('node:fs/promises');
const path=require('node:path');
const {spawn}=require('node:child_process');
const readline=require('node:readline');
function createWindow(){const w=new BrowserWindow({width:1520,height:960,minWidth:1120,minHeight:720,backgroundColor:'#10131b',title:'Vocalizer Studio',webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false}});w.loadFile(path.join(__dirname,'index.html'))}
function callEngine(tool,args={}){
 const exe=path.join(__dirname,'..','tools','openutau-mcp','bin','ou-render.exe');
 return new Promise((resolve,reject)=>{
  const child=spawn(exe,['mcp'],{windowsHide:true,stdio:['pipe','pipe','pipe']});
  const rl=readline.createInterface({input:child.stdout,crlfDelay:Infinity});
  let id=1,finished=false,stderr='';
  const pending=new Map();
  const timer=setTimeout(()=>finish(new Error('Tempo limite do motor de síntese.')),180000);
  function finish(err,value){if(finished)return;finished=true;clearTimeout(timer);rl.close();try{child.kill()}catch{};err?reject(err):resolve(value)}
  child.stderr.on('data',d=>stderr=(stderr+d.toString()).slice(-3000));
  rl.on('line',line=>{let m;try{m=JSON.parse(line)}catch{return}if(m.id&&pending.has(m.id)){const cb=pending.get(m.id);pending.delete(m.id);m.error?finish(new Error(m.error.message||'Erro no motor')):cb(m.result)}});
  child.on('error',e=>finish(new Error('Não foi possível iniciar o motor. Execute tools\\setup-synthesizer.ps1. '+e.message)));
  child.on('exit',code=>{if(!finished)finish(new Error('Motor encerrado ('+code+'). '+stderr))});
  function request(method,params){return new Promise((res,rej)=>{const n=id++;pending.set(n,res);child.stdin.write(JSON.stringify({jsonrpc:'2.0',id:n,method,params})+'\n')})}
  (async()=>{try{await request('initialize',{protocolVersion:'2025-03-26',capabilities:{},clientInfo:{name:'VocalizerStudio',version:'0.8.0'}});child.stdin.write(JSON.stringify({jsonrpc:'2.0',method:'notifications/initialized',params:{}})+'\n');const r=await request('tools/call',{name:tool,arguments:args});if(r?.isError)throw new Error((r.content||[]).map(x=>x.text||'').join('\n'));finish(null,r)}catch(e){finish(e)}})();
 });
}
function textResult(r){if(r?.structuredContent)return r.structuredContent;const s=(r?.content||[]).filter(x=>x.type==='text').map(x=>x.text).join(String.fromCharCode(10));if(!s)throw new Error('O motor não retornou dados.');try{return JSON.parse(s)}catch{return s}}
ipcMain.handle('synth:list-singers',async()=>{const exe=path.join(__dirname,'..','tools','openutau-mcp','bin','ou-render.exe');await fs.access(exe).catch(()=>{throw new Error('Motor não instalado. Execute tools\\setup-synthesizer.ps1.')});return textResult(await callEngine('list_singers'))});
ipcMain.handle('synth:sing',async(_,p)=>{const out=path.join(app.getPath('temp'),'vocalizer-'+Date.now()+'.wav');const result=textResult(await callEngine('sing',{notes:p.notes,out_wav:out,singer:p.singer||null,bpm:p.bpm||120,natural_pitch:true}));const wav=await fs.readFile(out);await fs.unlink(out).catch(()=>{});return{info:result,wavBase64:wav.toString('base64')}});
ipcMain.handle('project:save',async(_,data)=>{const r=await dialog.showSaveDialog({defaultPath:'untitled.vocalizer.json',filters:[{name:'Vocalizer project',extensions:['json']}]});if(r.canceled)return{canceled:true};await fs.writeFile(r.filePath,JSON.stringify(data,null,2));return{canceled:false,filePath:r.filePath}});
ipcMain.handle('project:open',async()=>{const r=await dialog.showOpenDialog({properties:['openFile'],filters:[{name:'Vocalizer project',extensions:['json']}]});if(r.canceled)return{canceled:true};return{canceled:false,data:JSON.parse(await fs.readFile(r.filePaths[0],'utf8'))}});
ipcMain.handle('voicebank:create',async(_,payload)=>{if(!payload||!Array.isArray(payload.samples)||!payload.samples.length)throw new Error('Grave pelo menos um sample antes de salvar.');const picked=await dialog.showOpenDialog({title:'Escolha onde salvar a voicebank',properties:['openDirectory','createDirectory']});if(picked.canceled)return{canceled:true};const clean=s=>(String(s||'').trim().replace(/[<>:"/\\|?*]/g,'_').replace(/[. ]+$/,'').slice(0,80)||'Voicebank');const bankName=clean(payload.name);const bankDir=path.join(picked.filePaths[0],bankName);await fs.mkdir(bankDir,{recursive:true});const oto=[];for(let i=0;i<payload.samples.length;i++){const sample=payload.samples[i];const filename=clean(sample.filename||sample.alias||('sample_'+(i+1)))+'.wav';await fs.writeFile(path.join(bankDir,filename),Buffer.from(sample.wavBase64,'base64'));const alias=String(sample.alias||'').replace(/[=,\r\n]/g,' ').trim();oto.push(filename+'='+alias+',0,0,0,0,0')}const character=['name='+bankName,'author='+clean(payload.author||'Unknown'),'web='+String(payload.website||'').trim()].join('\r\n');await fs.writeFile(path.join(bankDir,'character.txt'),character+'\r\n','utf8');await fs.writeFile(path.join(bankDir,'readme.txt'),String(payload.terms||'Voicebank created with Vocalizer Studio.')+'\r\n','utf8');await fs.writeFile(path.join(bankDir,'oto.ini'),oto.join('\r\n')+'\r\n','utf8');return{canceled:false,path:bankDir,count:payload.samples.length}});
app.whenReady().then(()=>{createWindow();app.on('activate',()=>{if(!BrowserWindow.getAllWindows().length)createWindow()})});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit()});