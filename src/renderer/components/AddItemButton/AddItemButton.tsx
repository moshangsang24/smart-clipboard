import React, { useState } from 'react';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { createItem } from '../../store/slices/appSlice';
import { ClipboardItem } from '@/shared/types';
import AddItemModal from '../AddItemModal/AddItemModal';
import styles from './AddItemButton.module.css';

const AddItemButton: React.FC = () => {
  const dispatch = useAppDispatch();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAddItem = async (itemData: Omit<ClipboardItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      await dispatch(createItem(itemData)).unwrap();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Failed to create item:', error);
      // 这里可以添加错误提示
    }
  };

  return (
    <>
      <div className={styles.addButtonContainer}>
        <button
          className={styles.addButton}
          onClick={() => setIsModalOpen(true)}
          title="添加新内容"
        >
          <span className={styles.icon}>+</span>
          <span className={styles.text}>添加新内容</span>
        </button>
      </div>

      {isModalOpen && (
        <AddItemModal
          onSave={handleAddItem}
          onCancel={() => setIsModalOpen(false)}
        />
      )}
    </>
  );
};

export default AddItemButton;