# Smart Clipboard

<div align="center">

![Smart Clipboard](https://img.shields.io/badge/Smart-Clipboard-blue?style=for-the-badge)
![Version](https://img.shields.io/badge/version-1.0.0-green?style=for-the-badge)
![Platform](https://img.shields.io/badge/platform-macOS%20|%20Windows%20|%20Linux-lightgrey?style=for-the-badge)

**智能剪切板管理工具，专为学术写作和专业工作设计**

[📥 下载](https://github.com/moshangsang24/smart-clipboard/releases) • [📖 用户指南](./USER_GUIDE.md) • [🐛 问题反馈](https://github.com/moshangsang24/smart-clipboard/issues)

</div>

---

## ✨ 功能特点

### 📝 智能内容管理
- **预设内容库** - 管理常用的专业术语、短语和模板文本
- **分类系统** - 用颜色标签组织不同类型的内容
- **快速搜索** - 实时搜索和筛选功能
- **多种排序** - 按使用频率、时间、字母等排序

### 🚀 快速访问
- **一键复制** - 双击内容项即可复制到系统剪切板
- **全局快捷键** - 默认 `Alt+Space` 显示/隐藏主窗口
- **内容快捷键** - 为每个内容项设置独立的快捷键
- **系统托盘** - 快速访问最近使用的内容

### 🎨 用户界面
- **多种视图** - 卡片、网格、列表三种布局模式
- **主题切换** - 支持浅色、深色、跟随系统主题
- **响应式设计** - 适配不同窗口大小
- **置顶显示** - 窗口保持在最前端，不被其他应用遮挡

### ⚙️ 高级功能
- **窗口管理** - 自动隐藏、位置记忆、最小化到托盘
- **数据备份** - 导出/导入数据，支持跨设备同步
- **开机启动** - 系统启动时自动运行
- **使用统计** - 记录内容使用次数和时间

---

## 🖼️ 截图预览

<div align="center">

### 主界面
![主界面](https://via.placeholder.com/600x400/f8f9fa/6c757d?text=Main+Interface)

### 设置界面
![设置界面](https://via.placeholder.com/600x400/f8f9fa/6c757d?text=Settings+Modal)

</div>

---

## 📦 安装使用

### 系统要求
- **macOS**: 10.14 或更高版本
- **Windows**: Windows 10 或更高版本  
- **Linux**: Ubuntu 18.04 或等效版本
- **内存**: 256MB RAM (推荐 512MB)
- **存储**: 100MB 可用空间

### 下载安装

#### macOS
```bash
# 下载对应版本的 DMG 文件
# Intel 芯片: Smart Clipboard-1.0.0.dmg
# Apple Silicon: Smart Clipboard-1.0.0-arm64.dmg

# 双击 DMG 文件，拖拽到 Applications 文件夹
```

#### Windows
```bash
# 下载 Smart Clipboard Setup 1.0.0.exe
# 双击运行安装程序
```

#### Linux
```bash
# 下载 Smart Clipboard-1.0.0.AppImage
chmod +x Smart\ Clipboard-1.0.0.AppImage
./Smart\ Clipboard-1.0.0.AppImage
```

### 快速开始

1. **启动应用** - 首次运行会显示默认分类
2. **添加内容** - 点击右下角 ➕ 按钮添加常用内容
3. **设置分类** - 为内容选择合适的分类和颜色
4. **复制使用** - 双击内容项或使用快捷键复制
5. **个性化设置** - 点击设置按钮调整主题和行为

---

## ⌨️ 快捷键

### 全局快捷键
- `Alt+Space` - 显示/隐藏主窗口 (可自定义)

### 窗口内快捷键  
- `↑/↓` - 导航选择内容项
- `Enter` - 复制选中的内容项
- `Esc` - 关闭模态窗口

### 自定义快捷键
为任何内容项设置快捷键，支持：
- `Ctrl+数字/字母` (Windows/Linux)
- `Cmd+数字/字母` (macOS)  
- `Alt+数字/字母`
- `Shift+数字/字母`

---

## 🛠️ 开发构建

### 环境要求
- Node.js 18+
- npm 或 yarn

### 本地开发
```bash
# 克隆项目
git clone https://github.com/moshangsang24/smart-clipboard.git
cd smart-clipboard

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 打包分发版本
npm run dist:mac    # macOS
npm run dist:win    # Windows  
npm run dist:linux  # Linux
```

### 技术栈
- **框架**: Electron + React + TypeScript
- **状态管理**: Redux Toolkit
- **样式**: CSS Modules + CSS Variables
- **构建**: Webpack + Electron Builder
- **数据存储**: electron-store

---

## 🤝 贡献指南

欢迎提交问题报告和功能请求！

### 如何贡献
1. Fork 项目仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

### 问题反馈
- [🐛 Bug 报告](https://github.com/moshangsang24/smart-clipboard/issues/new?template=bug_report.md)
- [💡 功能建议](https://github.com/moshangsang24/smart-clipboard/issues/new?template=feature_request.md)

---

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

---

## 🙏 致谢

感谢所有为这个项目做出贡献的开发者和用户！

特别感谢：
- [Electron](https://electronjs.org/) - 跨平台桌面应用框架
- [React](https://reactjs.org/) - 用户界面库
- [Redux Toolkit](https://redux-toolkit.js.org/) - 状态管理工具

---

<div align="center">

**如果这个项目对你有帮助，请给个 ⭐ Star 支持一下！**

[⬆ 返回顶部](#smart-clipboard)

</div>