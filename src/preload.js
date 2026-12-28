const{contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('vocalStudio',{appVersion:'0.7.0',saveProject:data=>ipcRenderer.invoke('project:save',data),openProject:()=>ipcRenderer.invoke('project:open'),createVoicebank:data=>ipcRenderer.invoke('voicebank:create',data)});
