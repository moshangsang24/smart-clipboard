import React, { useState, useRef, useEffect } from 'react';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { useAppSelector } from '../../hooks/useAppSelector';
import { setSearchQuery } from '../../store/slices/appSlice';
import styles from './SearchBar.module.css';

const SearchBar: React.FC = () => {
  const dispatch = useAppDispatch();
  const searchQuery = useAppSelector((state) => state.app.searchQuery);
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // 从 localStorage 加载搜索历史
    const saved = localStorage.getItem('searchHistory');
    if (saved) {
      setSearchHistory(JSON.parse(saved));
    }
  }, []);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setSearchQuery(event.target.value));
  };

  const handleSearchSubmit = (query: string = searchQuery) => {
    if (query.trim() && !searchHistory.includes(query)) {
      const newHistory = [query, ...searchHistory.slice(0, 9)]; // 保留最近10个搜索
      setSearchHistory(newHistory);
      localStorage.setItem('searchHistory', JSON.stringify(newHistory));
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleSearchSubmit();
    } else if (event.key === 'Escape') {
      setShowAdvancedSearch(false);
    }
  };

  const handleClearSearch = () => {
    dispatch(setSearchQuery(''));
  };

  const handleHistoryClick = (historyQuery: string) => {
    dispatch(setSearchQuery(historyQuery));
    setShowAdvancedSearch(false);
  };

  const handleClearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('searchHistory');
  };

  return (
    <div className={styles.searchBar}>
      <div className={styles.searchInput}>
        <span className={styles.searchIcon}>🔍</span>
        <input
          ref={inputRef}
          type="text"
          placeholder="搜索内容... (支持正则表达式)"
          value={searchQuery}
          onChange={handleSearchChange}
          onKeyDown={handleKeyPress}
          onFocus={() => setShowAdvancedSearch(true)}
          className={styles.input}
        />
        {searchQuery && (
          <button
            className={styles.clearButton}
            onClick={handleClearSearch}
            title="清除搜索"
          >
            ×
          </button>
        )}
        {searchHistory.length > 0 && (
          <button
            className={styles.historyButton}
            onClick={() => setShowAdvancedSearch(!showAdvancedSearch)}
            title="搜索历史"
          >
            🕒
          </button>
        )}
      </div>
      
      {showAdvancedSearch && searchHistory.length > 0 && (
        <div className={styles.searchHistory}>
          <div className={styles.historyHeader}>
            <span className={styles.historyTitle}>搜索历史</span>
            <button
              className={styles.clearHistoryButton}
              onClick={handleClearHistory}
              title="清空历史"
            >
              清空
            </button>
          </div>
          <div className={styles.historyList}>
            {searchHistory.map((historyQuery, index) => (
              <button
                key={index}
                className={styles.historyItem}
                onClick={() => handleHistoryClick(historyQuery)}
              >
                {historyQuery}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;