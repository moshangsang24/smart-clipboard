import { useEffect, useRef } from 'react';
import { useAppSelector } from './useAppSelector';
import { useToast } from './useToast';

/**
 * 快捷键管理Hook
 * 负责注册和取消注册所有内容项的快捷键
 */
export const useShortcuts = () => {
  const { items } = useAppSelector((state) => state.app);
  const { showToast } = useToast();
  const registeredShortcuts = useRef<Map<string, string>>(new Map());

  useEffect(() => {
    const registerShortcuts = async () => {
      // 检查electronAPI是否可用
      if (!window.electronAPI || !window.electronAPI.registerShortcut || !window.electronAPI.unregisterShortcut) {
        console.warn('electronAPI shortcut methods not available');
        return;
      }

      console.log('Registering shortcuts for', items.length, 'items');
      
      // 收集所有需要注册的快捷键
      const newShortcuts = new Map<string, string>();
      items.forEach(item => {
        if (item.shortcut) {
          newShortcuts.set(item.shortcut, item.id);
        }
      });

      // 取消注册已删除或更改的快捷键
      for (const [shortcut, itemId] of registeredShortcuts.current) {
        if (!newShortcuts.has(shortcut) || newShortcuts.get(shortcut) !== itemId) {
          try {
            await window.electronAPI.unregisterShortcut(shortcut);
            registeredShortcuts.current.delete(shortcut);
            console.log(`Unregistered shortcut: ${shortcut}`);
          } catch (error) {
            console.error(`Failed to unregister shortcut ${shortcut}:`, error);
          }
        }
      }

      // 注册新的快捷键
      for (const [shortcut, itemId] of newShortcuts) {
        if (!registeredShortcuts.current.has(shortcut)) {
          try {
            await window.electronAPI.registerShortcut(shortcut, itemId);
            registeredShortcuts.current.set(shortcut, itemId);
            console.log(`Registered shortcut: ${shortcut} for item: ${itemId}`);
          } catch (error) {
            console.error(`Failed to register shortcut ${shortcut}:`, error);
            // 可以选择显示错误提示给用户
            const item = items.find(i => i.id === itemId);
            if (item) {
              showToast({
                message: `快捷键 ${shortcut} 注册失败: ${item.title}`,
                type: 'error',
                duration: 5000,
              });
            }
          }
        }
      }
    };

    registerShortcuts();
  }, [items, showToast]);

  useEffect(() => {
    // 监听快捷键触发事件
    const handleShortcutTriggered = (data: { shortcut: string; itemId: string; itemTitle: string }) => {
      console.log('Shortcut triggered:', data);
      showToast({
        message: `已复制: ${data.itemTitle}`,
        type: 'success',
        duration: 2000,
      });
    };

    // 检查electronAPI是否可用
    if (!window.electronAPI || !window.electronAPI.onShortcutTriggered) {
      console.warn('electronAPI.onShortcutTriggered not available');
      return;
    }

    const unsubscribe = window.electronAPI.onShortcutTriggered((itemId: string) => {
      const item = items.find(i => i.id === itemId);
      if (item) {
        handleShortcutTriggered({
          shortcut: item.shortcut || '',
          itemId,
          itemTitle: item.title
        });
      }
    });

    return unsubscribe;
  }, [items, showToast]);

  // 清理所有已注册的快捷键
  useEffect(() => {
    return () => {
      console.log('Cleaning up all registered shortcuts');
      if (window.electronAPI && window.electronAPI.unregisterShortcut) {
        registeredShortcuts.current.forEach(async (_, shortcut) => {
          try {
            await window.electronAPI.unregisterShortcut(shortcut);
          } catch (error) {
            console.error(`Failed to unregister shortcut ${shortcut} on cleanup:`, error);
          }
        });
      }
      registeredShortcuts.current.clear();
    };
  }, []);

  return {
    registeredShortcuts: Array.from(registeredShortcuts.current.entries()),
  };
};