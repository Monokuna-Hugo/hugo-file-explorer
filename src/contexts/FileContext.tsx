import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'

export interface FileItem {
  name: string
  path: string
  isDirectory: boolean
  size: number
  modified: Date
  created?: Date
}

export interface DriveInfo {
  name: string
  label: string
  size: number
  freeSpace: number
}

interface FileContextType {
  currentPath: string
  files: FileItem[]
  drives: DriveInfo[]
  loading: boolean
  error: string | null
  selectedFiles: FileItem[]
  viewMode: 'list' | 'grid'
  clipboard: { items: FileItem[]; operation: 'copy' | 'move' } | null
  navigateTo: (path: string) => Promise<void>
  navigateUp: () => Promise<void>
  refresh: () => Promise<void>
  selectFile: (file: FileItem) => void
  selectMultipleFiles: (files: FileItem[]) => void
  clearSelection: () => void
  createDirectory: (name: string) => Promise<void>
  createFile: (name: string) => Promise<void>
  deleteSelected: () => Promise<void>
  renameItem: (item: FileItem, newName: string) => Promise<void>
  copyToClipboard: (items: FileItem[]) => void
  cutToClipboard: (items: FileItem[]) => void
  pasteFromClipboard: () => Promise<void>
  setViewMode: (mode: 'list' | 'grid') => void
  searchFiles: (searchTerm: string, maxDepth?: number) => Promise<FileItem[]>
}

const FileContext = createContext<FileContextType | undefined>(undefined)

