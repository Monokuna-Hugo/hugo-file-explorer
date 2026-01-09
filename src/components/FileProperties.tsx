import React from 'react'
import { Modal, Descriptions, Button, Space, Divider, message } from 'antd'
import {
  FileOutlined,
  FolderOutlined,
  CalendarOutlined,
  DatabaseOutlined,
  CopyOutlined,
  ScissorOutlined,
  EditOutlined,
  DeleteOutlined,
  ExportOutlined,
} from '@ant-design/icons'
import { useFiles } from '../contexts/FileContext'
import './FileProperties.css'

interface FilePropertiesProps {
  visible: boolean
  file: any
  onClose: () => void
  onRename: (file: any) => void
  onCopy: (file: any) => void
  onCut: (file: any) => void
}

const FileProperties: React.FC<FilePropertiesProps> = ({
  visible,
  file,
  onClose,
  onRename,
  onCopy,
  onCut,
}) => {
  const { deleteSelected, copyToClipboard, cutToClipboard } = useFiles()

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  const handleOpen = async () => {
    try {
      await window.electronAPI.openItem(file.path)
      message.success('File opened successfully')
    } catch (error: any) {
      message.error(error.message || 'Failed to open file')
    }
  }

  const handleShowInFolder = async () => {
    try {
      await window.electronAPI.showItemInFolder(file.path)
    } catch (error: any) {
      message.error(error.message || 'Failed to show in folder')
    }
  }

  const handleDelete = async () => {
    const confirmed = confirm(`Are you sure you want to delete "${file.name}"?`)
    if (confirmed) {
      await deleteSelected()
      onClose()
      message.success('File deleted successfully')
    }
  }

  const handleCopy = () => {
    copyToClipboard([file])
    message.success('Copied to clipboard')
  }

  const handleCut = () => {
    cutToClipboard([file])
    message.success('Cut to clipboard')
  }

  if (!file) return null

  return (
    <Modal
      title={
        <div className="properties-header">
          <span>{file.isDirectory ? <FolderOutlined /> : <FileOutlined />}</span>
          <span style={{ marginLeft: 8 }}>{file.name}</span>
        </div>
      }
      open={visible}
      onCancel={onClose}
      footer={null}
      width={600}
      className="file-properties-modal"
    >
      <div className="properties-content">
        <Descriptions column={1} bordered size="small">
          <Descriptions.Item label="Name">{file.name}</Descriptions.Item>
          <Descriptions.Item label="Path">
            <span className="path-text">{file.path}</span>
          </Descriptions.Item>
          <Descriptions.Item label="Type">
            {file.isDirectory ? 'Folder' : 'File'}
          </Descriptions.Item>
          <Descriptions.Item label="Size">
            {formatFileSize(file.size)}
          </Descriptions.Item>
          <Descriptions.Item label="Modified">
            {new Date(file.modified).toLocaleString()}
          </Descriptions.Item>
          {file.created && (
            <Descriptions.Item label="Created">
              {new Date(file.created).toLocaleString()}
            </Descriptions.Item>
          )}
        </Descriptions>

        <Divider />

        <div className="properties-actions">
          <Space direction="vertical" style={{ width: '100%' }}>
            <Button
              type="primary"
              icon={<EditOutlined />}
              onClick={() => onRename(file)}
              block
            >
              Rename
            </Button>
            
            <Space style={{ width: '100%' }}>
              <Button
                icon={<CopyOutlined />}
                onClick={handleCopy}
                style={{ flex: 1 }}
              >
                Copy
              </Button>
              <Button
                icon={<ScissorOutlined />}
                onClick={handleCut}
                style={{ flex: 1 }}
              >
                Cut
              </Button>
            </Space>

            <Button
              icon={<ExportOutlined />}
              onClick={handleOpen}
              block
              disabled={file.isDirectory}
            >
              Open
            </Button>

            <Button
              icon={<ExportOutlined />}
              onClick={handleShowInFolder}
              block
            >
              Show in Folder
            </Button>

            <Button
              danger
              icon={<DeleteOutlined />}
              onClick={handleDelete}
              block
            >
              Delete
            </Button>
          </Space>
        </div>
      </div>
    </Modal>
  )
}

export default FileProperties