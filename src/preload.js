const{contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('vocalStudio',{appVersion:'0.6.0',saveProject:data=>ipcRenderer.invoke('project:save',data),openProject:()=>ipcRenderer.invoke('project:open')});
