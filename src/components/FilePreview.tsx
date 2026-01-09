import React, { useState, useEffect } from 'react'
import { Modal, Spin, Empty, Tabs, Typography, Alert } from 'antd'
import { FileTextOutlined, FileImageOutlined, CloseOutlined } from '@ant-design/icons'
import './FilePreview.css'

const { Text } = Typography
const { TabPane } = Tabs

interface FilePreviewProps {
  visible: boolean
  file: any
  onClose: () => void
}

const FilePreview: React.FC<FilePreviewProps> = ({ visible, file, onClose }) => {
  const [loading, setLoading] = useState(false)
  const [content, setContent] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [activeTab, setActiveTab] = useState('preview')

  useEffect(() => {
    if (visible && file && !file.isDirectory) {
      loadFileContent()
    }
  }, [visible, file])

  const loadFileContent = async () => {
    if (!file) return

    setLoading(true)
    setError('')
    setContent('')

    try {
      const ext = file.name.split('.').pop()?.toLowerCase()
      const imageExtensions = ['png', 'jpg', 'jpeg', 'gif', 'svg', 'bmp', 'webp']
      const textExtensions = ['txt', 'md', 'json', 'js', 'ts', 'html', 'css', 'xml', 'py', 'java', 'c', 'cpp', 'h', 'go', 'rs', 'php', 'rb', 'sh', 'bat', 'log', 'ini', 'conf', 'yaml', 'yml', 'toml', 'csv']

      if (imageExtensions.includes(ext || '')) {
        setActiveTab('preview')
      } else if (textExtensions.includes(ext || '')) {
        setActiveTab('content')
        const fileContent = await window.electronAPI.readFileContent(file.path)
        setContent(fileContent)
      } else {
        setError('Preview not available for this file type')
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load file content')
    } finally {
      setLoading(false)
    }
  }

  const isImage = () => {
    if (!file) return false
    const ext = file.name.split('.').pop()?.toLowerCase()
    const imageExtensions = ['png', 'jpg', 'jpeg', 'gif', 'svg', 'bmp', 'webp']
    return imageExtensions.includes(ext || '')
  }

  const isText = () => {
    if (!file) return false
    const ext = file.name.split('.').pop()?.toLowerCase()
    const textExtensions = ['txt', 'md', 'json', 'js', 'ts', 'html', 'css', 'xml', 'py', 'java', 'c', 'cpp', 'h', 'go', 'rs', 'php', 'rb', 'sh', 'bat', 'log', 'ini', 'conf', 'yaml', 'yml', 'toml', 'csv']
    return textExtensions.includes(ext || '')
  }

  return (
    <Modal
      title={
        <div className="preview-header">
          <span>Preview: {file?.name}</span>
          <CloseOutlined onClick={onClose} style={{ cursor: 'pointer' }} />
        </div>
      }
      open={visible}
      onCancel={onClose}
      footer={null}
      width={800}
      className="file-preview-modal"
    >
      <Spin spinning={loading}>
        {error ? (
          <Alert
            message="Preview Error"
            description={error}
            type="error"
            showIcon
          />
        ) : !file ? (
          <Empty description="No file selected" />
        ) : (
          <Tabs activeKey={activeTab} onChange={setActiveTab}>
            {isImage() && (
              <TabPane tab="Preview" key="preview">
                <div className="image-preview">
                  <img
                    src={`file://${file.path}`}
                    alt={file.name}
                    style={{ maxWidth: '100%', maxHeight: '500px', objectFit: 'contain' }}
                  />
                </div>
              </TabPane>
            )}
            
            {isText() && (
              <TabPane tab="Content" key="content">
                <div className="text-preview">
                  <pre className="code-block">{content}</pre>
                </div>
              </TabPane>
            )}

            <TabPane tab="Info" key="info">
              <div className="file-info">
                <div className="info-item">
                  <Text strong>Name:</Text>
                  <Text>{file.name}</Text>
                </div>
                <div className="info-item">
                  <Text strong>Path:</Text>
                  <Text copyable>{file.path}</Text>
                </div>
                <div className="info-item">
                  <Text strong>Size:</Text>
                  <Text>{formatFileSize(file.size)}</Text>
                </div>
                <div className="info-item">
                  <Text strong>Modified:</Text>
                  <Text>{new Date(file.modified).toLocaleString()}</Text>
                </div>
                <div className="info-item">
                  <Text strong>Type:</Text>
                  <Text>{file.isDirectory ? 'Folder' : 'File'}</Text>
                </div>
              </div>
            </TabPane>
          </Tabs>
        )}
      </Spin>
    </Modal>
  )
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

export default FilePreview