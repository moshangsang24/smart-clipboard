import React, { useState } from 'react';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { useAppSelector } from '../../hooks/useAppSelector';
import { createCategory, updateCategory, deleteCategory } from '../../store/slices/appSlice';
import { Category } from '@/shared/types';
import styles from './CategoryManager.module.css';

interface CategoryManagerProps {
  onClose: () => void;
}

const CategoryManager: React.FC<CategoryManagerProps> = ({ onClose }) => {
  const dispatch = useAppDispatch();
  const { categories, items } = useAppSelector((state) => state.app);
  
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newCategoryName.trim()) {
      try {
        await dispatch(createCategory({
          name: newCategoryName.trim(),
          color: '#6366F1', // 默认颜色
          sortOrder: Math.max(...categories.map(c => c.sortOrder || 0)) + 1,
        })).unwrap();
        setNewCategoryName('');
      } catch (error) {
        console.error('Failed to create category:', error);
      }
    }
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory({ ...category });
  };

  const handleSaveEdit = async () => {
    if (editingCategory && editingCategory.name.trim()) {
      try {
        await dispatch(updateCategory({
          id: editingCategory.id,
          updates: {
            name: editingCategory.name.trim(),
            color: editingCategory.color,
            sortOrder: editingCategory.sortOrder,
          },
        })).unwrap();
        setEditingCategory(null);
      } catch (error) {
        console.error('Failed to update category:', error);
      }
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (showDeleteConfirm === id) {
      try {
        await dispatch(deleteCategory(id)).unwrap();
        setShowDeleteConfirm(null);
      } catch (error) {
        console.error('Failed to delete category:', error);
      }
    } else {
      setShowDeleteConfirm(id);
    }
  };

  const getCategoryItemCount = (categoryId: string) => {
    return items.filter(item => item.category === categoryId).length;
  };

  const isDeletable = (category: Category) => {
    // 默认分类不可删除
    return category.id !== 'default' && category.id !== 'all';
  };

  const colors = [
    '#6366F1', '#8B5CF6', '#EC4899', '#EF4444',
    '#F97316', '#EAB308', '#22C55E', '#10B981',
    '#06B6D4', '#3B82F6', '#6366F1', '#8B5CF6'
  ];

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>分类管理</h2>
          <button className={styles.closeButton} onClick={onClose}>
            ×
          </button>
        </div>

        <div className={styles.content}>
          {/* 新建分类表单 */}
          <form onSubmit={handleCreateCategory} className={styles.createForm}>
            <div className={styles.inputGroup}>
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="输入新分类名称..."
                className={styles.input}
              />
              <button type="submit" className={styles.createButton}>
                + 新建分类
              </button>
            </div>
          </form>

          {/* 分类列表 */}
          <div className={styles.categoryList}>
            {categories
              .filter(cat => cat.id !== 'all') // 不显示"全部"分类
              .map((category) => (
                <div key={category.id} className={styles.categoryItem}>
                  {editingCategory && editingCategory.id === category.id ? (
                    // 编辑模式
                    <div className={styles.editForm}>
                      <div className={styles.editRow}>
                        <input
                          type="text"
                          value={editingCategory.name}
                          onChange={(e) => setEditingCategory({
                            ...editingCategory,
                            name: e.target.value
                          })}
                          className={styles.editInput}
                        />
                        <div className={styles.colorPicker}>
                          {colors.map(color => (
                            <button
                              key={color}
                              type="button"
                              className={`${styles.colorButton} ${
                                editingCategory.color === color ? styles.selected : ''
                              }`}
                              style={{ backgroundColor: color }}
                              onClick={() => setEditingCategory({
                                ...editingCategory,
                                color
                              })}
                            />
                          ))}
                        </div>
                      </div>
                      <div className={styles.editActions}>
                        <button
                          type="button"
                          className={styles.saveButton}
                          onClick={handleSaveEdit}
                        >
                          保存
                        </button>
                        <button
                          type="button"
                          className={styles.cancelButton}
                          onClick={() => setEditingCategory(null)}
                        >
                          取消
                        </button>
                      </div>
                    </div>
                  ) : (
                    // 显示模式
                    <div className={styles.categoryInfo}>
                      <div className={styles.categoryMeta}>
                        <div
                          className={styles.colorIndicator}
                          style={{ backgroundColor: category.color }}
                        />
                        <span className={styles.categoryName}>{category.name}</span>
                        <span className={styles.itemCount}>
                          {getCategoryItemCount(category.id)} 项
                        </span>
                      </div>
                      <div className={styles.categoryActions}>
                        <button
                          className={styles.editButton}
                          onClick={() => handleEditCategory(category)}
                          title="编辑"
                        >
                          ✏️
                        </button>
                        {isDeletable(category) && (
                          <button
                            className={`${styles.deleteButton} ${
                              showDeleteConfirm === category.id ? styles.confirmDelete : ''
                            }`}
                            onClick={() => handleDeleteCategory(category.id)}
                            title={showDeleteConfirm === category.id ? "确认删除" : "删除"}
                          >
                            {showDeleteConfirm === category.id ? '确认删除?' : '🗑️'}
                          </button>
                        )}
                        {showDeleteConfirm === category.id && (
                          <button
                            className={styles.cancelDeleteButton}
                            onClick={() => setShowDeleteConfirm(null)}
                            title="取消"
                          >
                            取消
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
          </div>
        </div>

        <div className={styles.footer}>
          <p className={styles.note}>
            删除分类时，该分类下的所有内容将移动到"默认"分类中。
          </p>
        </div>
      </div>
    </div>
  );
};

export default CategoryManager;