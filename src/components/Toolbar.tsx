import React, { useState } from 'react'
import { Space, Button, Input, Dropdown, message } from 'antd'
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  HomeOutlined,
  ReloadOutlined,
  PlusOutlined,
  DeleteOutlined,
  CopyOutlined,
  ScissorOutlined,
  SnippetsOutlined,
  SearchOutlined,
  AppstoreOutlined,
  BarsOutlined,
  BgColorsOutlined,
} from '@ant-design/icons'
import { useFiles } from '../contexts/FileContext'
import { useTheme } from '../contexts/ThemeContext'
import './Toolbar.css'

const { Search } = Input

const Toolbar: React.FC = () => {
  const { navigateUp, refresh, createDirectory, createFile, deleteSelected, clipboard, pasteFromClipboard, viewMode, setViewMode, selectedFiles, searchFiles } = useFiles()
  const { darkMode, toggleTheme } = useTheme()
  const [searchVisible, setSearchVisible] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  const handleNewFolder = async () => {
    const name = prompt('Enter folder name:', 'New Folder')
    if (name) {
      await createDirectory(name)
      message.success('Folder created successfully')
    }
  }

  const handleNewFile = async () => {
    const name = prompt('Enter file name:', 'newfile.txt')
    if (name) {
      await createFile(name)
      message.success('File created successfully')
    }
  }

  const handleDelete = async () => {
    if (selectedFiles.length === 0) {
      message.warning('Please select files to delete')
      return
    }
    const confirmed = confirm(`Are you sure you want to delete ${selectedFiles.length} item(s)?`)
    if (confirmed) {
      await deleteSelected()
      message.success('Items deleted successfully')
    }
  }

  const handlePaste = async () => {
    await pasteFromClipboard()
    message.success('Items pasted successfully')
  }

  const handleSearch = async (value: string) => {
    if (value.trim()) {
      try {
        const results = await searchFiles(value)
        if (results.length > 0) {
          message.success(`Found ${results.length} result(s)`)
        } else {
          message.info('No results found')
        }
      } catch (error) {
        message.error('Search failed')
      }
    }
  }

  const moreMenuItems = [
    {
      key: 'new-folder',
      label: 'New Folder',
      icon: <PlusOutlined />,
      onClick: handleNewFolder,
    },
    {
      key: 'new-file',
      label: 'New File',
      icon: <PlusOutlined />,
      onClick: handleNewFile,
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'delete',
      label: 'Delete',
      icon: <DeleteOutlined />,
      onClick: handleDelete,
      disabled: selectedFiles.length === 0,
    },
  ]

  return (
    <div className="toolbar">
      <Space size="small">
        <Button icon={<ArrowLeftOutlined />} onClick={navigateUp} title="Go Up" />
        <Button icon={<ReloadOutlined />} onClick={refresh} title="Refresh" />
        <Button icon={<HomeOutlined />} onClick={() => window.location.reload()} title="Home" />
      </Space>

      <div className="toolbar-center">
        {searchVisible ? (
          <Search
            placeholder="Search files..."
            allowClear
            enterButton={<SearchOutlined />}
            size="small"
            style={{ width: 300 }}
            onSearch={handleSearch}
            onBlur={() => setSearchVisible(false)}
            autoFocus
          />
        ) : (
          <Button icon={<SearchOutlined />} onClick={() => setSearchVisible(true)} title="Search" />
        )}
      </div>

      <Space size="small">
        <Button.Group>
          <Button
            icon={<AppstoreOutlined />}
            type={viewMode === 'grid' ? 'primary' : 'default'}
            onClick={() => setViewMode('grid')}
            title="Grid View"
          />
          <Button
            icon={<BarsOutlined />}
            type={viewMode === 'list' ? 'primary' : 'default'}
            onClick={() => setViewMode('list')}
            title="List View"
          />
        </Button.Group>

        <Dropdown menu={{ items: moreMenuItems }} trigger={['click']}>
          <Button icon={<PlusOutlined />}>New</Button>
        </Dropdown>

        <Button
          icon={<DeleteOutlined />}
          onClick={handleDelete}
          disabled={selectedFiles.length === 0}
          title="Delete"
        />

        <Button
          icon={<BgColorsOutlined />}
          onClick={toggleTheme}
          title={darkMode ? 'Light Mode' : 'Dark Mode'}
        />
      </Space>
    </div>
  )
}

export default Toolbar