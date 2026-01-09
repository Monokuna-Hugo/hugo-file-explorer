const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron')
const path = require('path')
const fs = require('fs').promises
const fsSync = require('fs')
const os = require('os')

let mainWindow

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    icon: path.join(__dirname, '../assets/icon.png'),
  })

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools({mode:'bottom'})
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

ipcMain.handle('get-drives', async () => {
  if (process.platform === 'win32') {
    const drives = []
    const { exec } = require('child_process')
    
    return new Promise((resolve) => {
      exec('powershell -Command "Get-PSDrive -PSProvider FileSystem | Select-Object Name,Used,Free | ConvertTo-Json"', (error, stdout) => {
        if (error) {
          console.error('Error getting drives:', error)
          resolve([{ name: 'C:', label: 'Local Disk', size: 0, freeSpace: 0 }])
          return
        }
        
        try {
          const drivesData = JSON.parse(stdout)
          drivesData.forEach(drive => {
            if (drive.Name && drive.Name.match(/^[A-Z]$/)) {
              drives.push({
                name: drive.Name + ':',
                label: 'Local Disk',
                size: drive.Used || 0,
                freeSpace: drive.Free || 0,
              })
            }
          })
        } catch (parseError) {
          console.error('Error parsing drives data:', parseError)
          resolve([{ name: 'C:', label: 'Local Disk', size: 0, freeSpace: 0 }])
        }
        
        resolve(drives)
      })
    })
  } else if (process.platform === 'darwin') {
    return [{ name: '/', label: 'Macintosh HD', size: 0, freeSpace: 0 }]
  } else {
    return [{ name: '/', label: 'Root', size: 0, freeSpace: 0 }]
  }
})

ipcMain.handle('read-directory', async (event, dirPath) => {
  try {
    const files = await fs.readdir(dirPath, { withFileTypes: true })
    const result = []
    
    for (const file of files) {
      try {
        const fullPath = path.join(dirPath, file.name)
        const stats = await fs.stat(fullPath)
        result.push({
          name: file.name,
          path: fullPath,
          isDirectory: file.isDirectory(),
          size: stats.size,
          modified: stats.mtime,
          created: stats.birthtime,
        })
      } catch (error) {
        console.error(`Error reading ${file.name}:`, error)
      }
    }
    
    return result
  } catch (error) {
    throw new Error(`Failed to read directory: ${error.message}`)
  }
})

ipcMain.handle('create-directory', async (event, dirPath, name) => {
  try {
    const fullPath = path.join(dirPath, name)
    await fs.mkdir(fullPath)
    return { success: true, path: fullPath }
  } catch (error) {
    throw new Error(`Failed to create directory: ${error.message}`)
  }
})

ipcMain.handle('create-file', async (event, dirPath, name) => {
  try {
    const fullPath = path.join(dirPath, name)
    await fs.writeFile(fullPath, '')
    return { success: true, path: fullPath }
  } catch (error) {
    throw new Error(`Failed to create file: ${error.message}`)
  }
})

ipcMain.handle('delete-item', async (event, itemPath) => {
  try {
    const stats = await fs.stat(itemPath)
    if (stats.isDirectory()) {
      await fs.rm(itemPath, { recursive: true, force: true })
    } else {
      await fs.unlink(itemPath)
    }
    return { success: true }
  } catch (error) {
    throw new Error(`Failed to delete item: ${error.message}`)
  }
})

ipcMain.handle('rename-item', async (event, oldPath, newName) => {
  try {
    const dirPath = path.dirname(oldPath)
    const newPath = path.join(dirPath, newName)
    await fs.rename(oldPath, newPath)
    return { success: true, path: newPath }
  } catch (error) {
    throw new Error(`Failed to rename item: ${error.message}`)
  }
})

ipcMain.handle('copy-item', async (event, sourcePath, targetDir) => {
  try {
    const fileName = path.basename(sourcePath)
    const targetPath = path.join(targetDir, fileName)
    
    const stats = await fs.stat(sourcePath)
    if (stats.isDirectory()) {
      await copyDirectory(sourcePath, targetPath)
    } else {
      await fs.copyFile(sourcePath, targetPath)
    }
    
    return { success: true, path: targetPath }
  } catch (error) {
    throw new Error(`Failed to copy item: ${error.message}`)
  }
})

