import React, { useState, useEffect, useCallback } from 'react';
import { useAppSelector } from '../../hooks/useAppSelector';
import { useToast } from '../../hooks/useToast';
import { ClipboardItem } from '@/shared/types';
import styles from './EditItemModal.module.css';

interface EditItemModalProps {
  item: ClipboardItem;
  onSave: (id: string, updates: Partial<ClipboardItem>) => void;
  onCancel: () => void;
  onDelete: (id: string) => void;
}

const EditItemModal: React.FC<EditItemModalProps> = ({ 
  item, 
  onSave, 
  onCancel, 
  onDelete 
}) => {
  const { categories, items } = useAppSelector((state) => state.app);
  const { showToast } = useToast();
  
  const [formData, setFormData] = useState({
    title: item.title,
    content: item.content,
    category: item.category,
    contentType: item.contentType,
    shortcut: item.shortcut || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isCheckingShortcut, setIsCheckingShortcut] = useState(false);

  useEffect(() => {
    setFormData({
      title: item.title,
      content: item.content,
      category: item.category,
      contentType: item.contentType,
      shortcut: item.shortcut || '',
    });
  }, [item]);

  // 检查快捷键冲突
  const checkShortcutConflict = useCallback(async (shortcut: string): Promise<string | null> => {
    if (!shortcut.trim()) return null;

    // 检查本地数据中的冲突
    const conflictItem = items.find(existingItem => 
      existingItem.id !== item.id && 
      existingItem.shortcut === shortcut.trim()
    );

    if (conflictItem) {
      return `快捷键已被"${conflictItem.title}"使用`;
    }

    // 如果快捷键没有变化，不需要检查系统级冲突
    if (item.shortcut === shortcut.trim()) {
      return null;
    }

    // 检查系统级快捷键冲突
    try {
      const isAvailable = await window.electronAPI.isShortcutAvailable(shortcut.trim());
      if (!isAvailable) {
        return '此快捷键已被系统或其他应用使用';
      }
    } catch (error) {
      console.error('Error checking shortcut availability:', error);
      return '无法验证快捷键，请稍后重试';
    }

    return null;
  }, [items, item.id, item.shortcut]);

  // 验证快捷键格式
  const isValidShortcutFormat = (shortcut: string): boolean => {
    if (!shortcut.trim()) return true; // 空值是有效的
    
    // 基本的快捷键格式检查：至少包含一个修饰键+一个基本键
    const shortcutPattern = /^(Ctrl|Cmd|Alt|Shift)(\+(Ctrl|Cmd|Alt|Shift))*\+[A-Z0-9]$/i;
    return shortcutPattern.test(shortcut.trim());
  };

  const validateForm = async (): Promise<boolean> => {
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

    // 验证快捷键格式
    if (formData.shortcut.trim() && !isValidShortcutFormat(formData.shortcut)) {
      newErrors.shortcut = '快捷键格式不正确，例如: Ctrl+1, Alt+A';
    }

    // 检查快捷键冲突
    if (formData.shortcut.trim() && !newErrors.shortcut) {
      const conflictError = await checkShortcutConflict(formData.shortcut);
      if (conflictError) {
        newErrors.shortcut = conflictError;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCheckingShortcut(true);
    
    try {
      const isValid = await validateForm();
      if (isValid) {
        const updates: Partial<ClipboardItem> = {
          title: formData.title.trim(),
          content: formData.content.trim(),
          category: formData.category,
          contentType: formData.contentType,
          shortcut: formData.shortcut.trim() || undefined,
        };
        onSave(item.id, updates);
      }
    } catch (error) {
      console.error('Error validating form:', error);
      showToast({
        message: '保存失败，请稍后重试',
        type: 'error',
        duration: 3000,
      });
    } finally {
      setIsCheckingShortcut(false);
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

  const handleDelete = () => {
    if (showDeleteConfirm) {
      onDelete(item.id);
    } else {
      setShowDeleteConfirm(true);
    }
  };

  const formatDate = (date: Date | string) => {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className={styles.modalOverlay} onClick={onCancel}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>编辑内容</h2>
          <button className={styles.closeButton} onClick={onCancel}>
            ×
          </button>
        </div>

        <div className={styles.itemInfo}>
          <div className={styles.infoRow}>
            <span className={styles.label}>创建时间:</span>
            <span className={styles.value}>{formatDate(item.createdAt)}</span>
          </div>
          <div className={styles.infoRow}>
            <span className={styles.label}>使用次数:</span>
            <span className={styles.value}>{item.useCount} 次</span>
          </div>
          {item.lastUsed && (
            <div className={styles.infoRow}>
              <span className={styles.label}>最后使用:</span>
              <span className={styles.value}>{formatDate(item.lastUsed)}</span>
            </div>
          )}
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
              {categories.filter(cat => cat.id !== 'all').map((category) => (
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
              className={`${styles.input} ${errors.shortcut ? styles.error : ''}`}
              placeholder="例如: Ctrl+1, Alt+A, Shift+F1"
            />
            {errors.shortcut && <span className={styles.errorMessage}>{errors.shortcut}</span>}
            <div className={styles.shortcutHint}>
              支持的格式: Ctrl/Cmd/Alt/Shift + 字母/数字
            </div>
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
              rows={8}
            />
            {errors.content && <span className={styles.errorMessage}>{errors.content}</span>}
          </div>

          <div className={styles.footer}>
            <div className={styles.leftActions}>
              <button 
                type="button" 
                className={`${styles.deleteButton} ${showDeleteConfirm ? styles.confirmDelete : ''}`}
                onClick={handleDelete}
              >
                {showDeleteConfirm ? '确认删除' : '删除'}
              </button>
              {showDeleteConfirm && (
                <button 
                  type="button" 
                  className={styles.cancelDeleteButton}
                  onClick={() => setShowDeleteConfirm(false)}
                >
                  取消
                </button>
              )}
            </div>
            <div className={styles.rightActions}>
              <button type="button" className={styles.cancelButton} onClick={onCancel}>
                取消
              </button>
              <button 
                type="submit" 
                className={styles.saveButton}
                disabled={isCheckingShortcut}
              >
                {isCheckingShortcut ? '验证中...' : '保存更改'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditItemModal;