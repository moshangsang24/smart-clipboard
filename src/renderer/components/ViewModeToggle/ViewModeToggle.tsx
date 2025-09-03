import React from 'react';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { useAppSelector } from '../../hooks/useAppSelector';
import { setViewMode } from '../../store/slices/appSlice';
import styles from './ViewModeToggle.module.css';

const ViewModeToggle: React.FC = () => {
  const dispatch = useAppDispatch();
  const viewMode = useAppSelector(state => state.app.viewMode);

  const handleViewModeChange = (mode: 'card' | 'grid' | 'list') => {
    dispatch(setViewMode(mode));
  };

  return (
    <div className={styles.viewModeToggle}>
      <button
        className={`${styles.modeButton} ${viewMode === 'card' ? styles.active : ''}`}
        onClick={() => handleViewModeChange('card')}
        title="大卡片视图"
      >
        ▦
      </button>
      <button
        className={`${styles.modeButton} ${viewMode === 'grid' ? styles.active : ''}`}
        onClick={() => handleViewModeChange('grid')}
        title="网格视图"
      >
        ▦▦
      </button>
      <button
        className={`${styles.modeButton} ${viewMode === 'list' ? styles.active : ''}`}
        onClick={() => handleViewModeChange('list')}
        title="列表视图"
      >
        ≡
      </button>
    </div>
  );
};

export default ViewModeToggle;