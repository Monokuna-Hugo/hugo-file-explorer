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
    console.log('Sidebar: drives changed:', drives)
    loadDrives()
  }, [drives])

  const loadDrives =  () => {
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
    if (searchValue && node.title.toLowerCase().includes(searchValue.toLowerCase())) {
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