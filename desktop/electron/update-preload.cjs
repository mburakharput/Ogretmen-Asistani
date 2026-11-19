'use strict';
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('teacherSignedUpdates',Object.freeze({
 check:()=>ipcRenderer.invoke('teacher-update:check'),
 download:()=>ipcRenderer.invoke('teacher-update:download')
}));
