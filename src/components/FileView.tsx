import React, { useState, useEffect, useCallback } from 'react'
import { Table, Card, Row, Col, Spin, Empty, Input, Modal, Image, message } from 'antd'
import {
  FileOutlined,
  FolderOutlined,
  FileTextOutlined,
  FileImageOutlined,
  FilePdfOutlined,
  FileZipOutlined,
  FileExcelOutlined,
  FileWordOutlined,
  FilePptOutlined,
  VideoCameraOutlined,
  AudioOutlined,
  CodeOutlined,
  SettingOutlined,
} from '@ant-design/icons'
import { useFiles } from '../contexts/FileContext'
import FilePreview from './FilePreview'
import FileProperties from './FileProperties'
import './FileView.css'

const { Search } = Input

const getFileIcon = (fileName: string, isDirectory: boolean) => {
  if (isDirectory) return <FolderOutlined style={{ fontSize: 24, color: '#1890ff' }} />
  
  const ext = fileName.split('.').pop()?.toLowerCase()
  
  const iconMap: Record<string, React.ReactNode> = {
    txt: <FileTextOutlined style={{ fontSize: 24, color: '#52c41a' }} />,
    md: <FileTextOutlined style={{ fontSize: 24, color: '#52c41a' }} />,
    json: <CodeOutlined style={{ fontSize: 24, color: '#faad14' }} />,
    js: <CodeOutlined style={{ fontSize: 24, color: '#faad14' }} />,
    ts: <CodeOutlined style={{ fontSize: 24, color: '#faad14' }} />,
    html: <CodeOutlined style={{ fontSize: 24, color: '#faad14' }} />,
    css: <CodeOutlined style={{ fontSize: 24, color: '#faad14' }} />,
    png: <FileImageOutlined style={{ fontSize: 24, color: '#722ed1' }} />,
    jpg: <FileImageOutlined style={{ fontSize: 24, color: '#722ed1' }} />,
    jpeg: <FileImageOutlined style={{ fontSize: 24, color: '#722ed1' }} />,
    gif: <FileImageOutlined style={{ fontSize: 24, color: '#722ed1' }} />,
    svg: <FileImageOutlined style={{ fontSize: 24, color: '#722ed1' }} />,
    pdf: <FilePdfOutlined style={{ fontSize: 24, color: '#f5222d' }} />,
    zip: <FileZipOutlined style={{ fontSize: 24, color: '#fa8c16' }} />,
    rar: <FileZipOutlined style={{ fontSize: 24, color: '#fa8c16' }} />,
    '7z': <FileZipOutlined style={{ fontSize: 24, color: '#fa8c16' }} />,
    xlsx: <FileExcelOutlined style={{ fontSize: 24, color: '#52c41a' }} />,
    xls: <FileExcelOutlined style={{ fontSize: 24, color: '#52c41a' }} />,
    docx: <FileWordOutlined style={{ fontSize: 24, color: '#1890ff' }} />,
    doc: <FileWordOutlined style={{ fontSize: 24, color: '#1890ff' }} />,
    pptx: <FilePptOutlined style={{ fontSize: 24, color: '#fa541c' }} />,
    ppt: <FilePptOutlined style={{ fontSize: 24, color: '#fa541c' }} />,
    mp4: <VideoCameraOutlined style={{ fontSize: 24, color: '#eb2f96' }} />,
    avi: <VideoCameraOutlined style={{ fontSize: 24, color: '#eb2f96' }} />,
    mov: <VideoCameraOutlined style={{ fontSize: 24, color: '#eb2f96' }} />,
    mp3: <AudioOutlined style={{ fontSize: 24, color: '#13c2c2' }} />,
    wav: <AudioOutlined style={{ fontSize: 24, color: '#13c2c2' }} />,
  }
  
  return iconMap[ext || ''] || <FileOutlined style={{ fontSize: 24, color: '#8c8c8c' }} />
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

const FileView: React.FC = () => {
  const {
    files,
    loading,
    currentPath,
    selectedFiles,
    viewMode,
    selectFile,
    selectMultipleFiles,
    clearSelection,
    navigateTo,
    copyToClipboard,
    cutToClipboard,
    renameItem,
    searchFiles,
  } = useFiles()
  
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredFiles, setFilteredFiles] = useState(files)
  const [isSearching, setIsSearching] = useState(false)
  const [previewVisible, setPreviewVisible] = useState(false)
  const [previewFile, setPreviewFile] = useState<any>(null)
  const [propertiesVisible, setPropertiesVisible] = useState(false)
  const [propertiesFile, setPropertiesFile] = useState<any>(null)
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])

  useEffect(() => {
    filterFiles()
  }, [files, searchTerm])

  const filterFiles = () => {
    if (!searchTerm) {
      setFilteredFiles(files)
      setIsSearching(false)
    } else {
      const filtered = files.filter(file =>
        file.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredFiles(filtered)
      setIsSearching(true)
    }
  }

  const handleRowClick = (record: any) => {
    selectFile(record)
    setSelectedRowKeys([record.path])
  }

  const handleRowDoubleClick = async (record: any) => {
    if (record.isDirectory) {
      await navigateTo(record.path)
    } else {
      await handlePreview(record)
    }
  }

  const handleCardClick = (record: any) => {
    selectFile(record)
  }

  const handleCardDoubleClick = async (record: any) => {
    if (record.isDirectory) {
      await navigateTo(record.path)
    } else {
      await handlePreview(record)
    }
  }

  const handlePreview = async (file: any) => {
    setPreviewFile(file)
    setPreviewVisible(true)
  }

  const handleProperties = (file: any) => {
    setPropertiesFile(file)
    setPropertiesVisible(true)
  }

  const handleSearch = async (value: string) => {
    setSearchTerm(value)
    if (value.trim()) {
      setIsSearching(true)
      try {
        const results = await searchFiles(value, 3)
        setFilteredFiles(results)
        if (results.length > 0) {
          message.success(`Found ${results.length} result(s)`)
        } else {
          message.info('No results found')
        }
      } catch (error) {
        message.error('Search failed')
        setFilteredFiles([])
      } finally {
        setIsSearching(false)
      }
    } else {
      setFilteredFiles(files)
      setIsSearching(false)
    }
  }

  const handleRename = async (file: any) => {
    const newName = prompt('Enter new name:', file.name)
    if (newName && newName !== file.name) {
      await renameItem(file, newName)
      message.success('File renamed successfully')
    }
  }

  const handleCopy = (file: any) => {
    copyToClipboard([file])
    message.success('Copied to clipboard')
  }

  const handleCut = (file: any) => {
    cutToClipboard([file])
    message.success('Cut to clipboard')
  }

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: (a: any, b: any) => a.name.localeCompare(b.name),
      render: (name: string, record: any) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {getFileIcon(name, record.isDirectory)}
          <span>{name}</span>
        </div>
      ),
    },
    {
      title: 'Path',
      dataIndex: 'path',
      key: 'path',
      ellipsis: true,
      render: (path: string) => (
        <span style={{ fontSize: 12, color: '#999' }}>{path}</span>
      ),
    },
    {
      title: 'Size',
      dataIndex: 'size',
      key: 'size',
      width: 120,
      sorter: (a: any, b: any) => a.size - b.size,
      render: (size: number) => formatFileSize(size),
    },
    {
      title: 'Modified',
      dataIndex: 'modified',
      key: 'modified',
      width: 180,
      sorter: (a: any, b: any) => new Date(a.modified).getTime() - new Date(b.modified).getTime(),
      render: (date: Date) => new Date(date).toLocaleString(),
    },
  ]

  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys: React.Key[]) => {
      setSelectedRowKeys(newSelectedRowKeys)
      const selected = filteredFiles.filter(f => newSelectedRowKeys.includes(f.path))
      selectMultipleFiles(selected)
    },
  }

  return (
    <div className="file-view">
      <div className="file-view-header">
        <Search
          placeholder="Search files..."
          allowClear
          enterButton
          size="large"
          onSearch={handleSearch}
          onChange={e => setSearchTerm(e.target.value)}
          loading={isSearching}
        />
        {isSearching && (
          <span style={{ marginLeft: 12, color: '#999', fontSize: 12 }}>
            Searching...
          </span>
        )}
      </div>

      <Spin spinning={loading || isSearching}>
        {filteredFiles.length === 0 ? (
          <Empty 
            description={searchTerm ? 'No search results found' : 'No files found'} 
          />
        ) : viewMode === 'list' ? (
          <Table
            columns={columns}
            dataSource={filteredFiles}
            rowKey="path"
            pagination={false}
            onRow={(record) => ({
              onClick: () => handleRowClick(record),
              onDoubleClick: () => handleRowDoubleClick(record),
              onContextMenu: (e) => {
                e.preventDefault()
                handleProperties(record)
              },
            })}
            rowSelection={rowSelection}
            className="file-table"
          />
        ) : (
          <Row gutter={[16, 16]} className="file-grid">
            {filteredFiles.map((file) => (
              <Col key={file.path} xs={12} sm={8} md={6} lg={4} xl={3}>
                <Card
                  hoverable
                  className={`file-card ${selectedFiles.some(f => f.path === file.path) ? 'selected' : ''}`}
                  onClick={() => handleCardClick(file)}
                  onDoubleClick={() => handleCardDoubleClick(file)}
                  onContextMenu={(e) => {
                    e.preventDefault()
                    handleProperties(file)
                  }}
                >
                  <div className="file-card-content">
                    <div className="file-icon">{getFileIcon(file.name, file.isDirectory)}</div>
                    <div className="file-name" title={file.name}>
                      {file.name}
                    </div>
                    {isSearching && (
                      <div className="file-path" title={file.path}>
                        {file.path}
                      </div>
                    )}
                    <div className="file-size">{formatFileSize(file.size)}</div>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Spin>

      <FilePreview
        visible={previewVisible}
        file={previewFile}
        onClose={() => setPreviewVisible(false)}
      />

      <FileProperties
        visible={propertiesVisible}
        file={propertiesFile}
        onClose={() => setPropertiesVisible(false)}
        onRename={handleRename}
        onCopy={handleCopy}
        onCut={handleCut}
      />
    </div>
  )
}

export default FileView