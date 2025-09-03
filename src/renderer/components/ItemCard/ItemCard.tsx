import React, { useState } from 'react';
import { ClipboardItem } from '@/shared/types';
import styles from './ItemCard.module.css';

interface ItemCardProps {
  item: ClipboardItem;
  isSelected: boolean;
  isCopying?: boolean;
  isCopied?: boolean;
  onClick: () => void;
  onDoubleClick: () => void;
  onEdit?: (item: ClipboardItem) => void;
  onDelete?: (id: string) => void;
  viewMode?: 'card' | 'grid' | 'list';
}

const ItemCard: React.FC<ItemCardProps> = ({ 
  item, 
  isSelected, 
  isCopying = false,
  isCopied = false,
  onClick, 
  onDoubleClick, 
  onEdit, 
  onDelete,
  viewMode = 'card'
}) => {
  const [showActions, setShowActions] = useState(false);
  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      const hours = Math.floor(diff / (1000 * 60 * 60));
      if (hours === 0) {
        const minutes = Math.floor(diff / (1000 * 60));
        return minutes === 0 ? '刚刚' : `${minutes} 分钟前`;
      }
      return `${hours} 小时前`;
    } else if (days < 7) {
      return `${days} 天前`;
    } else {
      return d.toLocaleDateString('zh-CN');
    }
  };

  const truncateContent = (content: string, maxLength: number = 100) => {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '...';
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit?.(item);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete?.(item.id);
  };

  const handleMouseEnter = () => {
    setShowActions(true);
  };

  const handleMouseLeave = () => {
    setShowActions(false);
  };

  const getCardClassName = () => {
    let className = styles.itemCard;
    if (viewMode === 'grid') className += ` ${styles.gridCard}`;
    if (viewMode === 'list') className += ` ${styles.listCard}`;
    if (isSelected) className += ` ${styles.selected}`;
    if (isCopying) className += ` ${styles.copying}`;
    if (isCopied) className += ` ${styles.copied}`;
    return className;
  };

  const getTitle = () => {
    if (isCopying) return '正在复制...';
    if (isCopied) return '已复制!';
    return '双击复制到剪切板';
  };

  // 渲染列表视图（水平布局）
  if (viewMode === 'list') {
    return (
      <div
        className={getCardClassName()}
        onClick={onClick}
        onDoubleClick={onDoubleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        title={getTitle()}
      >
        <div className={styles.listContent}>
          <div className={styles.listMain}>
            <h3 className={styles.listTitle}>{item.title}</h3>
            <p className={styles.listText}>{truncateContent(item.content, 60)}</p>
          </div>
          <div className={styles.listMeta}>
            <span className={styles.category}>{item.category}</span>
            {item.shortcut && (
              <span className={styles.shortcut}>{item.shortcut}</span>
            )}
            <span className={styles.timestamp}>
              {item.lastUsed ? formatDate(item.lastUsed) : formatDate(item.createdAt)}
            </span>
          </div>
        </div>
        
        {(showActions || isSelected) && (onEdit || onDelete) && (
          <div className={styles.actions}>
            {onEdit && (
              <button 
                className={styles.actionButton}
                onClick={handleEdit}
                title="编辑"
              >
                ✏️
              </button>
            )}
            {onDelete && (
              <button 
                className={styles.actionButton}
                onClick={handleDelete}
                title="删除"
              >
                🗑️
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  // 渲染卡片/网格视图（垂直布局）
  return (
    <div
      className={getCardClassName()}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      title={getTitle()}
    >
      <div className={styles.header}>
        <h3 className={styles.title}>{item.title}</h3>
        <div className={styles.meta}>
          {item.shortcut && (
            <span className={styles.shortcut} title="快捷键">
              {item.shortcut}
            </span>
          )}
          <span className={styles.useCount} title="使用次数">
            {item.useCount > 0 && `${item.useCount}x`}
          </span>
        </div>
      </div>
      
      {(showActions || isSelected) && (onEdit || onDelete) && (
        <div className={styles.actions}>
          {onEdit && (
            <button 
              className={styles.actionButton}
              onClick={handleEdit}
              title="编辑"
            >
              ✏️
            </button>
          )}
          {onDelete && (
            <button 
              className={styles.actionButton}
              onClick={handleDelete}
              title="删除"
            >
              🗑️
            </button>
          )}
        </div>
      )}
      
      <div className={styles.content}>
        {truncateContent(item.content, viewMode === 'grid' ? 80 : 100)}
      </div>
      
      <div className={styles.footer}>
        <span className={styles.category} title="分类">
          {item.category}
        </span>
        <span className={styles.timestamp} title="最后使用时间">
          {item.lastUsed ? formatDate(item.lastUsed) : formatDate(item.createdAt)}
        </span>
      </div>
    </div>
  );
};

export default ItemCard;