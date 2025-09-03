import React, { useState } from 'react';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { useAppSelector } from '../../hooks/useAppSelector';
import { useToast } from '../../hooks/useToast';
import { createItem } from '../../store/slices/appSlice';
import { ClipboardItem } from '@/shared/types';
import AddItemModal from '../AddItemModal/AddItemModal';
import styles from './AddItemButton.module.css';

const AddItemButton: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isLoading } = useAppSelector((state) => state.app);
  const { showToast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAddItem = async (itemData: Omit<ClipboardItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      await dispatch(createItem(itemData)).unwrap();
      setIsModalOpen(false);
      showToast({
        message: '内容添加成功',
        type: 'success',
        duration: 2000,
      });
    } catch (error) {
      console.error('Failed to create item:', error);
      showToast({
        message: '添加失败，请重试',
        type: 'error',
        duration: 3000,
      });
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