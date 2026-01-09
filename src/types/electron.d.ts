export interface ElectronAPI {
  getDrives: () => Promise<DriveInfo[]>
  readDirectory: (dirPath: string) => Promise<FileItem[]>
  createDirectory: (dirPath: string, name: string) => Promise<{ success: boolean; path: string }>
  createFile: (dirPath: string, name: string) => Promise<{ success: boolean; path: string }>
  deleteItem: (itemPath: string) => Promise<{ success: boolean }>
  renameItem: (oldPath: string, newName: string) => Promise<{ success: boolean; path: string }>
  copyItem: (sourcePath: string, targetDir: string) => Promise<{ success: boolean; path: string }>
  moveItem: (sourcePath: string, targetDir: string) => Promise<{ success: boolean; path: string }>
  getFileStats: (filePath: string) => Promise<FileStats>
  readFileContent: (filePath: string) => Promise<string>
  writeFileContent: (filePath: string, content: string) => Promise<{ success: boolean }>
  openItem: (itemPath: string) => Promise<{ success: boolean }>
  showItemInFolder: (itemPath: string) => Promise<{ success: boolean }>
  selectDirectory: () => Promise<string | null>
  selectFile: () => Promise<string[]>
  saveDialog: (defaultName: string) => Promise<string | null>
  searchFiles: (dirPath: string, searchTerm: string, maxDepth?: number) => Promise<FileItem[]>
}

export interface DriveInfo {
  name: string
  label: string
  size: number
  freeSpace: number
}

export interface FileItem {
  name: string
  path: string
  isDirectory: boolean
  size: number
  modified: Date
  created?: Date
}

export interface FileStats {
  name: string
  path: string
  size: number
  modified: Date
  created: Date
  isDirectory: boolean
  isFile: boolean
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}