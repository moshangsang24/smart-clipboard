import { app, BrowserWindow, globalShortcut, Tray, Menu, shell, ipcMain, nativeImage, clipboard } from 'electron';
import * as path from 'path';
import { WindowManager } from './window-manager';
import { setupIPC, getDataService } from './ipc-handler';
import { DEFAULT_SETTINGS } from '@/shared/constants';

class SmartClipboardApp {
  private mainWindow: BrowserWindow | null = null;
  private windowManager: WindowManager;
  private tray: Tray | null = null;
  private isDevelopment: boolean;
  private isQuitting: boolean = false;
  private autoHideTimeout: NodeJS.Timeout | null = null;
  private currentSettings: any = DEFAULT_SETTINGS;

  constructor() {
    this.isDevelopment = process.env.NODE_ENV === 'development' || process.argv.includes('--dev');
    console.log('Smart Clipboard App starting...');
    console.log('Development mode:', this.isDevelopment);
    console.log('Process args:', process.argv);
    console.log('NODE_ENV:', process.env.NODE_ENV);
    this.windowManager = new WindowManager();
    this.initialize();
  }

  private async loadSettings(): Promise<void> {
    try {
      // 这里应该从数据服务加载设置，但现在使用默认设置
      this.currentSettings = { ...DEFAULT_SETTINGS };
      console.log('Settings loaded:', this.currentSettings);
    } catch (error) {
      console.error('Failed to load settings:', error);
      this.currentSettings = { ...DEFAULT_SETTINGS };
    }
  }

