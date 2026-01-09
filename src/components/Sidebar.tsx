import React, { useState, useEffect } from 'react'
import { Tree, Input, Spin, Empty } from 'antd'
import { FolderOutlined, FolderOpenOutlined, SearchOutlined } from '@ant-design/icons'
import { useFiles } from '../contexts/FileContext'
import './Sidebar.css'

const { DirectoryTree } = Tree
const { Search } = Input

interface DataNode {
  title: string
  key: string
  isLeaf?: boolean
  children?: DataNode[]
}

const Sidebar: React.FC = () => {
  const { drives, currentPath, navigateTo } = useFiles()
  const [treeData, setTreeData] = useState<DataNode[]>([])
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([])
  const [loading, setLoading] = useState(false)
  const [searchValue, setSearchValue] = useState('')

  useEffect(() => {
    console.log('Sidebar: useEffect triggered, drives:', drives)
    if (drives.length > 0) {
      console.log('Sidebar: Drives available, loading...')
      loadDrives()
    } else {
      console.log('Sidebar: No drives available')
    }
  }, [drives])

  const loadDrives = () => {
    setLoading(true)
    try {
      console.log('Sidebar: Loading drives:', drives)
      const data: DataNode[] = drives.map(drive => ({
        title: `${drive.name} (${drive.label})`,
        key: drive.name,
        isLeaf: false,
      }))
      console.log('Sidebar: Tree data:', data)
      setTreeData(data)
    } catch (error) {
      console.error('Failed to load drives:', error)
    } finally {
      setLoading(false)
    }
  }

  const onLoadData = async ({ key, children }: any) => {
    if (children) {
      return
    }

    setLoading(true)
    try {
      if (typeof window.electronAPI === 'undefined') {
        console.log('Sidebar: Running in browser mode, using mock files for:', key)
        
        const mockFiles: DataNode[] = []
        
        if (key === 'C:') {
          mockFiles.push(
            { title: 'Documents', key: 'C:\\Documents', isLeaf: false },
            { title: 'Downloads', key: 'C:\\Downloads', isLeaf: false },
            { title: 'Pictures', key: 'C:\\Pictures', isLeaf: false },
            { title: 'Music', key: 'C:\\Music', isLeaf: false },
            { title: 'Videos', key: 'C:\\Videos', isLeaf: false },
            { title: 'readme.txt', key: 'C:\\readme.txt', isLeaf: true },
            { title: 'image.png', key: 'C:\\image.png', isLeaf: true },
            { title: 'document.pdf', key: 'C:\\document.pdf', isLeaf: true },
          )
        } else if (key === 'D:') {
          mockFiles.push(
            { title: 'Projects', key: 'D:\\Projects', isLeaf: false },
            { title: 'Work', key: 'D:\\Work', isLeaf: false },
            { title: 'Data', key: 'D:\\Data', isLeaf: false },
            { title: 'report.docx', key: 'D:\\report.docx', isLeaf: true },
            { title: 'presentation.pptx', key: 'D:\\presentation.pptx', isLeaf: true },
          )
        } else if (key === 'E:') {
          mockFiles.push(
            { title: 'Backup', key: 'E:\\Backup', isLeaf: false },
            { title: 'Archives', key: 'E:\\Archives', isLeaf: false },
            { title: 'Software', key: 'E:\\Software', isLeaf: false },
            { title: 'setup.exe', key: 'E:\\setup.exe', isLeaf: true },
            { title: 'readme.md', key: 'E:\\readme.md', isLeaf: true },
          )
        }
        
        setTreeData(prevData => {
          const updateTree = (nodes: DataNode[]): DataNode[] => {
            return nodes.map(node => {
              if (node.key === key) {
                return { ...node, children: mockFiles }
              }
              if (node.children) {
                return { ...node, children: updateTree(node.children) }
              }
              return node
            })
          }
          return updateTree(prevData)
        })
        return
      }
      
      const files = await window.electronAPI.readDirectory(key as string)
      const childNodes: DataNode[] = files
        .filter(file => file.isDirectory)
        .map(file => ({
          title: file.name,
          key: file.path,
          isLeaf: false,
        }))

      setTreeData(prevData => {
        const updateTree = (nodes: DataNode[]): DataNode[] => {
          return nodes.map(node => {
            if (node.key === key) {
              return { ...node, children: childNodes }
            }
            if (node.children) {
              return { ...node, children: updateTree(node.children) }
            }
            return node
          })
        }
        return updateTree(prevData)
      })
    } catch (error) {
      console.error('Failed to load directory:', error)
    } finally {
      setLoading(false)
    }
  }

  const onExpand = (expandedKeysValue: React.Key[]) => {
    setExpandedKeys(expandedKeysValue)
  }

  const onSelect = (selectedKeys: React.Key[]) => {
    if (selectedKeys.length > 0) {
      navigateTo(selectedKeys[0] as string)
    }
  }

  const handleSearch = (value: string) => {
    setSearchValue(value)
  }

  const filterTree = (node: DataNode): boolean => {
    if (!searchValue || searchValue.trim() === '') {
      return true
    }
    if (node.title.toLowerCase().includes(searchValue.toLowerCase())) {
      return true
    }
    if (node.children) {
      return node.children.some(child => filterTree(child))
    }
    return false
  }

  const renderTree = (nodes: DataNode[]): DataNode[] => {
    return nodes
      .filter(filterTree)
      .map(node => ({
        ...node,
        children: node.children ? renderTree(node.children) : undefined,
      }))
  }

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <Search
          placeholder="Search folders..."
          allowClear
          size="small"
          onChange={e => handleSearch(e.target.value)}
          prefix={<SearchOutlined />}
        />
      </div>
      <Spin spinning={loading}>
        {treeData.length > 0 ? (
          <DirectoryTree
            showIcon
            defaultExpandAll={false}
            expandedKeys={expandedKeys}
            onExpand={onExpand}
            onSelect={onSelect}
            loadData={onLoadData}
            treeData={renderTree(treeData)}
            icon={({ expanded }) => (expanded ? <FolderOpenOutlined /> : <FolderOutlined />)}
          />
        ) : (
          <Empty description="No drives available" />
        )}
      </Spin>
    </div>
  )
}

export default Sidebar