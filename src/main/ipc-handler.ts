import { ipcMain, clipboard, BrowserWindow, globalShortcut, dialog } from 'electron';
import { IPC_CHANNELS } from '@/shared/constants';
import { IpcResponse, ClipboardItem, Category, AppSettings } from '@/shared/types';
import { DataService } from './data-service';

let dataService: DataService;

export function getDataService(): DataService {
  return dataService;
}

export function setupIPC(): void {
  // 初始化数据服务
  dataService = new DataService();
  // 剪切板操作
  ipcMain.handle(IPC_CHANNELS.COPY_TO_CLIPBOARD, async (_, content: string): Promise<IpcResponse> => {
    try {
      clipboard.writeText(content);
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  // 窗口操作
  ipcMain.handle(IPC_CHANNELS.MINIMIZE_WINDOW, async (): Promise<IpcResponse> => {
    try {
      const focusedWindow = BrowserWindow.getFocusedWindow();
      if (focusedWindow) {
        focusedWindow.minimize();
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  ipcMain.handle(IPC_CHANNELS.CLOSE_WINDOW, async (): Promise<IpcResponse> => {
    try {
      const focusedWindow = BrowserWindow.getFocusedWindow();
      if (focusedWindow) {
        focusedWindow.close();
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  ipcMain.handle(IPC_CHANNELS.TOGGLE_ALWAYS_ON_TOP, async (): Promise<IpcResponse> => {
    try {
      const focusedWindow = BrowserWindow.getFocusedWindow();
      if (focusedWindow) {
        const currentState = focusedWindow.isAlwaysOnTop();
        focusedWindow.setAlwaysOnTop(!currentState);
        return { success: true, data: !currentState };
      }
      return { success: false, error: 'No focused window' };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  ipcMain.handle(IPC_CHANNELS.SHOW_WINDOW, async (): Promise<IpcResponse> => {
    try {
      const windows = BrowserWindow.getAllWindows();
      if (windows.length > 0) {
        const mainWindow = windows[0];
        if (mainWindow.isMinimized()) {
          mainWindow.restore();
        }
        mainWindow.show();
        mainWindow.focus();
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  ipcMain.handle(IPC_CHANNELS.HIDE_WINDOW, async (): Promise<IpcResponse> => {
    try {
      const focusedWindow = BrowserWindow.getFocusedWindow();
      if (focusedWindow) {
        focusedWindow.hide();
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  // 剪切板项目操作
  ipcMain.handle(IPC_CHANNELS.GET_ITEMS, async (_, categoryId?: string): Promise<IpcResponse<ClipboardItem[]>> => {
    console.log('IPC: GET_ITEMS called with categoryId:', categoryId);
    try {
      const items = await dataService.getItems(categoryId);
      console.log('IPC: GET_ITEMS returning', items.length, 'items');
      return { success: true, data: items };
    } catch (error) {
      console.error('IPC: GET_ITEMS error:', error);
      return { success: false, error: (error as Error).message };
    }
  });

  ipcMain.handle(IPC_CHANNELS.CREATE_ITEM, async (_, item: Omit<ClipboardItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<IpcResponse<string>> => {
    try {
      const id = await dataService.createItem(item);
      return { success: true, data: id };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  ipcMain.handle(IPC_CHANNELS.UPDATE_ITEM, async (_, id: string, updates: Partial<ClipboardItem>): Promise<IpcResponse> => {
    try {
      await dataService.updateItem(id, updates);
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  ipcMain.handle(IPC_CHANNELS.DELETE_ITEM, async (_, id: string): Promise<IpcResponse> => {
    try {
      await dataService.deleteItem(id);
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  ipcMain.handle(IPC_CHANNELS.SEARCH_ITEMS, async (_, query: string): Promise<IpcResponse<ClipboardItem[]>> => {
    try {
      const items = await dataService.searchItems(query);
      return { success: true, data: items };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  ipcMain.handle(IPC_CHANNELS.INCREMENT_USE_COUNT, async (event, id: string): Promise<IpcResponse> => {
    try {
      await dataService.incrementUseCount(id);
      
      // 通知主进程刷新托盘菜单
      event.sender.emit('item-used');
      
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  // 分类操作
  ipcMain.handle(IPC_CHANNELS.GET_CATEGORIES, async (): Promise<IpcResponse<Category[]>> => {
    console.log('IPC: GET_CATEGORIES called');
    try {
      const categories = await dataService.getCategories();
      console.log('IPC: GET_CATEGORIES returning', categories.length, 'categories');
      return { success: true, data: categories };
    } catch (error) {
      console.error('IPC: GET_CATEGORIES error:', error);
      return { success: false, error: (error as Error).message };
    }
  });

  ipcMain.handle(IPC_CHANNELS.CREATE_CATEGORY, async (_, category: Omit<Category, 'id' | 'createdAt'>): Promise<IpcResponse<string>> => {
    try {
      const id = await dataService.createCategory(category);
      return { success: true, data: id };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  ipcMain.handle(IPC_CHANNELS.UPDATE_CATEGORY, async (_, id: string, updates: Partial<Category>): Promise<IpcResponse> => {
    try {
      await dataService.updateCategory(id, updates);
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  ipcMain.handle(IPC_CHANNELS.DELETE_CATEGORY, async (_, id: string): Promise<IpcResponse> => {
    try {
      await dataService.deleteCategory(id);
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  // 设置操作
  ipcMain.handle(IPC_CHANNELS.GET_SETTINGS, async (): Promise<IpcResponse<AppSettings>> => {
    try {
      const settings = await dataService.getSettings();
      return { success: true, data: settings };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  ipcMain.handle(IPC_CHANNELS.UPDATE_SETTINGS, async (_, settings: Partial<AppSettings>): Promise<IpcResponse> => {
    try {
      await dataService.updateSettings(settings);
      
      // 更新主进程的设置
      const { getAppInstance } = require('./main');
      const appInstance = getAppInstance();
      if (appInstance) {
        appInstance.updateSettings(settings);
      }
      
      // 通知主窗口设置已更新
      const allWindows = BrowserWindow.getAllWindows();
      allWindows.forEach(window => {
        window.webContents.send(IPC_CHANNELS.SETTINGS_UPDATED, settings);
      });
      
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  // 快捷键操作
  ipcMain.handle(IPC_CHANNELS.REGISTER_SHORTCUT, async (_, shortcut: string, itemId: string): Promise<IpcResponse> => {
    try {
      // 检查快捷键是否已被注册
      if (globalShortcut.isRegistered(shortcut)) {
        return { success: false, error: `Shortcut ${shortcut} is already registered` };
      }

      const registered = globalShortcut.register(shortcut, async () => {
        try {
          console.log(`Shortcut ${shortcut} triggered for item ${itemId}`);
          // 获取对应的内容项并复制到剪切板
          const itemsResponse = await dataService.getItems();
          const item = itemsResponse.find(item => item.id === itemId);
          if (item) {
            console.log(`Found item: ${item.title}, content: "${item.content}"`);
            clipboard.writeText(item.content);
            console.log(`Content copied to clipboard: "${item.content}"`);
            await dataService.incrementUseCount(itemId);
            
            // 通知渲染进程快捷键被触发
            const allWindows = BrowserWindow.getAllWindows();
            allWindows.forEach(window => {
              window.webContents.send(IPC_CHANNELS.SHORTCUT_TRIGGERED, {
                shortcut,
                itemId,
                itemTitle: item.title
              });
            });
          } else {
            console.log(`Item with id ${itemId} not found`);
          }
        } catch (error) {
          console.error('Error handling shortcut:', error);
        }
      });

      if (registered) {
        return { success: true };
      } else {
        return { success: false, error: `Failed to register shortcut ${shortcut}` };
      }
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  ipcMain.handle(IPC_CHANNELS.UNREGISTER_SHORTCUT, async (_, shortcut: string): Promise<IpcResponse> => {
    try {
      if (globalShortcut.isRegistered(shortcut)) {
        globalShortcut.unregister(shortcut);
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  ipcMain.handle(IPC_CHANNELS.IS_SHORTCUT_AVAILABLE, async (_, shortcut: string): Promise<IpcResponse<boolean>> => {
    try {
      const isAvailable = !globalShortcut.isRegistered(shortcut);
      return { success: true, data: isAvailable };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  // 数据管理操作
  ipcMain.handle(IPC_CHANNELS.EXPORT_DATA, async (event): Promise<IpcResponse<string>> => {
    try {
      const focusedWindow = BrowserWindow.getFocusedWindow();
      if (!focusedWindow) {
        throw new Error('No focused window');
      }

      // 打开保存对话框
      const result = await dialog.showSaveDialog(focusedWindow, {
        title: '导出数据',
        defaultPath: `smart-clipboard-backup-${new Date().toISOString().split('T')[0]}.json`,
        filters: [
          { name: 'JSON Files', extensions: ['json'] },
          { name: 'All Files', extensions: ['*'] }
        ]
      });

      if (result.canceled || !result.filePath) {
        return { success: false, error: 'Export cancelled' };
      }

      // 获取数据并保存到文件
      const data = await dataService.exportData();
      const fs = require('fs').promises;
      await fs.writeFile(result.filePath, JSON.stringify(data, null, 2), 'utf8');

      return { success: true, data: result.filePath };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  ipcMain.handle(IPC_CHANNELS.IMPORT_DATA, async (event): Promise<IpcResponse<number>> => {
    try {
      const focusedWindow = BrowserWindow.getFocusedWindow();
      if (!focusedWindow) {
        throw new Error('No focused window');
      }

      // 打开文件选择对话框
      const result = await dialog.showOpenDialog(focusedWindow, {
        title: '导入数据',
        properties: ['openFile'],
        filters: [
          { name: 'JSON Files', extensions: ['json'] },
          { name: 'All Files', extensions: ['*'] }
        ]
      });

      if (result.canceled || !result.filePaths || result.filePaths.length === 0) {
        return { success: false, error: 'Import cancelled' };
      }

      // 读取并验证文件
      const fs = require('fs').promises;
      const fileContent = await fs.readFile(result.filePaths[0], 'utf8');
      const importData = JSON.parse(fileContent);

      // 基本验证
      if (!importData.items || !Array.isArray(importData.items)) {
        throw new Error('Invalid data format: missing items array');
      }

      if (!importData.categories || !Array.isArray(importData.categories)) {
        throw new Error('Invalid data format: missing categories array');
      }

      // 导入数据
      await dataService.importData(importData);

      // 通知渲染进程刷新数据
      const allWindows = BrowserWindow.getAllWindows();
      allWindows.forEach(window => {
        window.webContents.send('data-imported');
      });

      return { success: true, data: importData.items.length };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  ipcMain.handle(IPC_CHANNELS.CLEAR_DATA, async (event): Promise<IpcResponse> => {
    try {
      const focusedWindow = BrowserWindow.getFocusedWindow();
      if (!focusedWindow) {
        throw new Error('No focused window');
      }

      // 显示确认对话框
      const result = await dialog.showMessageBox(focusedWindow, {
        type: 'warning',
        title: '清空数据',
        message: '确定要清空所有数据吗？',
        detail: '此操作将删除所有剪切板项目、分类和设置，且无法撤销。',
        buttons: ['取消', '清空数据'],
        defaultId: 0,
        cancelId: 0
      });

      if (result.response === 0) {
        return { success: false, error: 'Clear cancelled' };
      }

      // 清空数据
      await dataService.clearAllData();

      // 通知渲染进程刷新数据
      const allWindows = BrowserWindow.getAllWindows();
      allWindows.forEach(window => {
        window.webContents.send('data-cleared');
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });
}