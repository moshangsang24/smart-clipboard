import React from 'react';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { useAppSelector } from '../../hooks/useAppSelector';
import { setSelectedCategory } from '../../store/slices/appSlice';
import styles from './CategoryTabs.module.css';

const CategoryTabs: React.FC = () => {
  const dispatch = useAppDispatch();
  const { categories, selectedCategoryId } = useAppSelector((state) => state.app);

  const handleCategorySelect = (categoryId: string | null) => {
    dispatch(setSelectedCategory(categoryId));
  };

  return (
    <div className={styles.categoryTabs}>
      <div className={styles.tabList}>
        <button
          className={`${styles.tab} ${selectedCategoryId === null ? styles.active : ''}`}
          onClick={() => handleCategorySelect(null)}
        >
          全部
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            className={`${styles.tab} ${selectedCategoryId === category.id ? styles.active : ''}`}
            onClick={() => handleCategorySelect(category.id)}
            style={{ '--category-color': category.color } as React.CSSProperties}
          >
            <span 
              className={styles.colorIndicator}
              style={{ backgroundColor: category.color }}
            />
            {category.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CategoryTabs;