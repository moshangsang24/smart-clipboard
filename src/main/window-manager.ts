import { BrowserWindow } from 'electron';
import { WindowConfig } from '@/shared/types';

export class WindowManager {
  private windows: Map<string, BrowserWindow> = new Map();

  createWindow(id: string, config: Partial<WindowConfig> & { webPreferences?: any }): BrowserWindow {
    const windowConfig = {
      width: 800,
      height: 600,
      minWidth: 300,
      minHeight: 200,
      resizable: true,
      frame: true,
      alwaysOnTop: false,
      show: false, // 创建后不立即显示，等待ready-to-show事件
      ...config,
    };

    const window = new BrowserWindow(windowConfig);

    // 窗口准备好后再显示，避免闪烁
    window.once('ready-to-show', () => {
      window.show();
    });

    this.windows.set(id, window);

    // 窗口关闭时从管理器中移除
    window.on('closed', () => {
      this.windows.delete(id);
    });

    return window;
  }

  getWindow(id: string): BrowserWindow | undefined {
    return this.windows.get(id);
  }

  closeWindow(id: string): void {
    const window = this.windows.get(id);
    if (window) {
      window.close();
    }
  }

  showWindow(id: string): void {
    const window = this.windows.get(id);
    if (window) {
      if (window.isMinimized()) {
        window.restore();
      }
      window.show();
      window.focus();
    }
  }

  hideWindow(id: string): void {
    const window = this.windows.get(id);
    if (window) {
      window.hide();
    }
  }

  toggleWindow(id: string): void {
    const window = this.windows.get(id);
    if (window) {
      if (window.isVisible() && window.isFocused()) {
        window.hide();
      } else {
        this.showWindow(id);
      }
    }
  }

  setAlwaysOnTop(id: string, flag: boolean): void {
    const window = this.windows.get(id);
    if (window) {
      window.setAlwaysOnTop(flag);
    }
  }

  getAllWindows(): BrowserWindow[] {
    return Array.from(this.windows.values());
  }

  closeAllWindows(): void {
    this.windows.forEach((window) => {
      window.close();
    });
  }
}