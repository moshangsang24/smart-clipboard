import Store from 'electron-store';
import { v4 as uuidv4 } from 'uuid';
import { ClipboardItem, Category, AppSettings } from '@/shared/types';
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS } from '@/shared/constants';
import { ValidationService } from '@/shared/validation';

interface StoreSchema {
  items: ClipboardItem[];
  categories: Category[];
  settings: AppSettings;
  version: string;
}

export class DataService {
  private store: Store<StoreSchema>;

  constructor() {
    console.log('Initializing DataService...');
    console.log('DEFAULT_CATEGORIES:', DEFAULT_CATEGORIES);
    this.store = new Store<StoreSchema>({
      name: 'smart-clipboard-data',
      defaults: {
        items: [],
        categories: DEFAULT_CATEGORIES.map(cat => ({
          ...cat,
          createdAt: new Date().toISOString(),
        })),
        settings: DEFAULT_SETTINGS,
        version: '1.0.0',
      },
      schema: {
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              title: { type: 'string' },
              content: { type: 'string' },
              category: { type: 'string' },
              contentType: { type: 'string', enum: ['text', 'richtext'] },
              shortcut: { type: 'string' },
              createdAt: { type: 'string' },
              updatedAt: { type: 'string' },
              lastUsed: { type: 'string' },
              useCount: { type: 'number' },
            },
            required: ['id', 'title', 'content', 'category', 'contentType', 'createdAt', 'updatedAt', 'useCount'],
          },
        },
        categories: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              color: { type: 'string' },
              icon: { type: 'string' },
              sortOrder: { type: 'number' },
              createdAt: { type: 'string' },
            },
            required: ['id', 'name', 'color', 'sortOrder', 'createdAt'],
          },
        },
        settings: { type: 'object' },
        version: { type: 'string' },
      },
    });

    this.initialize();
  }

  private toDate(dateValue: Date | string): Date {
    return typeof dateValue === 'string' ? new Date(dateValue) : dateValue;
  }

  private initialize(): void {
    console.log('DataService.initialize called');
    // 检查数据版本并进行必要的迁移
    const currentVersion = this.store.get('version');
    console.log('Current version:', currentVersion);
    if (!currentVersion) {
      this.store.set('version', '1.0.0');
    }

    // 确保默认分类存在
    const categories = this.store.get('categories');
    console.log('Existing categories in store:', categories);
    if (categories.length === 0) {
      console.log('No categories found, setting default categories');
      this.store.set('categories', DEFAULT_CATEGORIES.map(cat => ({
        ...cat,
        createdAt: new Date().toISOString(),
      })));
      console.log('Default categories set');
    } else {
      console.log(`Found ${categories.length} existing categories`);
    }
  }

  // 剪切板项目操作
  async createItem(itemData: Omit<ClipboardItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    // 验证数据
    const validation = ValidationService.validateClipboardItem(itemData);
    if (!validation.isValid) {
      throw new Error(`数据验证失败: ${validation.errors.join(', ')}`);
    }

    // 检查快捷键是否已被使用
    if (itemData.shortcut) {
      const existingItems = this.store.get('items');
      const shortcutExists = existingItems.some(item => item.shortcut === itemData.shortcut);
      if (shortcutExists) {
        throw new Error(`快捷键 "${itemData.shortcut}" 已被使用`);
      }
    }

    const items = this.store.get('items');
    const now = new Date().toISOString();
    const newItem: ClipboardItem = {
      ...itemData,
      id: uuidv4(),
      createdAt: now,
      updatedAt: now,
    };

    items.unshift(newItem); // 添加到开头
    this.store.set('items', items);
    
    return newItem.id;
  }

  async getItems(categoryId?: string): Promise<ClipboardItem[]> {
    console.log(`DataService.getItems called with categoryId: ${categoryId}`);
    let items = this.store.get('items');
    console.log(`Found ${items.length} items in store`);
    
    // 转换日期字符串为Date对象
    items = items.map(item => ({
      ...item,
      createdAt: new Date(item.createdAt),
      updatedAt: new Date(item.updatedAt),
      lastUsed: item.lastUsed ? new Date(item.lastUsed) : undefined,
    }));

    if (categoryId && categoryId !== 'all') {
      items = items.filter(item => item.category === categoryId);
    }

    // 按使用频率和时间排序
    return items.sort((a, b) => {
      // 首先按最近使用时间排序
      if (a.lastUsed && b.lastUsed) {
        return this.toDate(b.lastUsed).getTime() - this.toDate(a.lastUsed).getTime();
      }
      if (a.lastUsed && !b.lastUsed) return -1;
      if (!a.lastUsed && b.lastUsed) return 1;
      
      // 然后按使用次数排序
      if (a.useCount !== b.useCount) {
        return b.useCount - a.useCount;
      }
      
      // 最后按创建时间排序
      return this.toDate(b.createdAt).getTime() - this.toDate(a.createdAt).getTime();
    });
  }

  async updateItem(id: string, updates: Partial<ClipboardItem>): Promise<void> {
    const items = this.store.get('items');
    const index = items.findIndex(item => item.id === id);
    
    if (index === -1) {
      throw new Error(`项目 ${id} 未找到`);
    }

    // 验证更新数据
    const mergedData = { ...items[index], ...updates };
    const validation = ValidationService.validateClipboardItem(mergedData);
    if (!validation.isValid) {
      throw new Error(`数据验证失败: ${validation.errors.join(', ')}`);
    }

    // 检查快捷键冲突（如果更新了快捷键）
    if (updates.shortcut && updates.shortcut !== items[index].shortcut) {
      const shortcutExists = items.some((item, i) => i !== index && item.shortcut === updates.shortcut);
      if (shortcutExists) {
        throw new Error(`快捷键 "${updates.shortcut}" 已被使用`);
      }
    }

    items[index] = {
      ...items[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.store.set('items', items);
  }

  async deleteItem(id: string): Promise<void> {
    const items = this.store.get('items');
    const filteredItems = items.filter(item => item.id !== id);
    
    if (filteredItems.length === items.length) {
      throw new Error(`Item with id ${id} not found`);
    }

    this.store.set('items', filteredItems);
  }

  async searchItems(query: string): Promise<ClipboardItem[]> {
    // 验证搜索查询
    const validation = ValidationService.validateSearchQuery(query);
    if (!validation.isValid) {
      throw new Error(`搜索查询验证失败: ${validation.errors.join(', ')}`);
    }

    const items = await this.getItems();
    const sanitizedQuery = ValidationService.sanitizeInput(query.toLowerCase(), 100);
    
    if (sanitizedQuery.length === 0) {
      return items; // 返回所有项目如果查询为空
    }
    
    return items.filter(item => 
      item.title.toLowerCase().includes(sanitizedQuery) ||
      item.content.toLowerCase().includes(sanitizedQuery)
    );
  }

  async incrementUseCount(id: string): Promise<void> {
    const items = this.store.get('items');
    const index = items.findIndex(item => item.id === id);
    
    if (index === -1) {
      throw new Error(`Item with id ${id} not found`);
    }

    items[index] = {
      ...items[index],
      useCount: items[index].useCount + 1,
      lastUsed: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.store.set('items', items);
  }

  // 分类操作
  async getCategories(): Promise<Category[]> {
    console.log('DataService.getCategories called');
    const categories = this.store.get('categories');
    console.log(`Found ${categories.length} categories in store`);
    return categories.map(cat => ({
      ...cat,
      createdAt: this.toDate(cat.createdAt),
    }));
  }

  async createCategory(categoryData: Omit<Category, 'id' | 'createdAt'>): Promise<string> {
    // 验证分类数据
    const validation = ValidationService.validateCategory(categoryData);
    if (!validation.isValid) {
      throw new Error(`分类验证失败: ${validation.errors.join(', ')}`);
    }

    // 检查分类名称是否已存在
    const categories = this.store.get('categories');
    const nameExists = categories.some(cat => cat.name === categoryData.name);
    if (nameExists) {
      throw new Error(`分类名称 "${categoryData.name}" 已存在`);
    }

    const newCategory: Category = {
      ...categoryData,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
    };

    categories.push(newCategory);
    this.store.set('categories', categories);
    
    return newCategory.id;
  }

  async updateCategory(id: string, updates: Partial<Category>): Promise<void> {
    const categories = this.store.get('categories');
    const index = categories.findIndex(cat => cat.id === id);
    
    if (index === -1) {
      throw new Error(`Category with id ${id} not found`);
    }

    categories[index] = {
      ...categories[index],
      ...updates,
    };

    this.store.set('categories', categories);
  }

  async deleteCategory(id: string): Promise<void> {
    const categories = this.store.get('categories');
    const filteredCategories = categories.filter(cat => cat.id !== id);
    
    if (filteredCategories.length === categories.length) {
      throw new Error(`Category with id ${id} not found`);
    }

    this.store.set('categories', filteredCategories);
    
    // 同时更新所有使用该分类的项目
    const items = this.store.get('items');
    const updatedItems = items.map(item => 
      item.category === id 
        ? { ...item, category: 'academic' } // 默认移动到学术术语分类
        : item
    );
    this.store.set('items', updatedItems);
  }

  // 设置操作
  async getSettings(): Promise<AppSettings> {
    return this.store.get('settings');
  }

  async updateSettings(updates: Partial<AppSettings>): Promise<void> {
    // 验证设置数据
    const validation = ValidationService.validateSettings(updates);
    if (!validation.isValid) {
      throw new Error(`设置验证失败: ${validation.errors.join(', ')}`);
    }

    const currentSettings = this.store.get('settings');
    const newSettings = {
      ...currentSettings,
      ...updates,
    };
    this.store.set('settings', newSettings);
  }

  // 数据管理
  async exportData(): Promise<StoreSchema> {
    return {
      items: this.store.get('items'),
      categories: this.store.get('categories'),
      settings: this.store.get('settings'),
      version: this.store.get('version'),
    };
  }

  async importData(data: Partial<StoreSchema>): Promise<void> {
    if (data.items) {
      this.store.set('items', data.items);
    }
    if (data.categories) {
      this.store.set('categories', data.categories);
    }
    if (data.settings) {
      this.store.set('settings', data.settings);
    }
  }

  async clearAllData(): Promise<void> {
    this.store.clear();
    this.initialize();
  }

  // 获取统计信息
  async getStats(): Promise<{
    totalItems: number;
    categoryCounts: Record<string, number>;
    mostUsedItems: ClipboardItem[];
  }> {
    const items = await this.getItems();
    const categories = await this.getCategories();
    
    const categoryCounts: Record<string, number> = {};
    categories.forEach(cat => {
      categoryCounts[cat.id] = items.filter(item => item.category === cat.id).length;
    });

    const mostUsedItems = items
      .filter(item => item.useCount > 0)
      .sort((a, b) => b.useCount - a.useCount)
      .slice(0, 10);

    return {
      totalItems: items.length,
      categoryCounts,
      mostUsedItems,
    };
  }
}