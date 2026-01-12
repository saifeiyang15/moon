# 情绪涂鸦墙 - Emotion Doodle Wall

一个基于React Native的情绪表达应用，让用户通过涂鸦和颜色来记录和分享自己的情绪。

## 📱 功能特性

### 1. 首页 - 情绪墙
- 瀑布流展示所有用户的涂鸦作品
- 显示今日整体情绪统计
- 支持点赞和收藏功能
- 下拉刷新和上拉加载更多
- 显示每个涂鸦使用的颜色标签

### 2. 创作页 - 开始绘画
- 全屏画布，自由绘制
- 12种预设颜色可选
- 可调节笔刷大小（3/5/8/12）
- 支持匿名发布选项
- 撤销和清空功能
- 自动记录使用的颜色
- 一键提交到后端

### 3. 我的作品
- 查看自己发布的所有涂鸦
- 显示每个作品的点赞数和收藏数
- 支持删除自己的作品
- 显示匿名发布标识
- 统计总作品数、获赞数、被收藏数

### 4. 心情报告
- 今日颜色使用统计
- 可视化颜色分布图表
- 显示最受欢迎的颜色
- 每种颜色的情绪解读
- 温馨的情绪文案
- 下拉刷新更新数据

## 🛠 技术栈

- **框架**: React Native 0.83.1
- **导航**: React Navigation 7.x
- **网络请求**: Axios
- **UI组件**: React Native核心组件
- **状态管理**: React Hooks
- **类型检查**: TypeScript

## 📦 项目结构

```
MyApp/
├── src/
│   ├── components/          # 可复用组件
│   ├── screens/            # 页面组件
│   │   ├── HomeScreen.tsx      # 首页-情绪墙
│   │   ├── CreateScreen.tsx    # 创作页
│   │   ├── MyWorksScreen.tsx   # 我的作品
│   │   └── ReportScreen.tsx    # 心情报告
│   ├── services/           # API服务
│   │   └── api.ts             # 后端接口封装
│   ├── types/              # TypeScript类型定义
│   │   └── index.ts
│   └── utils/              # 工具函数
├── App.tsx                 # 应用入口
├── package.json
└── README.md
```

## 🚀 快速开始

### 环境要求

- Node.js >= 20.0.0
- npm 或 yarn
- React Native开发环境

### 安装依赖

```bash
npm install
```

### 配置后端地址

在 `src/services/api.ts` 中修改后端API地址：

```typescript
const BASE_URL = 'http://localhost:8080'; // 修改为你的后端地址
```

### 运行项目

#### Web端
```bash
npm start
# 或
npm run web
```

#### iOS端
```bash
npm run ios
```

#### Android端
```bash
npm run android
```

## 🔌 API接口

### 涂鸦管理

- `POST /api/doodle/create` - 创建涂鸦
- `GET /api/doodle/list` - 获取涂鸦列表
- `GET /api/doodle/my` - 获取我的涂鸦
- `DELETE /api/doodle/{id}` - 删除涂鸦
- `POST /api/doodle/like/{id}` - 点赞涂鸦
- `DELETE /api/doodle/like/{id}` - 取消点赞
- `POST /api/doodle/collect/{id}` - 收藏涂鸦
- `DELETE /api/doodle/collect/{id}` - 取消收藏

### 统计接口

- `GET /api/statistics/today` - 获取今日情绪统计
- `GET /api/statistics/report` - 获取心情报告

详细的API文档请参考后端项目的接口文档。

## 🎨 颜色情绪对照表

| 颜色 | 情绪含义 |
|------|---------|
| 红色 | 热情、活力 |
| 粉红 | 温暖、浪漫 |
| 橙色 | 快乐、阳光 |
| 黄色 | 明亮、希望 |
| 绿色 | 平静、自然 |
| 青色 | 清新、自由 |
| 蓝色 | 沉稳、理性 |
| 紫色 | 神秘、优雅 |
| 粉色 | 温柔、甜美 |
| 黑色 | 深沉、严肃 |
| 白色 | 纯净、简约 |
| 灰色 | 中性、平和 |

## 📝 使用说明

### 创作涂鸦

1. 点击底部导航栏的"创作"标签
2. 选择喜欢的颜色
3. 在画布上自由绘制
4. 可以调整笔刷大小
5. 选择是否匿名发布
6. 点击"提交"按钮上传作品

### 浏览涂鸦

1. 在首页可以看到所有用户的涂鸦
2. 下拉刷新获取最新内容
3. 上拉加载更多作品
4. 点击❤️图标点赞
5. 点击⭐图标收藏

### 查看报告

1. 点击"报告"标签
2. 查看今日颜色使用统计
3. 了解最受欢迎的颜色
4. 阅读情绪分析文案

## 🔧 开发说明

### 添加新功能

1. 在 `src/screens/` 创建新的页面组件
2. 在 `App.tsx` 中添加导航配置
3. 在 `src/services/api.ts` 中添加API接口
4. 在 `src/types/index.ts` 中定义类型

### 代码规范

- 使用TypeScript进行类型检查
- 遵循ESLint规则
- 组件使用函数式组件和Hooks
- 使用有意义的变量和函数名
- 添加必要的注释

## 🐛 已知问题

1. **绘画功能**: 当前使用简化的绘画实现，实际应用中需要集成专业的绘图库（如react-native-canvas或react-native-skia）
2. **图片上传**: 当前使用模拟数据，需要实现真实的图片截图和上传功能
3. **用户系统**: 当前使用硬编码的用户ID，需要实现完整的用户登录系统

## 🔮 未来计划

- [ ] 实现完整的绘画功能
- [ ] 添加更多画笔样式
- [ ] 支持图片导入和编辑
- [ ] 添加社交功能（评论、分享）
- [ ] 实现用户个人主页
- [ ] 添加情绪日记功能
- [ ] 支持多语言
- [ ] 优化性能和用户体验

## 📄 许可证

MIT License

## 👥 贡献

欢迎提交Issue和Pull Request！

## 📧 联系方式

如有问题或建议，请通过以下方式联系：

- 提交GitHub Issue
- 发送邮件至项目维护者

---

**享受用颜色表达情绪的乐趣！** 🎨✨