export const FileProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPath, setCurrentPath] = useState<string>('')
  const [files, setFiles] = useState<FileItem[]>([])
  const [drives, setDrives] = useState<DriveInfo[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedFiles, setSelectedFiles] = useState<FileItem[]>([])
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list')
  const [clipboard, setClipboard] = useState<{ items: FileItem[]; operation: 'copy' | 'move' } | null>(null)

  useEffect(() => {
    const initializeApp = async () => {
      console.log('FileContext: Initializing app...')
      await loadDrives()
      console.log('FileContext: Drives loaded, currentPath:', currentPath)
      if (!currentPath) {
        await loadInitialPath()
      }
    }
    initializeApp()
  }, [])

  const loadDrives = async () => {
    try {
      console.log('FileContext: Loading drives...')
      
      if (typeof window.electronAPI === 'undefined') {
        console.log('FileContext: Running in browser mode, using mock drives')
        const mockDrives = [
          { name: 'C:', label: 'Local Disk', size: 213204156416, freeSpace: 776646656 },
          { name: 'D:', label: 'Data', size: 649884270592, freeSpace: 157187895296 },
          { name: 'E:', label: 'Backup', size: 829780828160, freeSpace: 194425548800 },
        ]
        setDrives(mockDrives)
        return
      }
      
      const drivesData = await window.electronAPI.getDrives()
      console.log('FileContext: Drives data received:', drivesData)
      setDrives(drivesData)
    } catch (err) {
      console.error('FileContext: Failed to load drives:', err)
      setError('Failed to load drives')
    }
  }

  const loadInitialPath = async () => {
    try {
      console.log('FileContext: Loading initial path, drives:', drives)
      
      if (drives.length > 0) {
        const defaultPath = drives[0].name
        console.log('FileContext: Default path:', defaultPath)
        await navigateTo(defaultPath)
      }
    } catch (err) {
      console.error('FileContext: Failed to load initial path:', err)
      setError('Failed to load initial path')
    }
  }

  const navigateTo = async (path: string) => {
    setLoading(true)
    setError(null)
    try {
      if (typeof window.electronAPI === 'undefined') {
        console.log('FileContext: Running in browser mode, using mock files for:', path)
        
        const driveFiles: Record<string, FileItem[]> = {
          'C:': [
            { name: 'Documents', path: 'C:\\Documents', isDirectory: true, size: 0, modified: new Date() },
            { name: 'Downloads', path: 'C:\\Downloads', isDirectory: true, size: 0, modified: new Date() },
            { name: 'Pictures', path: 'C:\\Pictures', isDirectory: true, size: 0, modified: new Date() },
            { name: 'Music', path: 'C:\\Music', isDirectory: true, size: 0, modified: new Date() },
            { name: 'Videos', path: 'C:\\Videos', isDirectory: true, size: 0, modified: new Date() },
            { name: 'readme.txt', path: 'C:\\readme.txt', isDirectory: false, size: 1024, modified: new Date() },
            { name: 'image.png', path: 'C:\\image.png', isDirectory: false, size: 2048, modified: new Date() },
            { name: 'document.pdf', path: 'C:\\document.pdf', isDirectory: false, size: 4096, modified: new Date() },
          ],
          'D:': [
            { name: 'Projects', path: 'D:\\Projects', isDirectory: true, size: 0, modified: new Date() },
            { name: 'Work', path: 'D:\\Work', isDirectory: true, size: 0, modified: new Date() },
            { name: 'Data', path: 'D:\\Data', isDirectory: true, size: 0, modified: new Date() },
            { name: 'report.docx', path: 'D:\\report.docx', isDirectory: false, size: 5120, modified: new Date() },
            { name: 'presentation.pptx', path: 'D:\\presentation.pptx', isDirectory: false, size: 10240, modified: new Date() },
          ],
          'E:': [
            { name: 'Backup', path: 'E:\\Backup', isDirectory: true, size: 0, modified: new Date() },
            { name: 'Archives', path: 'E:\\Archives', isDirectory: true, size: 0, modified: new Date() },
            { name: 'Software', path: 'E:\\Software', isDirectory: true, size: 0, modified: new Date() },
            { name: 'setup.exe', path: 'E:\\setup.exe', isDirectory: false, size: 8192, modified: new Date() },
            { name: 'readme.md', path: 'E:\\readme.md', isDirectory: false, size: 2048, modified: new Date() },
          ],
        }
        
        const mockFiles = driveFiles[path] || []
        setFiles(mockFiles)
        setCurrentPath(path)
        setSelectedFiles([])
        setLoading(false)
        return
      }
      
      const filesData = await window.electronAPI.readDirectory(path)
      setFiles(filesData)
      setCurrentPath(path)
      setSelectedFiles([])
    } catch (err: any) {
      setError(err.message || 'Failed to read directory')
    } finally {
      setLoading(false)
    }
  }

  const navigateUp = async () => {
    const path = require('path')
    const parentPath = path.dirname(currentPath)
    if (parentPath !== currentPath) {
      await navigateTo(parentPath)
    }
  }

  const refresh = async () => {
    await navigateTo(currentPath)
  }

  const selectFile = useCallback((file: FileItem) => {
    setSelectedFiles([file])
  }, [])

  const selectMultipleFiles = useCallback((files: FileItem[]) => {
    setSelectedFiles(files)
  }, [])

  const clearSelection = useCallback(() => {
    setSelectedFiles([])
  }, [])

  const createDirectory = async (name: string) => {
    try {
      await window.electronAPI.createDirectory(currentPath, name)
      await refresh()
    } catch (err: any) {
      setError(err.message || 'Failed to create directory')
    }
  }

  const createFile = async (name: string) => {
    try {
      await window.electronAPI.createFile(currentPath, name)
      await refresh()
    } catch (err: any) {
      setError(err.message || 'Failed to create file')
    }
  }

  const deleteSelected = async () => {
    try {
      await Promise.all(selectedFiles.map(file => window.electronAPI.deleteItem(file.path)))
      await refresh()
      setSelectedFiles([])
    } catch (err: any) {
      setError(err.message || 'Failed to delete items')
    }
  }

  const renameItem = async (item: FileItem, newName: string) => {
    try {
      await window.electronAPI.renameItem(item.path, newName)
      await refresh()
    } catch (err: any) {
      setError(err.message || 'Failed to rename item')
    }
  }

  const copyToClipboard = (items: FileItem[]) => {
    setClipboard({ items, operation: 'copy' })
  }

  const cutToClipboard = (items: FileItem[]) => {
    setClipboard({ items, operation: 'move' })
  }

  const pasteFromClipboard = async () => {
    if (!clipboard) return

    try {
      if (clipboard.operation === 'copy') {
        await Promise.all(
          clipboard.items.map(item => window.electronAPI.copyItem(item.path, currentPath))
        )
      } else {
        await Promise.all(
          clipboard.items.map(item => window.electronAPI.moveItem(item.path, currentPath))
        )
      }
      await refresh()
      setClipboard(null)
    } catch (err: any) {
      setError(err.message || 'Failed to paste items')
    }
  }

  const searchFiles = async (searchTerm: string, maxDepth: number = 3): Promise<FileItem[]> => {
    try {
      const results = await window.electronAPI.searchFiles(currentPath, searchTerm, maxDepth)
      return results
    } catch (err: any) {
      setError(err.message || 'Failed to search files')
      return []
    }
  }

  return (
    <FileContext.Provider
      value={{
        currentPath,
        files,
        drives,
        loading,
        error,
        selectedFiles,
        viewMode,
        clipboard,
        navigateTo,
        navigateUp,
        refresh,
        selectFile,
        selectMultipleFiles,
        clearSelection,
        createDirectory,
        createFile,
        deleteSelected,
        renameItem,
        copyToClipboard,
        cutToClipboard,
        pasteFromClipboard,
        setViewMode,
        searchFiles,
      }}
    >
      {children}
    </FileContext.Provider>
  )
}

export const useFiles = () => {
  const context = useContext(FileContext)
  if (context === undefined) {
    throw new Error('useFiles must be used within a FileProvider')
  }
  return context
}