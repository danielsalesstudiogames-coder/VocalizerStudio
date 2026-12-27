const {app,BrowserWindow,shell,ipcMain,dialog}=require('electron');
const fs=require('node:fs/promises');
const path=require('node:path');
const os=require('node:os');
const {spawn}=require('node:child_process');
let openUtauPreview=null;
const settingsPath=()=>path.join(app.getPath('userData'),'settings.json');
async function readSettings(){try{return JSON.parse(await fs.readFile(settingsPath(),'utf8'))}catch{return {openUtauPath:''}}}
async function writeSettings(data){await fs.mkdir(path.dirname(settingsPath()),{recursive:true});await fs.writeFile(settingsPath(),JSON.stringify(data,null,2))}
function launchOpenUtau(exe,file){return new Promise((resolve,reject)=>{const child=spawn(exe,[file],{detached:true,stdio:'ignore',windowsHide:false});child.once('error',reject);child.once('spawn',()=>{child.unref();resolve(child)})})}
function createWindow(){const w=new BrowserWindow({width:1480,height:940,minWidth:1050,minHeight:700,backgroundColor:'#10131b',title:'Vocalizer Studio',webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false}});w.loadFile(path.join(__dirname,'index.html'));w.webContents.setWindowOpenHandler(({url})=>{if(url.startsWith('https://'))shell.openExternal(url);return{action:'deny'}})}
ipcMain.handle('project:save',async(_,data)=>{const r=await dialog.showSaveDialog({defaultPath:'untitled.vocalizer.json',filters:[{name:'Vocalizer project',extensions:['json']}]});if(r.canceled)return{canceled:true};await fs.writeFile(r.filePath,JSON.stringify(data,null,2));return{canceled:false,filePath:r.filePath}});
ipcMain.handle('project:open',async()=>{const r=await dialog.showOpenDialog({properties:['openFile'],filters:[{name:'Vocalizer project',extensions:['json']}]});if(r.canceled)return{canceled:true};return{canceled:false,data:JSON.parse(await fs.readFile(r.filePaths[0],'utf8'))}});
ipcMain.handle('openutau:choose',async()=>{const r=await dialog.showOpenDialog({properties:['openFile'],filters:[{name:'OpenUtau executable',extensions:['exe']}]});if(r.canceled)return{canceled:true};const s=await readSettings();s.openUtauPath=r.filePaths[0];await writeSettings(s);return{canceled:false,path:s.openUtauPath}});
ipcMain.handle('openutau:status',async()=>{const s=await readSettings();return{configured:!!s.openUtauPath,path:s.openUtauPath||''}});
ipcMain.handle('openutau:export-and-launch',async(_,ust)=>{const r=await dialog.showSaveDialog({defaultPath:'VocalizerSong.ust',filters:[{name:'UTAU/OpenUtau sequence',extensions:['ust']}]});if(r.canceled)return{canceled:true};await fs.writeFile(r.filePath,ust,'utf8');const s=await readSettings();if(!s.openUtauPath)return{canceled:false,filePath:r.filePath,launched:false,reason:'Configure o OpenUtau primeiro.'};try{await launchOpenUtau(s.openUtauPath,r.filePath);return{canceled:false,filePath:r.filePath,launched:true}}catch(e){return{canceled:false,filePath:r.filePath,launched:false,reason:e.message}}});
ipcMain.handle('openutau:preview',async(_,ust)=>{const s=await readSettings();if(!s.openUtauPath)return{launched:false,reason:'Conecte o OpenUtau primeiro.'};try{if(openUtauPreview&&!openUtauPreview.killed)openUtauPreview.kill();const file=path.join(os.tmpdir(),'VocalizerPreview-'+Date.now()+'.ust');await fs.writeFile(file,ust,'utf8');openUtauPreview=await launchOpenUtau(s.openUtauPath,file);return{launched:true,filePath:file}}catch(e){openUtauPreview=null;return{launched:false,reason:e.message}}});
ipcMain.handle('openutau:stop-preview',async()=>{if(openUtauPreview&&!openUtauPreview.killed){try{openUtauPreview.kill()}catch{}openUtauPreview=null;return{stopped:true}}return{stopped:false}});
app.whenReady().then(()=>{createWindow();app.on('activate',()=>{if(!BrowserWindow.getAllWindows().length)createWindow()})});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit()});