  private async initialize(): Promise<void> {
    console.log('Initialize method called');
    console.log('App is ready?', app.isReady());
    
    // 确保单实例运行
    if (!app.requestSingleInstanceLock()) {
      console.log('Another instance is running, quitting');
      app.quit();
      return;
    }

    app.on('second-instance', () => {
      console.log('Second instance detected');
      this.showMainWindow();
    });

    console.log('Setting up app.whenReady() handler');
    app.whenReady().then(async () => {
      console.log('App is ready, initializing...');
      await this.loadSettings();
      console.log('Creating main window...');
      this.createMainWindow();
      console.log('Creating tray...');
      await this.createTray();
      console.log('Registering shortcuts...');
      this.registerGlobalShortcuts();
      console.log('Setting up IPC...');
      this.setupIPC();
      console.log('App initialization complete');
    }).catch((error) => {
      console.error('Error during app initialization:', error);
    });

    app.on('window-all-closed', () => {
      if (process.platform !== 'darwin') {
        app.quit();
      }
    });

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        this.createMainWindow();
      } else {
        this.showMainWindow();
      }
    });

    app.on('before-quit', () => {
      this.isQuitting = true;
      globalShortcut.unregisterAll();
    });
  }

  private createMainWindow(): void {
    const windowOptions: any = {
      width: this.currentSettings.windowSize.width,
      height: this.currentSettings.windowSize.height,
      minWidth: 300,
      minHeight: 400,
      frame: true,
      titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        enableRemoteModule: false,
        webSecurity: this.isDevelopment ? false : true, // 开发模式下禁用，生产模式启用
        preload: path.join(__dirname, '../preload/preload.js'),
      },
    };

    // 调试preload路径
    const preloadPath = path.join(__dirname, '../preload/preload.js');
    console.log('Preload path:', preloadPath);
    console.log('Preload path exists:', require('fs').existsSync(preloadPath));

    // 设置窗口位置（如果已保存）
    if (this.currentSettings.windowPosition?.x !== undefined && this.currentSettings.windowPosition?.y !== undefined) {
      windowOptions.x = this.currentSettings.windowPosition.x;
      windowOptions.y = this.currentSettings.windowPosition.y;
    }

    this.mainWindow = this.windowManager.createWindow('main', windowOptions);

    // 加载渲染进程
    if (this.isDevelopment) {
      console.log('Loading development URL: http://localhost:3000');
      this.mainWindow.loadURL('http://localhost:3000').catch(err => {
        console.error('Failed to load development URL:', err);
      });
      // 延迟打开开发者工具，等页面加载完成
      setTimeout(() => {
        this.mainWindow?.webContents.openDevTools();
      }, 1000);
    } else {
      this.mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
    }

    // 监听页面加载事件
    this.mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL) => {
      console.error(`Failed to load page: ${errorCode} - ${errorDescription} - ${validatedURL}`);
    });

    this.mainWindow.webContents.on('did-finish-load', () => {
      console.log('Page loaded successfully');
    });

    this.mainWindow.webContents.on('dom-ready', () => {
      console.log('DOM ready');
    });

    this.mainWindow.webContents.on('console-message', (event, level, message, line, sourceId) => {
      console.log(`Renderer console [${level}]: ${message} (${sourceId}:${line})`);
    });

    // 窗口事件处理
    this.mainWindow.on('closed', () => {
      this.mainWindow = null;
    });

    // 阻止窗口关闭，改为隐藏到托盘
    this.mainWindow.on('close', (event) => {
      if (this.tray && !this.isQuitting) {
        event.preventDefault();
        this.mainWindow?.hide();
        
        // 在macOS上首次最小化到托盘时显示提示
        if (process.platform === 'darwin') {
          console.log('App minimized to tray');
        }
      }
    });

    this.mainWindow.on('blur', () => {
      this.scheduleAutoHide();
    });

    this.mainWindow.on('focus', () => {
      this.cancelAutoHide();
    });

    // 保存窗口位置和大小
    this.mainWindow.on('moved', () => {
      this.saveWindowState();
    });

    this.mainWindow.on('resized', () => {
      this.saveWindowState();
    });

    // 阻止导航到外部链接
    this.mainWindow.webContents.setWindowOpenHandler(({ url }) => {
      shell.openExternal(url);
      return { action: 'deny' };
    });
  }

  private async createTray(): Promise<void> {
    try {
      // 创建一个简单的图标
      let image: Electron.NativeImage;
      
      if (process.platform === 'darwin') {
        // macOS使用系统模板图标
        image = nativeImage.createFromNamedImage('NSActionTemplate');
      } else {
        // 其他平台创建一个简单的16x16像素图标
        const iconData = Buffer.from([
          // Simple 16x16 clipboard icon in ICO format
          0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
          0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x10, 0x00, 0x00, 0x00, 0x10,
          0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0xf3, 0xff, 0x61
        ]);
        image = nativeImage.createFromBuffer(iconData);
        
        if (image.isEmpty()) {
          // 使用空图标作为备选
          image = nativeImage.createEmpty();
        }
      }
      
      this.tray = new Tray(image);
      console.log('Tray icon created successfully');
    } catch (error) {
      console.error('Failed to create tray:', error);
      return;
    }

    const contextMenu = await this.buildTrayMenu();

    this.tray.setContextMenu(contextMenu);
    this.tray.setToolTip('Smart Clipboard - 智能剪切板');

    // 双击托盘图标显示主窗口
    this.tray.on('double-click', () => {
      this.showMainWindow();
    });

    // 单击托盘图标也显示主窗口（Windows/Linux）
    this.tray.on('click', () => {
      if (process.platform !== 'darwin') {
        this.showMainWindow();
      }
    });
  }

  private registerGlobalShortcuts(): void {
    // 注册全局快捷键
    const registered = globalShortcut.register(DEFAULT_SETTINGS.globalShortcut, () => {
      this.toggleMainWindow();
    });

    if (!registered) {
      console.error(`Failed to register global shortcut: ${DEFAULT_SETTINGS.globalShortcut}`);
    }
  }

  private setupIPC(): void {
    setupIPC();
    
    // 监听复制事件以刷新托盘菜单
    ipcMain.on('item-used', () => {
      this.refreshTrayMenu();
    });
  }

  private showMainWindow(): void {
    if (this.mainWindow) {
      if (this.mainWindow.isMinimized()) {
        this.mainWindow.restore();
      }
      this.mainWindow.show();
      this.mainWindow.focus();
    } else {
      this.createMainWindow();
    }
  }

  private toggleMainWindow(): void {
    if (this.mainWindow) {
      if (this.mainWindow.isVisible() && this.mainWindow.isFocused()) {
        this.mainWindow.hide();
      } else {
        this.showMainWindow();
      }
    } else {
      this.createMainWindow();
    }
  }

  private scheduleAutoHide(): void {
    // 取消之前的定时器
    this.cancelAutoHide();
    
    if (this.currentSettings.autoHide && this.mainWindow) {
      this.autoHideTimeout = setTimeout(() => {
        if (this.mainWindow && !this.mainWindow.isFocused() && !this.mainWindow.isDestroyed()) {
          console.log('Auto-hiding window due to focus loss');
          this.mainWindow.hide();
        }
      }, this.currentSettings.autoHideDelay || 3000); // 默认3秒
    }
  }

  private cancelAutoHide(): void {
    if (this.autoHideTimeout) {
      clearTimeout(this.autoHideTimeout);
      this.autoHideTimeout = null;
    }
  }

  public updateSettings(settings: any): void {
    this.currentSettings = { ...this.currentSettings, ...settings };
    console.log('Settings updated:', this.currentSettings);
  }

  private saveWindowState(): void {
    if (!this.mainWindow) return;

    const bounds = this.mainWindow.getBounds();
    const newSettings = {
      windowSize: { width: bounds.width, height: bounds.height },
      windowPosition: { x: bounds.x, y: bounds.y }
    };

    // 更新本地设置
    this.updateSettings(newSettings);
    
    // 这里应该调用数据服务保存到持久化存储
    // 暂时只在内存中保存
    console.log('Window state saved:', newSettings);
  }

  private async buildTrayMenu(): Promise<Electron.Menu> {
    try {
      // 从数据服务获取最近使用的项目
      let recentItems: any[] = [];
      try {
        const dataService = getDataService();
        const allItems = await dataService.getItems();
        recentItems = allItems
          .filter((item: any) => item.lastUsed)
          .sort((a: any, b: any) => 
            new Date(b.lastUsed).getTime() - new Date(a.lastUsed).getTime()
          )
          .slice(0, 5); // 最多显示5个最近使用的项目
      } catch (error) {
        console.error('Failed to get recent items for tray:', error);
      }

      const menuTemplate: Electron.MenuItemConstructorOptions[] = [
        {
          label: '显示主窗口',
          click: () => this.showMainWindow(),
        }
      ];

      // 添加最近使用的项目
      if (recentItems.length > 0) {
        menuTemplate.push({ type: 'separator' });
        menuTemplate.push({
          label: '最近使用',
          enabled: false,
        });
        
        recentItems.forEach((item: any) => {
          const title = item.title.length > 30 ? 
            item.title.substring(0, 30) + '...' : item.title;
          
          menuTemplate.push({
            label: title,
            click: async () => {
              try {
                // 直接复制到剪切板
                clipboard.writeText(item.content);
                const dataService = getDataService();
                await dataService.incrementUseCount(item.id);
                console.log(`Copied item from tray: ${item.title}`);
              } catch (error) {
                console.error('Failed to copy item from tray:', error);
              }
            }
          });
        });
      }

      // 添加其他菜单项
      menuTemplate.push(
        { type: 'separator' },
        {
          label: '设置',
          click: () => {
            this.showMainWindow();
            // 这里可以发送事件给渲染进程打开设置
          },
        },
        { type: 'separator' },
        {
          label: '退出',
          click: () => {
            app.quit();
          },
        }
      );

      return Menu.buildFromTemplate(menuTemplate);
    } catch (error) {
      console.error('Failed to build tray menu:', error);
      
      // 返回基本菜单作为备选方案
      return Menu.buildFromTemplate([
        {
          label: '显示主窗口',
          click: () => this.showMainWindow(),
        },
        { type: 'separator' },
        {
          label: '退出',
          click: () => {
            app.quit();
          },
        },
      ]);
    }
  }

  private async refreshTrayMenu(): Promise<void> {
    if (this.tray) {
      try {
        const contextMenu = await this.buildTrayMenu();
        this.tray.setContextMenu(contextMenu);
      } catch (error) {
        console.error('Failed to refresh tray menu:', error);
      }
    }
  }
}

// 启动应用
let appInstance: SmartClipboardApp;

export function getAppInstance(): SmartClipboardApp {
  return appInstance;
}

appInstance = new SmartClipboardApp();