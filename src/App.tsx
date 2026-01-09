import React, { useState, useEffect } from 'react'
import { Layout, ConfigProvider, theme, message } from 'antd'
import Toolbar from './components/Toolbar'
import Sidebar from './components/Sidebar'
import FileView from './components/FileView'
import StatusBar from './components/StatusBar'
import { ThemeProvider, useTheme } from './contexts/ThemeContext'
import { FileProvider, useFiles } from './contexts/FileContext'
import './App.css'

const { Header, Content, Sider, Footer } = Layout

function AppContent() {
  const { darkMode } = useTheme()
  const { currentPath, files, loading, error } = useFiles()

  useEffect(() => {
    if (error) {
      message.error(error)
    }
  }, [error])

  return (
    <ConfigProvider
      theme={{
        algorithm: darkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
      }}
    >
      <Layout className={`app-container ${darkMode ? 'dark' : ''}`}>
        <Header className="app-header">
          <Toolbar />
        </Header>
        <Layout className="main-content">
          <Sider width={280} className="app-sidebar">
            <Sidebar />
          </Sider>
          <Content className="file-view">
            <FileView />
          </Content>
        </Layout>
        <Footer className="app-footer">
          <StatusBar />
        </Footer>
      </Layout>
    </ConfigProvider>
  )
}

function App() {
  return (
    <ThemeProvider>
      <FileProvider>
        <AppContent />
      </FileProvider>
    </ThemeProvider>
  )
}

export default App