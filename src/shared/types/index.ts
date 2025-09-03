// 剪切板项目类型定义
export interface ClipboardItem {
  id: string;
  title: string;
  content: string;
  category: string;
  contentType: 'text' | 'richtext';
  shortcut?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  lastUsed?: Date | string;
  useCount: number;
}

// 分类类型定义
export interface Category {
  id: string;
  name: string;
  color: string;
  icon?: string;
  sortOrder: number;
  createdAt: Date | string;
}

// 应用设置类型定义
export interface AppSettings {
  windowSize: { width: number; height: number };
  windowPosition: { x?: number; y?: number };
  alwaysOnTop: boolean;
  autoHide: boolean;
  autoHideDelay: number;
  theme: 'light' | 'dark' | 'system';
  globalShortcut: string;
  autoStart: boolean;
  showInTray: boolean;
}

// IPC通信事件类型
export interface IpcResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

// 窗口配置类型
export interface WindowConfig {
  width: number;
  height: number;
  minWidth?: number;
  minHeight?: number;
  resizable?: boolean;
  frame?: boolean;
  alwaysOnTop?: boolean;
  titleBarStyle?: 'default' | 'hidden' | 'hiddenInset' | 'customButtonsOnHover';
}