const {app,BrowserWindow,ipcMain,dialog}=require('electron');
const fs=require('node:fs/promises');
const path=require('node:path');
function createWindow(){const w=new BrowserWindow({width:1480,height:940,minWidth:1050,minHeight:700,backgroundColor:'#10131b',title:'Vocalizer Studio',webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false}});w.loadFile(path.join(__dirname,'index.html'))}
ipcMain.handle('project:save',async(_,data)=>{const r=await dialog.showSaveDialog({defaultPath:'untitled.vocalizer.json',filters:[{name:'Vocalizer project',extensions:['json']}]});if(r.canceled)return{canceled:true};await fs.writeFile(r.filePath,JSON.stringify(data,null,2));return{canceled:false,filePath:r.filePath}});
ipcMain.handle('project:open',async()=>{const r=await dialog.showOpenDialog({properties:['openFile'],filters:[{name:'Vocalizer project',extensions:['json']}]});if(r.canceled)return{canceled:true};return{canceled:false,data:JSON.parse(await fs.readFile(r.filePaths[0],'utf8'))}});
app.whenReady().then(()=>{createWindow();app.on('activate',()=>{if(!BrowserWindow.getAllWindows().length)createWindow()})});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit()});
