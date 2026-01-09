# Electron File Explorer

A feature-rich file manager application built with Electron, React, and Ant Design.

## Features

### Core Functionality
- **File/Folder Operations**: Browse, create, delete, rename, copy, move files and folders
- **File Search**: Search and filter files within directories
- **File Properties**: View detailed file information
- **Drag & Drop**: Support for drag and drop operations
- **File Preview**: Preview text files and images directly in the app

### User Interface
- **Toolbar**: Quick access to common operations (new folder, delete, refresh, etc.)
- **Sidebar**: File system directory tree navigation
- **File View**: Switch between list and grid view modes
- **Status Bar**: Display current path, item count, and selection info
- **Theme Support**: Light and dark theme switching
- **Responsive Design**: Adapts to different screen sizes

### Technical Features
- **Cross-Platform**: Compatible with Windows, macOS, and Linux
- **Performance Optimized**: Efficient rendering for large file lists
- **Error Handling**: Comprehensive error handling and user notifications
- **TypeScript**: Full TypeScript support for type safety

## Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd hugo-file-explorer
```

2. Install dependencies:
```bash
npm install
```

## Usage

### Development Mode

Run the application in development mode:
```bash
npm start
```

This will:
- Start the Vite development server (http://localhost:5173)
- Launch the Electron application
- Enable hot module replacement

### Build for Production

Build the application for your platform:
```bash
npm run electron:build
```

The built application will be in the `dist` directory.

### Other Commands

- `npm run dev` - Start Vite dev server only
- `npm run electron` - Start Electron only (requires dev server running)
- `npm run build` - Build React app only
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking

## Project Structure

```
hugo-file-explorer/
├── electron/
│   ├── main.js          # Electron main process
│   └── preload.js       # Preload script for IPC
├── src/
│   ├── components/      # React components
│   │   ├── Toolbar.tsx
│   │   ├── Sidebar.tsx
│   │   ├── FileView.tsx
│   │   ├── FilePreview.tsx
│   │   ├── FileProperties.tsx
│   │   └── StatusBar.tsx
│   ├── contexts/        # React contexts
│   │   ├── ThemeContext.tsx
│   │   └── FileContext.tsx
│   ├── types/           # TypeScript type definitions
│   │   └── electron.d.ts
│   ├── App.tsx          # Main App component
│   ├── main.tsx         # Entry point
│   ├── index.css        # Global styles
│   └── App.css          # App-specific styles
├── index.html           # HTML template
├── package.json         # Project configuration
├── tsconfig.json        # TypeScript configuration
├── vite.config.ts       # Vite configuration
└── README.md            # This file
```

## Technology Stack

- **Electron**: Desktop application framework
- **React**: UI library
- **TypeScript**: Type-safe JavaScript
- **Ant Design**: UI component library
- **Vite**: Build tool and dev server
- **Node.js**: Backend file system operations

## File Operations

### Supported File Types for Preview

**Text Files**: .txt, .md, .json, .js, .ts, .html, .css, .xml, .py, .java, .c, .cpp, .h, .go, .rs, .php, .rb, .sh, .bat, .log, .ini, .conf, .yaml, .yml, .toml, .csv

**Image Files**: .png, .jpg, .jpeg, .gif, .svg, .bmp, .webp

### Keyboard Shortcuts

- **Double Click**: Open file/folder
- **Right Click**: Show file properties
- **Ctrl+C**: Copy selected files
- **Ctrl+X**: Cut selected files
- **Ctrl+V**: Paste files
- **Delete**: Delete selected files

## Performance Considerations

- Uses virtual scrolling for large file lists
- Lazy loading of directory tree
- Efficient file system operations
- Optimized re-renders with React hooks

## Error Handling

The application includes comprehensive error handling:
- File access errors
- Permission errors
- Invalid operations
- User-friendly error messages

## Theme Support

Switch between light and dark themes using the theme toggle button in the toolbar. Theme preference is saved in localStorage.

## Browser Compatibility

This is a desktop application using Electron, so browser compatibility is not applicable. The application runs on:
- Windows 10/11
- macOS 10.15+
- Linux (Ubuntu, Fedora, Debian, etc.)

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues, questions, or suggestions, please open an issue on the repository.