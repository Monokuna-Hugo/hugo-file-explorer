import React from 'react'
import { useFiles } from '../contexts/FileContext'
import './StatusBar.css'

const StatusBar: React.FC = () => {
  const { files, selectedFiles, currentPath } = useFiles()

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  const totalSize = files.reduce((sum, file) => sum + file.size, 0)
  const selectedCount = selectedFiles.length
  const selectedSize = selectedFiles.reduce((sum, file) => sum + file.size, 0)

  return (
    <div className="status-bar">
      <div className="status-bar-left">
        <span className="status-item">
          <strong>Path:</strong> {currentPath || 'Not selected'}
        </span>
        <span className="status-item">
          <strong>Items:</strong> {files.length}
        </span>
        <span className="status-item">
          <strong>Total Size:</strong> {formatFileSize(totalSize)}
        </span>
      </div>
      <div className="status-bar-right">
        {selectedCount > 0 && (
          <span className="status-item selected">
            <strong>Selected:</strong> {selectedCount} item(s) ({formatFileSize(selectedSize)})
          </span>
        )}
      </div>
    </div>
  )
}

export default StatusBar