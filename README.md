# 如果生在古代你是哪位名人 · Vue 3 + TypeScript——重构成

原站点是单文件 `index.html` 的纯前端小工具，这里重构成 **Vue 3 + TypeScript + Vite + Vue Router** 工程，整站挂在 `/ancient-soul-test` 路由下，内容、文案、匹配算法与视觉全部保持一致。

## 路由结构

| 路由 | 页面 |
| --- | --- |
| `/ancient-soul-test` | 门禁解锁后的首页 |
| `/ancient-soul-test/preference` | 选择参照偏好（女性 / 男性 / 不限） |
| `/ancient-soul-test/quiz` | 24 道情境题 |
| `/ancient-soul-test/result` | 人物档案结果页 |

独立运行时 `/` 会重定向到 `/ancient-soul-test`；若要并入已有站点，删掉 `src/router/index.ts` 里那条根路径重定向，再把 `SoulTestLayout` 挂到自己的路由表即可。

## 本地运行

```bash
npm install
npm run dev      # http://localhost:5178/ancient-soul-test
npm run build    # 类型检查 + 生产构建，产物在 dist/
npm run preview
```

访问码仍是 `8888`，也支持 `?code=8888` 自动解锁。

## 路由加载进度条

点击地址切换页面时，顶部会显示一条细进度条：由 `src/router/index.ts` 的全局守卫驱动——
`beforeEach` 启动、`afterEach` 完成、`onError` 兜底，状态存在 `useRouteProgress` 单例中，
组件 `RouteProgress.vue` 挂在 `App.vue` 顶层。因为逻辑在守卫层而非各页面内，
**现有三个测试页与以后新增的任何路由都会自动生效，无需逐页配置**。
同页仅 query/hash 变化不会触发；进度条有最短展示时间，避免本地秒加载时闪烁。

## 目录说明

```
src/
├── components/
│   ├── AccessGate.vue      # 全屏门禁遮罩（访问码 8888）
│   ├── RadarChart.vue      # 八维能力雷达图（内联 SVG）
│   ├── ToastHost.vue       # 轻提示
│   └── RouteProgress.vue   # 全局路由加载进度条（顶部细条）
├── composables/
│   ├── useSoulTest.ts      # 解锁状态、偏好、作答记录（sessionStorage 持久化）
│   ├── useRouteProgress.ts # 进度条状态单例（start/done，含渐近动画与最短展示）
│   └── useToast.ts
├── data/
│   ├── personas.ts         # 48 位人物档案（性情标签、八维数值、自画像、台词）
│   ├── questions.ts        # 24 道题 × 4 个选项及其人物加权
│   └── constants.ts        # 维度、章节图标、中文题号、访问码
├── router/index.ts
├── styles/main.css         # 原站点紫调纸感样式
├── types/index.ts
├── utils/
│   ├── avatar.ts           # 头像地址（public/avatars/<key>.svg）
│   ├── match.ts            # 计分、候选池过滤、契合度与八维修正
│   └── exportImage.ts      # 1000px 宽结果长图绘制 + 下载/分享
└── views/
    ├── SoulTestLayout.vue  # 门禁 + 外壳
    ├── IntroView.vue
    ├── PreferenceView.vue
    ├── QuizView.vue        # 自动跳题、上一题、A–D 快捷键
    └── ResultView.vue      # 六段式报告 + PNG 导出
```

## 与原始站点的对应关系

- **匹配算法**：`src/utils/match.ts` 完整移植原 `tally()` / `finish()`：每个选项给主人物记 3 分、两个次人物各记 1 分，按偏好过滤候选池后取前三名；契合度 = 76 + 领先优势占比，限制在 76%–97%；八维数值在原人物基础上叠加第二、第三名人物 14% / 7% 的修正。
- **结果文案**：人物自画像组合句、现实场景、风险提醒、三种底色、三句台词，全部由数据驱动，不再拼 DOM 字符串。
- **PNG 长图**：`drawResultCanvas()` 完整还原原 canvas 版式（1000px 宽、圆角卡片、圆形头像、雷达图），同源头像不会污染画布；桌面直接下载，手机/微信内额外弹出可长按保存的预览。
- **头像资源**：48 个 SVG 原样放在 `public/avatars/`，通过 `import.meta.env.BASE_URL` 拼路径，改 `vite.config.ts` 的 `base` 即可整站迁移到子目录。

## 部署到子路径

如果要把构建产物直接放到 `https://example.com/ancient-soul-test/`：

1. `vite.config.ts`：`base: '/ancient-soul-test/'`
2. `src/router/index.ts`：路由改为一层 `path: '/ancient-soul-test'` 的静态基路径，或改用 `createWebHistory('/ancient-soul-test/')` 并把页面路径改为 `''`、`'preference'` 等。

（若只是并入已有站点做一条路由，保持当前 `base: '/'` 即可。）

## 说明

测试仅用于趣味性自我探索，不构成心理测评或历史评价；无后端、无数据收集，作答记录只存在当前会话的 `sessionStorage`。
# my-red-project
