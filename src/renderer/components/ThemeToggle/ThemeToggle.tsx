import React, { useEffect } from 'react';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { useAppSelector } from '../../hooks/useAppSelector';
import { setTheme } from '../../store/slices/appSlice';
import styles from './ThemeToggle.module.css';

const ThemeToggle: React.FC = () => {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((state) => state.app.theme);

  // 应用主题到 DOM
  useEffect(() => {
    const applyTheme = (themeMode: 'light' | 'dark') => {
      document.documentElement.setAttribute('data-theme', themeMode);
    };

    if (theme === 'system') {
      // 检测系统主题
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      applyTheme(mediaQuery.matches ? 'dark' : 'light');
      
      // 监听系统主题变化
      const handleSystemThemeChange = (e: MediaQueryListEvent) => {
        applyTheme(e.matches ? 'dark' : 'light');
      };
      
      mediaQuery.addEventListener('change', handleSystemThemeChange);
      return () => mediaQuery.removeEventListener('change', handleSystemThemeChange);
    } else {
      applyTheme(theme);
    }
  }, [theme]);

  // 从 localStorage 加载保存的主题设置
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | 'system';
    if (savedTheme && ['light', 'dark', 'system'].includes(savedTheme)) {
      dispatch(setTheme(savedTheme));
    }
  }, [dispatch]);

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    dispatch(setTheme(newTheme));
    localStorage.setItem('theme', newTheme);
  };

  const themeOptions = [
    { value: 'light', label: '☀️', title: '浅色模式' },
    { value: 'dark', label: '🌙', title: '深色模式' },
    { value: 'system', label: '🖥️', title: '跟随系统' },
  ] as const;

  return (
    <div className={styles.themeToggle}>
      {themeOptions.map((option) => (
        <button
          key={option.value}
          className={`${styles.themeOption} ${
            theme === option.value ? styles.active : ''
          }`}
          onClick={() => handleThemeChange(option.value)}
          title={option.title}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
};

export default ThemeToggle;