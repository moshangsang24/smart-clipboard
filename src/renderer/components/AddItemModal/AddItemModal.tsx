import React, { useState, useEffect } from 'react';
import { useAppSelector } from '../../hooks/useAppSelector';
import { ClipboardItem } from '@/shared/types';
import styles from './AddItemModal.module.css';

interface AddItemModalProps {
  onSave: (item: Omit<ClipboardItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
}

const AddItemModal: React.FC<AddItemModalProps> = ({ onSave, onCancel }) => {
  const { categories, isLoading } = useAppSelector((state) => state.app);
  
  const availableCategories = categories.filter(cat => cat.id !== 'all');
  
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: availableCategories[0]?.id || '',
    contentType: 'text' as const,
    shortcut: '',
    useCount: 0,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // 确保在分类数据加载后更新默认分类
  useEffect(() => {
    if (availableCategories.length > 0 && !formData.category) {
      setFormData(prev => ({
        ...prev,
        category: availableCategories[0].id
      }));
    }
  }, [availableCategories, formData.category]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = '标题不能为空';
    }

    if (!formData.content.trim()) {
      newErrors.content = '内容不能为空';
    }

    if (!formData.category) {
      newErrors.category = '请选择分类';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSave({
        ...formData,
        lastUsed: undefined,
      });
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // 清除对应字段的错误
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // 如果没有可用分类，显示提示
  if (availableCategories.length === 0) {
    return (
      <div className={styles.modalOverlay} onClick={onCancel}>
        <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
          <div className={styles.header}>
            <h2 className={styles.title}>无法添加内容</h2>
            <button className={styles.closeButton} onClick={onCancel}>
              ×
            </button>
          </div>
          <div style={{ padding: '20px', textAlign: 'center' }}>
            <p>请先创建一个分类，然后再添加内容。</p>
            <button 
              type="button" 
              className={styles.saveButton}
              onClick={onCancel}
              style={{ marginTop: '20px' }}
            >
              确定
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.modalOverlay} onClick={onCancel}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>添加新内容</h2>
          <button className={styles.closeButton} onClick={onCancel}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="title" className={styles.label}>
              标题 <span className={styles.required}>*</span>
            </label>
            <input
              id="title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleInputChange}
              className={`${styles.input} ${errors.title ? styles.error : ''}`}
              placeholder="输入内容标题..."
            />
            {errors.title && <span className={styles.errorMessage}>{errors.title}</span>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="category" className={styles.label}>
              分类 <span className={styles.required}>*</span>
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              className={`${styles.select} ${errors.category ? styles.error : ''}`}
            >
              <option value="">请选择分类</option>
              {availableCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {errors.category && <span className={styles.errorMessage}>{errors.category}</span>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="shortcut" className={styles.label}>
              快捷键
            </label>
            <input
              id="shortcut"
              name="shortcut"
              type="text"
              value={formData.shortcut}
              onChange={handleInputChange}
              className={styles.input}
              placeholder="例如: Ctrl+1"
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="content" className={styles.label}>
              内容 <span className={styles.required}>*</span>
            </label>
            <textarea
              id="content"
              name="content"
              value={formData.content}
              onChange={handleInputChange}
              className={`${styles.textarea} ${errors.content ? styles.error : ''}`}
              placeholder="输入要保存的内容..."
              rows={6}
            />
            {errors.content && <span className={styles.errorMessage}>{errors.content}</span>}
          </div>

          <div className={styles.footer}>
            <button type="button" className={styles.cancelButton} onClick={onCancel}>
              取消
            </button>
            <button 
              type="submit" 
              className={styles.saveButton}
              disabled={isLoading}
            >
              {isLoading ? '保存中...' : '保存'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddItemModal;