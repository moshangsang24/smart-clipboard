import React from 'react';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { useAppSelector } from '../../hooks/useAppSelector';
import { setSortBy, setSortOrder } from '../../store/slices/appSlice';
import ViewModeToggle from '../ViewModeToggle/ViewModeToggle';
import styles from './SortControl.module.css';

const SortControl: React.FC = () => {
  const dispatch = useAppDispatch();
  const { sortBy, sortOrder } = useAppSelector((state) => state.app);

  const sortOptions = [
    { value: 'lastUsed', label: '最近使用' },
    { value: 'useCount', label: '使用频率' },
    { value: 'createdAt', label: '创建时间' },
    { value: 'title', label: '标题' },
  ] as const;

  const handleSortByChange = (value: typeof sortBy) => {
    dispatch(setSortBy(value));
  };

  const handleSortOrderToggle = () => {
    dispatch(setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc'));
  };

  return (
    <div className={styles.sortControl}>
      <div className={styles.sortBy}>
        <span className={styles.label}>排序:</span>
        <div className={styles.sortOptions}>
          {sortOptions.map((option) => (
            <button
              key={option.value}
              className={`${styles.sortOption} ${
                sortBy === option.value ? styles.active : ''
              }`}
              onClick={() => handleSortByChange(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.controls}>
        <ViewModeToggle />
        <button
          className={`${styles.sortOrderButton} ${styles[sortOrder]}`}
          onClick={handleSortOrderToggle}
          title={sortOrder === 'asc' ? '升序' : '降序'}
        >
          {sortOrder === 'asc' ? '↑' : '↓'}
        </button>
      </div>
    </div>
  );
};

export default SortControl;