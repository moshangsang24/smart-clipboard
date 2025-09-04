import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { ClipboardItem, Category, AppSettings } from '@/shared/types';

interface AppState {
  // 数据
  items: ClipboardItem[];
  categories: Category[];
  settings: AppSettings | null;
  
  // UI状态
  selectedCategoryId: string | null;
  searchQuery: string;
  selectedItemId: string | null;
  sortBy: 'lastUsed' | 'useCount' | 'createdAt' | 'title';
  sortOrder: 'asc' | 'desc';
  theme: 'light' | 'dark' | 'system';
  viewMode: 'card' | 'grid' | 'list';
  
  // 加载状态
  isLoading: boolean;
  error: string | null;
}

const initialState: AppState = {
  items: [],
  categories: [],
  settings: null,
  selectedCategoryId: null,
  searchQuery: '',
  selectedItemId: null,
  sortBy: 'lastUsed',
  sortOrder: 'desc',
  theme: 'system',
  viewMode: 'card',
  isLoading: false,
  error: null,
};

// 异步thunk
export const fetchItems = createAsyncThunk(
  'app/fetchItems',
  async (categoryId?: string) => {
    console.log('fetchItems called with categoryId:', categoryId);
    try {
      const result = await window.electronAPI.getItems(categoryId);
      console.log('fetchItems result:', result);
      return result;
    } catch (error) {
      console.error('fetchItems error:', error);
      throw error;
    }
  }
);

export const fetchCategories = createAsyncThunk(
  'app/fetchCategories',
  async () => {
    console.log('fetchCategories called');
    try {
      const result = await window.electronAPI.getCategories();
      console.log('fetchCategories result:', result);
      return result;
    } catch (error) {
      console.error('fetchCategories error:', error);
      throw error;
    }
  }
);

export const fetchSettings = createAsyncThunk(
  'app/fetchSettings',
  async () => {
    return await window.electronAPI.getSettings();
  }
);

export const createItem = createAsyncThunk(
  'app/createItem',
  async (item: Omit<ClipboardItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    const id = await window.electronAPI.createItem(item);
    return { ...item, id, createdAt: new Date(), updatedAt: new Date() };
  }
);

export const updateItem = createAsyncThunk(
  'app/updateItem',
  async ({ id, updates }: { id: string; updates: Partial<ClipboardItem> }) => {
    await window.electronAPI.updateItem(id, updates);
    return { id, updates: { ...updates, updatedAt: new Date() } };
  }
);

export const deleteItem = createAsyncThunk(
  'app/deleteItem',
  async (id: string) => {
    await window.electronAPI.deleteItem(id);
    return id;
  }
);

export const copyToClipboard = createAsyncThunk(
  'app/copyToClipboard',
  async ({ itemId, content }: { itemId: string; content: string }) => {
    await window.electronAPI.copyToClipboard(content);
    await window.electronAPI.incrementUseCount(itemId);
    return itemId;
  }
);

export const createCategory = createAsyncThunk(
  'app/createCategory',
  async (category: Omit<Category, 'id' | 'createdAt'>) => {
    const id = await window.electronAPI.createCategory(category);
    return { ...category, id, createdAt: new Date() };
  }
);

export const updateCategory = createAsyncThunk(
  'app/updateCategory',
  async ({ id, updates }: { id: string; updates: Partial<Category> }) => {
    await window.electronAPI.updateCategory(id, updates);
    return { id, updates };
  }
);

export const deleteCategory = createAsyncThunk(
  'app/deleteCategory',
  async (id: string) => {
    await window.electronAPI.deleteCategory(id);
    return id;
  }
);

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setSelectedCategory: (state, action: PayloadAction<string | null>) => {
      state.selectedCategoryId = action.payload;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setSelectedItem: (state, action: PayloadAction<string | null>) => {
      state.selectedItemId = action.payload;
    },
    setSortBy: (state, action: PayloadAction<'lastUsed' | 'useCount' | 'createdAt' | 'title'>) => {
      state.sortBy = action.payload;
    },
    setSortOrder: (state, action: PayloadAction<'asc' | 'desc'>) => {
      state.sortOrder = action.payload;
    },
    setTheme: (state, action: PayloadAction<'light' | 'dark' | 'system'>) => {
      state.theme = action.payload;
    },
    setViewMode: (state, action: PayloadAction<'card' | 'grid' | 'list'>) => {
      state.viewMode = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    updateSettings: (state, action: PayloadAction<Partial<AppSettings>>) => {
      if (state.settings) {
        state.settings = { ...state.settings, ...action.payload };
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchItems
      .addCase(fetchItems.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchItems.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchItems.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch items';
      })
      
      // fetchCategories
      .addCase(fetchCategories.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.isLoading = false;
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch categories';
      })
      
      // fetchSettings
      .addCase(fetchSettings.fulfilled, (state, action) => {
        state.settings = action.payload;
      })
      
      // createItem
      .addCase(createItem.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createItem.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items.unshift(action.payload as ClipboardItem);
      })
      .addCase(createItem.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to create item';
      })
      
      // updateItem
      .addCase(updateItem.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = { ...state.items[index], ...action.payload.updates };
        }
      })
      
      // deleteItem
      .addCase(deleteItem.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item.id !== action.payload);
        if (state.selectedItemId === action.payload) {
          state.selectedItemId = null;
        }
      })
      
      // copyToClipboard
      .addCase(copyToClipboard.fulfilled, (state, action) => {
        const item = state.items.find(item => item.id === action.payload);
        if (item) {
          item.useCount += 1;
          item.lastUsed = new Date();
        }
      })
      
      // createCategory
      .addCase(createCategory.fulfilled, (state, action) => {
        state.categories.push(action.payload as Category);
      })
      
      // updateCategory
      .addCase(updateCategory.fulfilled, (state, action) => {
        const index = state.categories.findIndex(cat => cat.id === action.payload.id);
        if (index !== -1) {
          state.categories[index] = { ...state.categories[index], ...action.payload.updates };
        }
      })
      
      // deleteCategory
      .addCase(deleteCategory.fulfilled, (state, action) => {
        state.categories = state.categories.filter(cat => cat.id !== action.payload);
        // 如果删除的是当前选中的分类，清除选择
        if (state.selectedCategoryId === action.payload) {
          state.selectedCategoryId = null;
        }
        // 将属于该分类的内容项移动到默认分类
        state.items.forEach(item => {
          if (item.category === action.payload) {
            item.category = 'default';
          }
        });
      });
  },
});

export const { setSelectedCategory, setSearchQuery, setSelectedItem, setSortBy, setSortOrder, setTheme, setViewMode, clearError, updateSettings } = appSlice.actions;

export default appSlice.reducer;