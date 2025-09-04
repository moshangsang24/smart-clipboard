import React, { useState } from 'react';
import ThemeToggle from '../ThemeToggle/ThemeToggle';
import { useToast } from '../../hooks/useToast';
import styles from './Header.module.css';

interface HeaderProps {
  onOpenCategoryManager?: () => void;
  onOpenSettings?: () => void;
  onToggleSearchBar?: () => void;
  isSearchBarVisible?: boolean;
}

const Header: React.FC<HeaderProps> = ({ onOpenCategoryManager, onOpenSettings, onToggleSearchBar, isSearchBarVisible = true }) => {
  const [isAlwaysOnTop, setIsAlwaysOnTop] = useState(false);
  const { showToast } = useToast();

  const handleToggleAlwaysOnTop = async () => {
    try {
      const newState = await window.electronAPI.toggleAlwaysOnTop();
      setIsAlwaysOnTop(newState);
      
      showToast({
        message: newState ? '窗口已置顶' : '已取消置顶',
        type: 'success',
        duration: 2000,
      });
    } catch (error) {
      console.error('Failed to toggle always on top:', error);
      showToast({
        message: '切换置顶状态失败',
        type: 'error',
        duration: 3000,
      });
    }
  };

  // 检测是否为 macOS
  const isMacOS = navigator.userAgent.includes('Mac');
  const headerClassName = isMacOS ? `${styles.header} ${styles.macOS}` : styles.header;

  return (
    <header className={headerClassName}>
      <div className={styles.title}>
        <h1>Smart Clipboard</h1>
      </div>
      <div className={styles.centerControls}>
        <ThemeToggle />
      </div>
      <div className={styles.controls}>
        {onToggleSearchBar && (
          <button 
            className={`${styles.controlButton} ${isSearchBarVisible ? styles.active : ''}`}
            onClick={onToggleSearchBar}
            title={isSearchBarVisible ? "隐藏搜索栏" : "显示搜索栏"}
          >
            🔍
          </button>
        )}
        {onOpenSettings && (
          <button 
            className={styles.controlButton}
            onClick={onOpenSettings}
            title="设置"
          >
            ⚙️
          </button>
        )}
        {onOpenCategoryManager && (
          <button 
            className={styles.controlButton}
            onClick={onOpenCategoryManager}
            title="分类管理"
          >
            🏷️
          </button>
        )}
        <button 
          className={`${styles.controlButton} ${isAlwaysOnTop ? styles.active : ''}`}
          onClick={handleToggleAlwaysOnTop}
          title={isAlwaysOnTop ? "取消置顶" : "窗口置顶"}
        >
          📌
        </button>
      </div>
    </header>
  );
};

export default Header;