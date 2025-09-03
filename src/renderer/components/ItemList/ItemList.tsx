import React, { useMemo, useState, useEffect } from 'react';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { useAppSelector } from '../../hooks/useAppSelector';
import { useToast } from '../../hooks/useToast';
import { copyToClipboard, setSelectedItem, updateItem, deleteItem } from '../../store/slices/appSlice';
import { ClipboardItem } from '@/shared/types';
import ItemCard from '../ItemCard/ItemCard';
import EditItemModal from '../EditItemModal/EditItemModal';
import styles from './ItemList.module.css';

const ItemList: React.FC = () => {
  const dispatch = useAppDispatch();
  const { items, selectedCategoryId, searchQuery, selectedItemId, sortBy, sortOrder, viewMode } = useAppSelector((state) => state.app);
  const [editingItem, setEditingItem] = useState<ClipboardItem | null>(null);

  const filteredItems = useMemo(() => {
    let filtered = [...items]; // 创建副本避免修改原数组

    // 按分类过滤
    if (selectedCategoryId) {
      filtered = filtered.filter(item => item.category === selectedCategoryId);
    }

    // 按搜索查询过滤
    if (searchQuery.trim()) {
      const query = searchQuery.trim();
      try {
        // 尝试作为正则表达式匹配
        const regex = new RegExp(query, 'i');
        filtered = filtered.filter(item => 
          regex.test(item.title) || regex.test(item.content)
        );
      } catch {
        // 如果不是有效的正则表达式，则使用普通字符串匹配
        const lowerQuery = query.toLowerCase();
        filtered = filtered.filter(item => 
          item.title.toLowerCase().includes(lowerQuery) ||
          item.content.toLowerCase().includes(lowerQuery)
        );
      }
    }

    // 动态排序（创建副本避免修改原数组）
    return [...filtered].sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'lastUsed':
          if (a.lastUsed && b.lastUsed) {
            comparison = new Date(a.lastUsed).getTime() - new Date(b.lastUsed).getTime();
          } else if (a.lastUsed && !b.lastUsed) {
            comparison = -1;
          } else if (!a.lastUsed && b.lastUsed) {
            comparison = 1;
          } else {
            // 如果都没有lastUsed，按创建时间排序
            comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          }
          break;
          
        case 'useCount':
          comparison = a.useCount - b.useCount;
          break;
          
        case 'createdAt':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
          
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
          
        default:
          comparison = 0;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [items, selectedCategoryId, searchQuery, sortBy, sortOrder]);

  const handleItemClick = (item: ClipboardItem) => {
    dispatch(setSelectedItem(item.id === selectedItemId ? null : item.id));
  };

  const [copyingItemId, setCopyingItemId] = useState<string | null>(null);
  const [copiedItemId, setCopiedItemId] = useState<string | null>(null);
  const { showToast } = useToast();

  const handleItemDoubleClick = async (item: ClipboardItem) => {
    setCopyingItemId(item.id);
    try {
      await dispatch(copyToClipboard({ itemId: item.id, content: item.content })).unwrap();
      setCopiedItemId(item.id);
      setTimeout(() => setCopiedItemId(null), 1500);
      
      // 显示成功的Toast提示
      showToast({
        message: `已复制: ${item.title}`,
        type: 'success',
        duration: 2000,
      });
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      
      // 显示错误的Toast提示
      showToast({
        message: '复制失败，请重试',
        type: 'error',
        duration: 3000,
      });
    } finally {
      setCopyingItemId(null);
    }
  };

  const handleEdit = (item: ClipboardItem) => {
    setEditingItem(item);
  };

  const handleSave = async (id: string, updates: Partial<ClipboardItem>) => {
    try {
      await dispatch(updateItem({ id, updates })).unwrap();
      setEditingItem(null);
    } catch (error) {
      console.error('Failed to update item:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await dispatch(deleteItem(id)).unwrap();
      setEditingItem(null);
    } catch (error) {
      console.error('Failed to delete item:', error);
    }
  };

  const handleCancelEdit = () => {
    setEditingItem(null);
  };

  // 键盘导航支持
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (editingItem) return; // 编辑模式时不处理键盘导航
      
      const currentIndex = filteredItems.findIndex(item => item.id === selectedItemId);
      let newIndex = currentIndex;
      
      switch (event.key) {
        case 'ArrowUp':
          event.preventDefault();
          newIndex = currentIndex > 0 ? currentIndex - 1 : filteredItems.length - 1;
          break;
        case 'ArrowDown':
          event.preventDefault();
          newIndex = currentIndex < filteredItems.length - 1 ? currentIndex + 1 : 0;
          break;
        case 'Enter':
          event.preventDefault();
          if (selectedItemId && filteredItems.length > 0) {
            const selectedItem = filteredItems.find(item => item.id === selectedItemId);
            if (selectedItem) {
              handleItemDoubleClick(selectedItem);
            }
          }
          break;
        default:
          return;
      }
      
      if (newIndex !== currentIndex && filteredItems[newIndex]) {
        dispatch(setSelectedItem(filteredItems[newIndex].id));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredItems, selectedItemId, editingItem, dispatch, handleItemDoubleClick]);

  if (filteredItems.length === 0) {
    return (
      <div className={styles.emptyState}>
        <div className={styles.emptyIcon}>📋</div>
        <div className={styles.emptyTitle}>
          {searchQuery ? '未找到匹配的内容' : '还没有内容'}
        </div>
        <div className={styles.emptyDescription}>
          {searchQuery 
            ? '尝试调整搜索条件或添加新的内容项'
            : '点击下方的 + 按钮添加你的第一个内容项'
          }
        </div>
      </div>
    );
  }

  // 根据视图模式获取容器样式类
  const getContainerClassName = () => {
    switch (viewMode) {
      case 'grid':
        return `${styles.listContainer} ${styles.gridView}`;
      case 'list':
        return `${styles.listContainer} ${styles.listView}`;
      default:
        return styles.listContainer;
    }
  };

  return (
    <div className={styles.itemList}>
      <div className={getContainerClassName()}>
        {filteredItems.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            isSelected={item.id === selectedItemId}
            isCopying={item.id === copyingItemId}
            isCopied={item.id === copiedItemId}
            onClick={() => handleItemClick(item)}
            onDoubleClick={() => handleItemDoubleClick(item)}
            onEdit={handleEdit}
            onDelete={handleDelete}
            viewMode={viewMode}
          />
        ))}
      </div>
      {editingItem && (
        <EditItemModal
          item={editingItem}
          onSave={handleSave}
          onCancel={handleCancelEdit}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
};

export default ItemList;