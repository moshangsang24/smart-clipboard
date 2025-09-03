import React, { useState, useEffect } from 'react';
import { useAppSelector } from '../../hooks/useAppSelector';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { useToast } from '../../hooks/useToast';
import { AppSettings } from '@/shared/types';
import styles from './SettingsModal.module.css';

interface SettingsModalProps {
  onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ onClose }) => {
  const { settings } = useAppSelector((state) => state.app);
  const dispatch = useAppDispatch();
  const { showToast } = useToast();

  const [formData, setFormData] = useState<Partial<AppSettings>>({
    alwaysOnTop: false,
    autoHide: true,
    autoHideDelay: 3000,
    theme: 'system',
    globalShortcut: 'Alt+Space',
    autoStart: false,
    showInTray: true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      setFormData({
        alwaysOnTop: settings.alwaysOnTop,
        autoHide: settings.autoHide,
        autoHideDelay: settings.autoHideDelay || 3000,
        theme: settings.theme,
        globalShortcut: settings.globalShortcut,
        autoStart: settings.autoStart,
        showInTray: settings.showInTray,
      });
    }
  }, [settings]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.globalShortcut?.trim()) {
      newErrors.globalShortcut = '全局快捷键不能为空';
    }

    if (formData.autoHideDelay && (formData.autoHideDelay < 1000 || formData.autoHideDelay > 30000)) {
      newErrors.autoHideDelay = '自动隐藏延迟必须在1-30秒之间';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSaving(true);
    try {
      await window.electronAPI.updateSettings(formData);
      showToast({
        message: '设置已保存',
        type: 'success',
        duration: 2000,
      });
      onClose();
    } catch (error) {
      console.error('Failed to save settings:', error);
      showToast({
        message: '保存设置失败',
        type: 'error',
        duration: 3000,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : 
              type === 'number' ? Number(value) : value
    }));
    
    // 清除对应字段的错误
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleExportData = async () => {
    try {
      const filePath = await window.electronAPI.exportData();
      showToast({
        message: `数据已导出到: ${filePath}`,
        type: 'success',
        duration: 5000,
      });
    } catch (error: any) {
      if (error.message !== 'Export cancelled') {
        showToast({
          message: `导出失败: ${error.message}`,
          type: 'error',
          duration: 3000,
        });
      }
    }
  };

  const handleImportData = async () => {
    try {
      const itemCount = await window.electronAPI.importData();
      showToast({
        message: `成功导入 ${itemCount} 个内容项`,
        type: 'success',
        duration: 3000,
      });
      
      // 重新获取数据
      window.location.reload();
    } catch (error: any) {
      if (error.message !== 'Import cancelled') {
        showToast({
          message: `导入失败: ${error.message}`,
          type: 'error',
          duration: 3000,
        });
      }
    }
  };

  const handleClearData = async () => {
    try {
      await window.electronAPI.clearData();
      showToast({
        message: '数据已清空',
        type: 'success',
        duration: 3000,
      });
      
      // 重新加载应用
      window.location.reload();
    } catch (error: any) {
      if (error.message !== 'Clear cancelled') {
        showToast({
          message: `清空失败: ${error.message}`,
          type: 'error',
          duration: 3000,
        });
      }
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>设置</h2>
          <button className={styles.closeButton} onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>外观设置</h3>
            
            <div className={styles.formGroup}>
              <label htmlFor="theme" className={styles.label}>
                主题
              </label>
              <select
                id="theme"
                name="theme"
                value={formData.theme}
                onChange={handleInputChange}
                className={styles.select}
              >
                <option value="light">浅色</option>
                <option value="dark">深色</option>
                <option value="system">跟随系统</option>
              </select>
            </div>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>窗口行为</h3>
            
            <div className={styles.formGroup}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  name="alwaysOnTop"
                  checked={formData.alwaysOnTop}
                  onChange={handleInputChange}
                  className={styles.checkbox}
                />
                <span className={styles.checkboxText}>窗口保持置顶</span>
              </label>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  name="autoHide"
                  checked={formData.autoHide}
                  onChange={handleInputChange}
                  className={styles.checkbox}
                />
                <span className={styles.checkboxText}>失去焦点时自动隐藏</span>
              </label>
            </div>

            {formData.autoHide && (
              <div className={styles.formGroup}>
                <label htmlFor="autoHideDelay" className={styles.label}>
                  自动隐藏延迟 (毫秒)
                </label>
                <input
                  id="autoHideDelay"
                  name="autoHideDelay"
                  type="number"
                  min="1000"
                  max="30000"
                  step="500"
                  value={formData.autoHideDelay}
                  onChange={handleInputChange}
                  className={`${styles.input} ${errors.autoHideDelay ? styles.error : ''}`}
                />
                {errors.autoHideDelay && (
                  <span className={styles.errorMessage}>{errors.autoHideDelay}</span>
                )}
              </div>
            )}

            <div className={styles.formGroup}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  name="showInTray"
                  checked={formData.showInTray}
                  onChange={handleInputChange}
                  className={styles.checkbox}
                />
                <span className={styles.checkboxText}>显示系统托盘图标</span>
              </label>
            </div>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>快捷键设置</h3>
            
            <div className={styles.formGroup}>
              <label htmlFor="globalShortcut" className={styles.label}>
                全局快捷键
              </label>
              <input
                id="globalShortcut"
                name="globalShortcut"
                type="text"
                value={formData.globalShortcut}
                onChange={handleInputChange}
                className={`${styles.input} ${errors.globalShortcut ? styles.error : ''}`}
                placeholder="例如: Alt+Space"
              />
              {errors.globalShortcut && (
                <span className={styles.errorMessage}>{errors.globalShortcut}</span>
              )}
              <div className={styles.hint}>
                用于显示/隐藏主窗口的全局快捷键
              </div>
            </div>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>系统设置</h3>
            
            <div className={styles.formGroup}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  name="autoStart"
                  checked={formData.autoStart}
                  onChange={handleInputChange}
                  className={styles.checkbox}
                />
                <span className={styles.checkboxText}>开机自动启动</span>
              </label>
            </div>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>数据管理</h3>
            
            <div className={styles.formGroup}>
              <div className={styles.buttonGroup}>
                <button
                  type="button"
                  onClick={handleExportData}
                  className={styles.secondaryButton}
                >
                  导出数据
                </button>
                <button
                  type="button"
                  onClick={handleImportData}
                  className={styles.secondaryButton}
                >
                  导入数据
                </button>
              </div>
              <div className={styles.hint}>
                备份和恢复您的剪切板数据
              </div>
            </div>
            
            <div className={styles.formGroup}>
              <button
                type="button"
                onClick={handleClearData}
                className={styles.dangerButton}
              >
                清空所有数据
              </button>
              <div className={styles.hint}>
                ⚠️ 删除所有内容项、分类和设置，无法撤销
              </div>
            </div>
          </div>

          <div className={styles.footer}>
            <button type="button" className={styles.cancelButton} onClick={onClose}>
              取消
            </button>
            <button 
              type="submit" 
              className={styles.saveButton}
              disabled={isSaving}
            >
              {isSaving ? '保存中...' : '保存设置'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettingsModal;