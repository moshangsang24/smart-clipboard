// IPC通信事件常量
export const IPC_CHANNELS = {
  // 剪切板项目操作
  GET_ITEMS: 'items:get',
  CREATE_ITEM: 'items:create',
  UPDATE_ITEM: 'items:update',
  DELETE_ITEM: 'items:delete',
  SEARCH_ITEMS: 'items:search',
  INCREMENT_USE_COUNT: 'items:increment-use-count',
  
  // 分类操作
  GET_CATEGORIES: 'categories:get',
  CREATE_CATEGORY: 'categories:create',
  UPDATE_CATEGORY: 'categories:update',
  DELETE_CATEGORY: 'categories:delete',
  
  // 剪切板操作
  COPY_TO_CLIPBOARD: 'clipboard:copy',
  
  // 窗口操作
  MINIMIZE_WINDOW: 'window:minimize',
  CLOSE_WINDOW: 'window:close',
  TOGGLE_ALWAYS_ON_TOP: 'window:toggle-always-on-top',
  SHOW_WINDOW: 'window:show',
  HIDE_WINDOW: 'window:hide',
  
  // 设置操作
  GET_SETTINGS: 'settings:get',
  UPDATE_SETTINGS: 'settings:update',
  
  // 快捷键操作
  REGISTER_SHORTCUT: 'shortcut:register',
  UNREGISTER_SHORTCUT: 'shortcut:unregister',
  IS_SHORTCUT_AVAILABLE: 'shortcut:is-available',
  
  // 数据管理操作
  EXPORT_DATA: 'data:export',
  IMPORT_DATA: 'data:import',
  CLEAR_DATA: 'data:clear',
  
  // 事件通知
  ITEM_CREATED: 'event:item-created',
  ITEM_UPDATED: 'event:item-updated',
  ITEM_DELETED: 'event:item-deleted',
  SHORTCUT_TRIGGERED: 'event:shortcut-triggered',
  SETTINGS_UPDATED: 'event:settings-updated',
} as const;

// 应用默认配置
export const DEFAULT_SETTINGS = {
  windowSize: { width: 400, height: 600 },
  windowPosition: {},
  alwaysOnTop: false,
  autoHide: true,
  autoHideDelay: 3000, // 3秒后自动隐藏
  theme: 'system' as const,
  globalShortcut: 'Alt+Space',
  autoStart: false,
  showInTray: true,
};

// 默认分类
export const DEFAULT_CATEGORIES = [
  { id: 'all', name: '全部', color: '#6b7280', icon: 'folder', sortOrder: 0 },
  { id: 'academic', name: '学术术语', color: '#3b82f6', icon: 'academic-cap', sortOrder: 1 },
  { id: 'phrases', name: '常用短语', color: '#10b981', icon: 'chat-bubble-left', sortOrder: 2 },
  { id: 'templates', name: '模板文本', color: '#f59e0b', icon: 'document-text', sortOrder: 3 },
];

// 应用信息
export const APP_INFO = {
  name: 'Smart Clipboard',
  version: '1.0.0',
  description: '智能剪切板 - 专为学术写作和专业工作设计的跨平台剪切板管理应用',
};