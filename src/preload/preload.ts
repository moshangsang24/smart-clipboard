import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from '@/shared/constants';
import { ClipboardItem, Category, AppSettings, IpcResponse } from '@/shared/types';

// Fix for 'global is not defined' error in renderer process
if (typeof (global as any) === 'undefined') {
  (global as any) = globalThis;
}

// Fix EventEmitter constructor issue for webpack dev server
if (typeof (global as any).EventEmitter === 'undefined') {
  (global as any).EventEmitter = class EventEmitter {
    private events: { [key: string]: Function[] } = {};
    
    on(event: string, callback: Function) {
      if (!this.events[event]) {
        this.events[event] = [];
      }
      this.events[event].push(callback);
    }
    
    emit(event: string, ...args: any[]) {
      if (this.events[event]) {
        this.events[event].forEach(callback => callback(...args));
      }
    }
  };
}

// 定义暴露给渲染进程的API接口
export interface ElectronAPI {
  // 剪切板项目操作
  getItems: (categoryId?: string) => Promise<ClipboardItem[]>;
  createItem: (item: Omit<ClipboardItem, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateItem: (id: string, updates: Partial<ClipboardItem>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  searchItems: (query: string) => Promise<ClipboardItem[]>;
  incrementUseCount: (id: string) => Promise<void>;

  // 分类操作
  getCategories: () => Promise<Category[]>;
  createCategory: (category: Omit<Category, 'id' | 'createdAt'>) => Promise<string>;
  updateCategory: (id: string, updates: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;

  // 剪切板操作
  copyToClipboard: (content: string) => Promise<void>;

  // 窗口操作
  minimizeWindow: () => Promise<void>;
  closeWindow: () => Promise<void>;
  toggleAlwaysOnTop: () => Promise<boolean>;
  showWindow: () => Promise<void>;
  hideWindow: () => Promise<void>;

  // 设置操作
  getSettings: () => Promise<AppSettings>;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;

  // 快捷键操作
  registerShortcut: (accelerator: string, itemId: string) => Promise<boolean>;
  unregisterShortcut: (accelerator: string) => Promise<void>;
  isShortcutAvailable: (accelerator: string) => Promise<boolean>;

  // 数据管理操作
  exportData: () => Promise<string>;
  importData: () => Promise<number>;
  clearData: () => Promise<void>;

  // 事件监听
  onItemCreated: (callback: (item: ClipboardItem) => void) => () => void;
  onItemUpdated: (callback: (item: ClipboardItem) => void) => () => void;
  onItemDeleted: (callback: (id: string) => void) => () => void;
  onShortcutTriggered: (callback: (data: { shortcut: string; itemId: string; itemTitle: string }) => void) => () => void;
  onSettingsUpdated: (callback: (settings: AppSettings) => void) => () => void;
}

// 创建API实现
const electronAPI: ElectronAPI = {
  // 剪切板项目操作
  getItems: async (categoryId?: string) => {
    const response: IpcResponse<ClipboardItem[]> = await ipcRenderer.invoke(
      IPC_CHANNELS.GET_ITEMS,
      categoryId
    );
    if (!response.success) {
      throw new Error(response.error || 'Failed to get items');
    }
    return response.data || [];
  },

  createItem: async (item) => {
    const response: IpcResponse<string> = await ipcRenderer.invoke(IPC_CHANNELS.CREATE_ITEM, item);
    if (!response.success) {
      throw new Error(response.error || 'Failed to create item');
    }
    return response.data!;
  },

  updateItem: async (id, updates) => {
    const response: IpcResponse = await ipcRenderer.invoke(IPC_CHANNELS.UPDATE_ITEM, id, updates);
    if (!response.success) {
      throw new Error(response.error || 'Failed to update item');
    }
  },

  deleteItem: async (id) => {
    const response: IpcResponse = await ipcRenderer.invoke(IPC_CHANNELS.DELETE_ITEM, id);
    if (!response.success) {
      throw new Error(response.error || 'Failed to delete item');
    }
  },

  searchItems: async (query) => {
    const response: IpcResponse<ClipboardItem[]> = await ipcRenderer.invoke(
      IPC_CHANNELS.SEARCH_ITEMS,
      query
    );
    if (!response.success) {
      throw new Error(response.error || 'Failed to search items');
    }
    return response.data || [];
  },

  incrementUseCount: async (id) => {
    const response: IpcResponse = await ipcRenderer.invoke(IPC_CHANNELS.INCREMENT_USE_COUNT, id);
    if (!response.success) {
      throw new Error(response.error || 'Failed to increment use count');
    }
  },

  // 分类操作
  getCategories: async () => {
    const response: IpcResponse<Category[]> = await ipcRenderer.invoke(IPC_CHANNELS.GET_CATEGORIES);
    if (!response.success) {
      throw new Error(response.error || 'Failed to get categories');
    }
    return response.data || [];
  },

  createCategory: async (category) => {
    const response: IpcResponse<string> = await ipcRenderer.invoke(
      IPC_CHANNELS.CREATE_CATEGORY,
      category
    );
    if (!response.success) {
      throw new Error(response.error || 'Failed to create category');
    }
    return response.data!;
  },

  updateCategory: async (id, updates) => {
    const response: IpcResponse = await ipcRenderer.invoke(
      IPC_CHANNELS.UPDATE_CATEGORY,
      id,
      updates
    );
    if (!response.success) {
      throw new Error(response.error || 'Failed to update category');
    }
  },

  deleteCategory: async (id) => {
    const response: IpcResponse = await ipcRenderer.invoke(IPC_CHANNELS.DELETE_CATEGORY, id);
    if (!response.success) {
      throw new Error(response.error || 'Failed to delete category');
    }
  },

  // 剪切板操作
  copyToClipboard: async (content) => {
    const response: IpcResponse = await ipcRenderer.invoke(IPC_CHANNELS.COPY_TO_CLIPBOARD, content);
    if (!response.success) {
      throw new Error(response.error || 'Failed to copy to clipboard');
    }
  },

  // 窗口操作
  minimizeWindow: async () => {
    const response: IpcResponse = await ipcRenderer.invoke(IPC_CHANNELS.MINIMIZE_WINDOW);
    if (!response.success) {
      throw new Error(response.error || 'Failed to minimize window');
    }
  },

  closeWindow: async () => {
    const response: IpcResponse = await ipcRenderer.invoke(IPC_CHANNELS.CLOSE_WINDOW);
    if (!response.success) {
      throw new Error(response.error || 'Failed to close window');
    }
  },

  toggleAlwaysOnTop: async () => {
    const response: IpcResponse<boolean> = await ipcRenderer.invoke(
      IPC_CHANNELS.TOGGLE_ALWAYS_ON_TOP
    );
    if (!response.success) {
      throw new Error(response.error || 'Failed to toggle always on top');
    }
    return response.data!;
  },

  showWindow: async () => {
    const response: IpcResponse = await ipcRenderer.invoke(IPC_CHANNELS.SHOW_WINDOW);
    if (!response.success) {
      throw new Error(response.error || 'Failed to show window');
    }
  },

  hideWindow: async () => {
    const response: IpcResponse = await ipcRenderer.invoke(IPC_CHANNELS.HIDE_WINDOW);
    if (!response.success) {
      throw new Error(response.error || 'Failed to hide window');
    }
  },

  // 设置操作
  getSettings: async () => {
    const response: IpcResponse<AppSettings> = await ipcRenderer.invoke(IPC_CHANNELS.GET_SETTINGS);
    if (!response.success) {
      throw new Error(response.error || 'Failed to get settings');
    }
    return response.data!;
  },

  updateSettings: async (settings) => {
    const response: IpcResponse = await ipcRenderer.invoke(IPC_CHANNELS.UPDATE_SETTINGS, settings);
    if (!response.success) {
      throw new Error(response.error || 'Failed to update settings');
    }
  },

  // 快捷键操作
  registerShortcut: async (accelerator, itemId) => {
    const response: IpcResponse<boolean> = await ipcRenderer.invoke(
      IPC_CHANNELS.REGISTER_SHORTCUT,
      accelerator,
      itemId
    );
    if (!response.success) {
      throw new Error(response.error || 'Failed to register shortcut');
    }
    return response.data!;
  },

  unregisterShortcut: async (accelerator) => {
    const response: IpcResponse = await ipcRenderer.invoke(
      IPC_CHANNELS.UNREGISTER_SHORTCUT,
      accelerator
    );
    if (!response.success) {
      throw new Error(response.error || 'Failed to unregister shortcut');
    }
  },

  isShortcutAvailable: async (accelerator) => {
    const response: IpcResponse<boolean> = await ipcRenderer.invoke(
      IPC_CHANNELS.IS_SHORTCUT_AVAILABLE,
      accelerator
    );
    if (!response.success) {
      throw new Error(response.error || 'Failed to check shortcut availability');
    }
    return response.data!;
  },

  // 数据管理操作
  exportData: async () => {
    const response: IpcResponse<string> = await ipcRenderer.invoke(IPC_CHANNELS.EXPORT_DATA);
    if (!response.success) {
      throw new Error(response.error || 'Failed to export data');
    }
    return response.data!;
  },

  importData: async () => {
    const response: IpcResponse<number> = await ipcRenderer.invoke(IPC_CHANNELS.IMPORT_DATA);
    if (!response.success) {
      throw new Error(response.error || 'Failed to import data');
    }
    return response.data!;
  },

  clearData: async () => {
    const response: IpcResponse = await ipcRenderer.invoke(IPC_CHANNELS.CLEAR_DATA);
    if (!response.success) {
      throw new Error(response.error || 'Failed to clear data');
    }
  },

  // 事件监听
  onItemCreated: (callback) => {
    const handler = (_: any, item: ClipboardItem) => callback(item);
    ipcRenderer.on(IPC_CHANNELS.ITEM_CREATED, handler);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.ITEM_CREATED, handler);
  },

  onItemUpdated: (callback) => {
    const handler = (_: any, item: ClipboardItem) => callback(item);
    ipcRenderer.on(IPC_CHANNELS.ITEM_UPDATED, handler);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.ITEM_UPDATED, handler);
  },

  onItemDeleted: (callback) => {
    const handler = (_: any, id: string) => callback(id);
    ipcRenderer.on(IPC_CHANNELS.ITEM_DELETED, handler);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.ITEM_DELETED, handler);
  },

  onShortcutTriggered: (callback) => {
    const handler = (_: any, data: { shortcut: string; itemId: string; itemTitle: string }) => callback(data);
    ipcRenderer.on(IPC_CHANNELS.SHORTCUT_TRIGGERED, handler);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.SHORTCUT_TRIGGERED, handler);
  },

  onSettingsUpdated: (callback) => {
    const handler = (_: any, settings: AppSettings) => callback(settings);
    ipcRenderer.on(IPC_CHANNELS.SETTINGS_UPDATED, handler);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.SETTINGS_UPDATED, handler);
  },
};

// 将API暴露给渲染进程
console.log('Preload: About to expose electronAPI to main world');
console.log('Preload: electronAPI object:', electronAPI);
contextBridge.exposeInMainWorld('electronAPI', electronAPI);
console.log('Preload: electronAPI exposed successfully');