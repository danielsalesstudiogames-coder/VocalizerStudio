const {app,BrowserWindow,shell,ipcMain,dialog}=require('electron');
const fs=require('node:fs/promises');
const path=require('node:path');
const os=require('node:os');
const https=require('node:https');
const {spawn,execFile}=require('node:child_process');
const {promisify}=require('node:util');
const execFileAsync=promisify(execFile);
let openUtauPreview=null;
let openUtauPreviewPid=null;
let previewStopInProgress=false;
const appData=()=>path.join(app.getPath('userData'),'OpenUtau');
const settingsPath=()=>path.join(app.getPath('userData'),'settings.json');
async function readSettings(){try{return JSON.parse(await fs.readFile(settingsPath(),'utf8'))}catch{return {openUtauPath:''}}}
async function writeSettings(data){await fs.mkdir(path.dirname(settingsPath()),{recursive:true});await fs.writeFile(settingsPath(),JSON.stringify(data,null,2))}
async function findExe(dir){for(const item of await fs.readdir(dir,{withFileTypes:true})){const full=path.join(dir,item.name);if(item.isFile()&&item.name.toLowerCase()==='openutau.exe')return full;if(item.isDirectory()){const found=await findExe(full).catch(()=>null);if(found)return found}}return null}
function download(url,dest,redirects=5){return new Promise((resolve,reject)=>{https.get(url,res=>{if([301,302,303,307,308].includes(res.statusCode)){res.resume();if(!res.headers.location||redirects<=0)return reject(new Error('Redirecionamento inválido no download oficial.'));return resolve(download(new URL(res.headers.location,url).toString(),dest,redirects-1))}if(res.statusCode!==200){res.resume();return reject(new Error('Download do OpenUtau falhou: HTTP '+res.statusCode))}const out=require('node:fs').createWriteStream(dest);res.pipe(out);out.on('finish',()=>out.close(resolve));out.on('error',reject)}).on('error',reject)})}
async function performOpenUtauSetup(sendStatus=()=>{}){const settings=await readSettings();if(settings.openUtauPath){try{await fs.access(settings.openUtauPath);return settings.openUtauPath}catch{}}
 const dir=appData();await fs.mkdir(dir,{recursive:true});let exe=await findExe(dir);if(exe){settings.openUtauPath=exe;await writeSettings(settings);return exe}
 sendStatus('Baixando OpenUtau oficial para Windows x64…');const zip=path.join(app.getPath('userData'),'OpenUtau-win-x64.zip');const url='https://github.com/stakira/OpenUtau/releases/latest/download/OpenUtau-win-x64.zip';await download(url,zip);
 sendStatus('Extraindo OpenUtau…');await execFileAsync('powershell.exe',['-NoProfile','-NonInteractive','-Command',`Expand-Archive -LiteralPath '${zip.replace(/'/g,"''")}' -DestinationPath '${dir.replace(/'/g,"''")}' -Force`],{windowsHide:true,maxBuffer:10*1024*1024});
 await fs.unlink(zip).catch(()=>{});exe=await findExe(dir);if(!exe)throw new Error('O download terminou, mas OpenUtau.exe não foi encontrado no pacote.');settings.openUtauPath=exe;await writeSettings(settings);sendStatus('OpenUtau instalado.');return exe
}
let openUtauSetupPromise=null;
function ensureOpenUtau(sendStatus=()=>{}){if(!openUtauSetupPromise)openUtauSetupPromise=performOpenUtauSetup(sendStatus).finally(()=>{openUtauSetupPromise=null});return openUtauSetupPromise}
function launchOpenUtau(exe,file){return new Promise((resolve,reject)=>{const child=spawn(exe,[file],{detached:false,stdio:'ignore',windowsHide:false});child.once('error',reject);child.once('spawn',()=>resolve(child))})}
function createWindow(){const w=new BrowserWindow({width:1480,height:940,minWidth:1050,minHeight:700,backgroundColor:'#10131b',title:'Vocalizer Studio',webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false}});w.loadFile(path.join(__dirname,'index.html'));w.webContents.setWindowOpenHandler(({url})=>{if(url.startsWith('https://'))shell.openExternal(url);return{action:'deny'}});return w}
ipcMain.handle('project:save',async(_,data)=>{const r=await dialog.showSaveDialog({defaultPath:'untitled.vocalizer.json',filters:[{name:'Vocalizer project',extensions:['json']}]});if(r.canceled)return{canceled:true};await fs.writeFile(r.filePath,JSON.stringify(data,null,2));return{canceled:false,filePath:r.filePath}});
ipcMain.handle('project:open',async()=>{const r=await dialog.showOpenDialog({properties:['openFile'],filters:[{name:'Vocalizer project',extensions:['json']}]});if(r.canceled)return{canceled:true};return{canceled:false,data:JSON.parse(await fs.readFile(r.filePaths[0],'utf8'))}});
ipcMain.handle('openutau:install',async event=>{try{const exe=await ensureOpenUtau(msg=>event.sender.send('openutau:install-progress',msg));return{installed:true,path:exe}}catch(e){return{installed:false,reason:e.message}}});
ipcMain.handle('openutau:status',async()=>{const s=await readSettings();if(s.openUtauPath){try{await fs.access(s.openUtauPath);return{configured:true,path:s.openUtauPath}}catch{}}const exe=await findExe(appData()).catch(()=>null);return{configured:!!exe,path:exe||''}});
ipcMain.handle('openutau:export-and-launch',async(_,ust)=>{const r=await dialog.showSaveDialog({defaultPath:'VocalizerSong.ust',filters:[{name:'UTAU/OpenUtau sequence',extensions:['ust']}]});if(r.canceled)return{canceled:true};await fs.writeFile(r.filePath,ust,'utf8');try{const exe=await ensureOpenUtau();await launchOpenUtau(exe,r.filePath);return{canceled:false,filePath:r.filePath,launched:true}}catch(e){return{canceled:false,filePath:r.filePath,launched:false,reason:e.message}}});
ipcMain.handle('openutau:preview',async(_,ust)=>{try{const exe=await ensureOpenUtau();await stopOpenUtauPreview();const file=path.join(os.tmpdir(),'VocalizerPreview-'+Date.now()+'.ust');await fs.writeFile(file,ust,'utf8');openUtauPreview=await launchOpenUtau(exe,file);openUtauPreviewPid=openUtauPreview.pid;openUtauPreview.once('exit',()=>{openUtauPreview=null;openUtauPreviewPid=null});return{launched:true,filePath:file,pid:openUtauPreviewPid}}catch(e){openUtauPreview=null;openUtauPreviewPid=null;return{launched:false,reason:e.message}}});
async function stopOpenUtauPreview(){if(previewStopInProgress)return true;previewStopInProgress=true;try{const pid=openUtauPreviewPid||openUtauPreview?.pid;if(pid&&process.platform==='win32'){try{await execFileAsync('taskkill.exe',['/PID',String(pid),'/T','/F'],{windowsHide:true})}catch{}}else if(openUtauPreview&&!openUtauPreview.killed){try{openUtauPreview.kill('SIGTERM')}catch{}}openUtauPreview=null;openUtauPreviewPid=null;return true}finally{previewStopInProgress=false}}
ipcMain.handle('openutau:stop-preview',async()=>({stopped:await stopOpenUtauPreview()}));
app.whenReady().then(()=>{const w=createWindow();setTimeout(()=>{ensureOpenUtau(msg=>{if(!w.isDestroyed())w.webContents.send('openutau:install-progress',msg)}).then(()=>{if(!w.isDestroyed())w.webContents.send('openutau:install-progress','OpenUtau pronto para usar.')}).catch(e=>{if(!w.isDestroyed())w.webContents.send('openutau:install-progress','Instalação automática não concluída: '+e.message)})},1200);app.on('activate',()=>{if(!BrowserWindow.getAllWindows().length)createWindow()})});
app.on('window-all-closed',()=>{stopOpenUtauPreview().finally(()=>{if(process.platform!=='darwin')app.quit()})});
