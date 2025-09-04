import React, { useEffect, useState } from 'react';
import { useAppDispatch } from './hooks/useAppDispatch';
import { useAppSelector } from './hooks/useAppSelector';
import { useToast } from './hooks/useToast';
import { useShortcuts } from './hooks/useShortcuts';
import Header from './components/Header/Header';
import SearchBar from './components/SearchBar/SearchBar';
import CategoryTabs from './components/CategoryTabs/CategoryTabs';
import SortControl from './components/SortControl/SortControl';
import ItemList from './components/ItemList/ItemList';
import AddItemButton from './components/AddItemButton/AddItemButton';
import CategoryManager from './components/CategoryManager/CategoryManager';
import SettingsModal from './components/SettingsModal/SettingsModal';
import { ToastContainer } from './components/Toast/Toast';
import { fetchCategories, fetchItems, fetchSettings, updateSettings } from './store/slices/appSlice';
import styles from './App.module.css';

const App: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isLoading, error, categories } = useAppSelector((state) => state.app);
  const { toasts, removeToast } = useToast();
  const [isInitialized, setIsInitialized] = useState(false);
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isSearchBarVisible, setIsSearchBarVisible] = useState(true);
  
  // 初始化快捷键管理系统
  useShortcuts();

  useEffect(() => {
    const initializeApp = async () => {
      try {
        console.log('React App: Starting app initialization...');
        
        // 等待electronAPI可用，最多等待3秒
        let attempts = 0;
        while (!window.electronAPI && attempts < 30) {
          await new Promise(resolve => setTimeout(resolve, 100));
          attempts++;
        }
        
        if (!window.electronAPI) {
          throw new Error('electronAPI not available after waiting');
        }
        
        console.log('React App: electronAPI is now available');
        
        // 初始化数据
        await Promise.all([
          dispatch(fetchCategories()).unwrap(),
          dispatch(fetchItems()).unwrap(),
          dispatch(fetchSettings()).unwrap(),
        ]);
        
        console.log('React App: App initialization completed successfully');
        setIsInitialized(true);
      } catch (error) {
        console.error('React App: Failed to initialize app:', error);
        setIsInitialized(true); // 即使出错也设置为已初始化
      }
    };

    initializeApp();
  }, [dispatch]);

  // 监听设置更新事件
  useEffect(() => {
    const handleSettingsUpdated = (settings: any) => {
      dispatch(updateSettings(settings));
    };

    // 监听来自主进程的设置更新事件
    const cleanup = window.electronAPI?.onSettingsUpdated?.(handleSettingsUpdated);
    
    return cleanup;
  }, [dispatch]);

  // 只在真正加载中时显示加载界面
  if (!isInitialized && isLoading) {
    return (
      <div className={styles.loading}>
        <div className={styles.loadingText}>正在加载...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.error}>
        <div className={styles.errorText}>加载失败: {error}</div>
        <button 
          className={styles.retryButton}
          onClick={() => window.location.reload()}
        >
          重试
        </button>
      </div>
    );
  }

  return (
    <div className={styles.app}>
      <Header 
        onOpenCategoryManager={() => setShowCategoryManager(true)}
        onOpenSettings={() => setShowSettings(true)}
        onToggleSearchBar={() => setIsSearchBarVisible(!isSearchBarVisible)}
        isSearchBarVisible={isSearchBarVisible}
      />
      <main className={styles.main}>
        {isSearchBarVisible && <SearchBar />}
        <CategoryTabs />
        <SortControl />
        <ItemList />
        <AddItemButton />
      </main>
      {showCategoryManager && (
        <CategoryManager onClose={() => setShowCategoryManager(false)} />
      )}
      {showSettings && (
        <SettingsModal onClose={() => setShowSettings(false)} />
      )}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
};

export default App;