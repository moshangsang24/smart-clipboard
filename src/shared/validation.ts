import { ClipboardItem, Category, AppSettings } from './types';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export class ValidationService {
  static validateClipboardItem(item: Partial<ClipboardItem>): ValidationResult {
    const errors: string[] = [];

    // 标题验证
    if (!item.title || typeof item.title !== 'string') {
      errors.push('标题是必需的');
    } else {
      if (item.title.trim().length === 0) {
        errors.push('标题不能为空');
      }
      if (item.title.length > 100) {
        errors.push('标题长度不能超过100个字符');
      }
    }

    // 内容验证
    if (!item.content || typeof item.content !== 'string') {
      errors.push('内容是必需的');
    } else {
      if (item.content.trim().length === 0) {
        errors.push('内容不能为空');
      }
      if (item.content.length > 10000) {
        errors.push('内容长度不能超过10000个字符');
      }
    }

    // 分类验证
    if (!item.category || typeof item.category !== 'string') {
      errors.push('分类是必需的');
    } else {
      if (item.category.trim().length === 0) {
        errors.push('分类不能为空');
      }
    }

    // 内容类型验证
    if (item.contentType && !['text', 'richtext'].includes(item.contentType)) {
      errors.push('内容类型必须是 text 或 richtext');
    }

    // 快捷键验证
    if (item.shortcut && typeof item.shortcut === 'string') {
      if (!this.isValidShortcut(item.shortcut)) {
        errors.push('快捷键格式无效（例如: Ctrl+1, Alt+A）');
      }
    }

    // 使用次数验证
    if (item.useCount !== undefined) {
      if (typeof item.useCount !== 'number' || item.useCount < 0) {
        errors.push('使用次数必须是非负数');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  static validateCategory(category: Partial<Category>): ValidationResult {
    const errors: string[] = [];

    // 名称验证
    if (!category.name || typeof category.name !== 'string') {
      errors.push('分类名称是必需的');
    } else {
      if (category.name.trim().length === 0) {
        errors.push('分类名称不能为空');
      }
      if (category.name.length > 50) {
        errors.push('分类名称长度不能超过50个字符');
      }
    }

    // 颜色验证
    if (!category.color || typeof category.color !== 'string') {
      errors.push('颜色是必需的');
    } else {
      if (!this.isValidColor(category.color)) {
        errors.push('颜色格式无效（例如: #ff0000）');
      }
    }

    // 排序顺序验证
    if (category.sortOrder !== undefined) {
      if (typeof category.sortOrder !== 'number' || category.sortOrder < 0) {
        errors.push('排序顺序必须是非负数');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  static validateSettings(settings: Partial<AppSettings>): ValidationResult {
    const errors: string[] = [];

    // 窗口大小验证
    if (settings.windowSize) {
      if (typeof settings.windowSize !== 'object') {
        errors.push('窗口大小必须是对象');
      } else {
        if (typeof settings.windowSize.width !== 'number' || settings.windowSize.width < 200) {
          errors.push('窗口宽度必须至少为200像素');
        }
        if (typeof settings.windowSize.height !== 'number' || settings.windowSize.height < 300) {
          errors.push('窗口高度必须至少为300像素');
        }
      }
    }

    // 主题验证
    if (settings.theme && !['light', 'dark', 'system'].includes(settings.theme)) {
      errors.push('主题必须是 light、dark 或 system');
    }

    // 全局快捷键验证
    if (settings.globalShortcut && typeof settings.globalShortcut === 'string') {
      if (!this.isValidShortcut(settings.globalShortcut)) {
        errors.push('全局快捷键格式无效');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  private static isValidShortcut(shortcut: string): boolean {
    // 验证快捷键格式，例如: Ctrl+1, Alt+A, Cmd+Space, Shift+F1
    const shortcutRegex = /^(Ctrl|Cmd|Alt|Shift)(\+(Ctrl|Cmd|Alt|Shift))*\+([A-Za-z0-9]|F[1-12]|Space|Enter|Escape|Tab|Backspace|Delete|Home|End|PageUp|PageDown|Up|Down|Left|Right)$/;
    return shortcutRegex.test(shortcut);
  }

  private static isValidColor(color: string): boolean {
    // 验证十六进制颜色格式
    const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    return hexColorRegex.test(color);
  }

  static sanitizeInput(input: string, maxLength: number = 1000): string {
    if (typeof input !== 'string') return '';
    
    return input
      .trim()
      .substring(0, maxLength)
      .replace(/[\x00-\x1F\x7F]/g, ''); // 移除控制字符
  }

  static validateSearchQuery(query: string): ValidationResult {
    const errors: string[] = [];

    if (typeof query !== 'string') {
      errors.push('搜索查询必须是字符串');
    } else {
      if (query.length > 100) {
        errors.push('搜索查询长度不能超过100个字符');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}