async function copyDirectory(source, target) {
  await fs.mkdir(target, { recursive: true })
  const entries = await fs.readdir(source, { withFileTypes: true })
  
  for (const entry of entries) {
    const srcPath = path.join(source, entry.name)
    const destPath = path.join(target, entry.name)
    
    if (entry.isDirectory()) {
      await copyDirectory(srcPath, destPath)
    } else {
      await fs.copyFile(srcPath, destPath)
    }
  }
}

ipcMain.handle('move-item', async (event, sourcePath, targetDir) => {
  try {
    const fileName = path.basename(sourcePath)
    const targetPath = path.join(targetDir, fileName)
    await fs.rename(sourcePath, targetPath)
    return { success: true, path: targetPath }
  } catch (error) {
    throw new Error(`Failed to move item: ${error.message}`)
  }
})

ipcMain.handle('get-file-stats', async (event, filePath) => {
  try {
    const stats = await fs.stat(filePath)
    return {
      name: path.basename(filePath),
      path: filePath,
      size: stats.size,
      modified: stats.mtime,
      created: stats.birthtime,
      isDirectory: stats.isDirectory(),
      isFile: stats.isFile(),
    }
  } catch (error) {
    throw new Error(`Failed to get file stats: ${error.message}`)
  }
})

ipcMain.handle('read-file-content', async (event, filePath) => {
  try {
    const content = await fs.readFile(filePath, 'utf-8')
    return content
  } catch (error) {
    throw new Error(`Failed to read file: ${error.message}`)
  }
})

ipcMain.handle('write-file-content', async (event, filePath, content) => {
  try {
    await fs.writeFile(filePath, content, 'utf-8')
    return { success: true }
  } catch (error) {
    throw new Error(`Failed to write file: ${error.message}`)
  }
})

ipcMain.handle('open-item', async (event, itemPath) => {
  try {
    await shell.openPath(itemPath)
    return { success: true }
  } catch (error) {
    throw new Error(`Failed to open item: ${error.message}`)
  }
})

ipcMain.handle('show-item-in-folder', async (event, itemPath) => {
  try {
    shell.showItemInFolder(itemPath)
    return { success: true }
  } catch (error) {
    throw new Error(`Failed to show item in folder: ${error.message}`)
  }
})

ipcMain.handle('select-directory', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
  })
  
  if (result.canceled) {
    return null
  }
  
  return result.filePaths[0]
})

ipcMain.handle('select-file', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile', 'multiSelections'],
  })
  
  if (result.canceled) {
    return []
  }
  
  return result.filePaths
})

ipcMain.handle('save-dialog', async (event, defaultName) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    defaultPath: defaultName,
  })
  
  if (result.canceled) {
    return null
  }
  
  return result.filePath
})

ipcMain.handle('search-files', async (event, dirPath, searchTerm, maxDepth = 3) => {
  const results = []
  const searchedPaths = new Set()
  
  async function searchDirectory(currentPath, depth = 0) {
    if (depth > maxDepth) return
    
    try {
      const files = await fs.readdir(currentPath, { withFileTypes: true })
      
      for (const file of files) {
        const fullPath = path.join(currentPath, file.name)
        
        if (file.name.toLowerCase().includes(searchTerm.toLowerCase())) {
          try {
            const stats = await fs.stat(fullPath)
            results.push({
              name: file.name,
              path: fullPath,
              isDirectory: file.isDirectory(),
              size: stats.size,
              modified: stats.mtime,
            })
          } catch (error) {
            console.error(`Error getting stats for ${fullPath}:`, error)
          }
        }
        
        if (file.isDirectory() && !searchedPaths.has(fullPath)) {
          searchedPaths.add(fullPath)
          await searchDirectory(fullPath, depth + 1)
        }
      }
    } catch (error) {
      console.error(`Error searching ${currentPath}:`, error)
    }
  }
  
  await searchDirectory(dirPath)
  return results
})