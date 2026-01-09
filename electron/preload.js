const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  getDrives: () => ipcRenderer.invoke('get-drives'),
  readDirectory: (dirPath) => ipcRenderer.invoke('read-directory', dirPath),
  createDirectory: (dirPath, name) => ipcRenderer.invoke('create-directory', dirPath, name),
  createFile: (dirPath, name) => ipcRenderer.invoke('create-file', dirPath, name),
  deleteItem: (itemPath) => ipcRenderer.invoke('delete-item', itemPath),
  renameItem: (oldPath, newName) => ipcRenderer.invoke('rename-item', oldPath, newName),
  copyItem: (sourcePath, targetDir) => ipcRenderer.invoke('copy-item', sourcePath, targetDir),
  moveItem: (sourcePath, targetDir) => ipcRenderer.invoke('move-item', sourcePath, targetDir),
  getFileStats: (filePath) => ipcRenderer.invoke('get-file-stats', filePath),
  readFileContent: (filePath) => ipcRenderer.invoke('read-file-content', filePath),
  writeFileContent: (filePath, content) => ipcRenderer.invoke('write-file-content', filePath, content),
  openItem: (itemPath) => ipcRenderer.invoke('open-item', itemPath),
  showItemInFolder: (itemPath) => ipcRenderer.invoke('show-item-in-folder', itemPath),
  selectDirectory: () => ipcRenderer.invoke('select-directory'),
  selectFile: () => ipcRenderer.invoke('select-file'),
  saveDialog: (defaultName) => ipcRenderer.invoke('save-dialog', defaultName),
  searchFiles: (dirPath, searchTerm, maxDepth) => ipcRenderer.invoke('search-files', dirPath, searchTerm, maxDepth),
})