# 旅游指南 · 前端（travel-guide-frontend）

旅游指南共享平台的 Web 前端：用户浏览景点 / 行程 / 攻略 / 资讯，并含管理后台与数据大屏。开发时通过 Vite 代理对接本地后端。

---

## 技术栈

| 项 | 选型 |
|----|------|
| 框架 | Vue 3 + `<script setup>` 风格页面 |
| 构建 | Vite 5 |
| UI | Element Plus 2 |
| 状态 | Pinia 2 |
| 路由 | Vue Router 4（History 模式） |
| HTTP | Axios（`src/api/index.js` 统一封装） |
| 图表 | ECharts 6（大屏等） |
| 桌面壳（可选） | Electron |

本地默认端口：**5173**。开发代理：`/api` → `http://localhost:3000`。

---

## 快速启动

**请先启动后端** `travel-guide-server`（默认 `http://localhost:3000`），再起本项目：

```bash
cd travel-guide-frontend
npm i
npm run dev          # http://localhost:5173
```

仓库根目录也可：

```bash
# 在 travel-guide/ 下
npm run dev            # concurrently 同时起 server + frontend
npm run dev:frontend   # 只起前端
```

其它脚本：

```bash
npm run build          # 产出 dist/
npm run preview        # 预览构建产物
npm run electron:dev   # Vite + Electron 桌面调试
npm run electron:build # 打包桌面安装包
```

---

## 环境变量

| 文件 | 用途 |
|------|------|
| `.env` | 本地开发（勿提交；含高德 Key 等） |
| `.env.example` | 环境变量模板 |
| `.env.production` | 生产：`VITE_API_URL=/api` |

高德内嵌地图（景点详情）：

```env
VITE_AMAP_KEY=你的Key
VITE_AMAP_SECURITY_CODE=你的安全密钥
```

控制台创建 Key 时选 **Web端(JS API)**。改 `.env` 后需重启 `npm run dev`。

Axios 基址逻辑（`src/api/index.js`）：

```text
import.meta.env.VITE_API_URL || 'http://localhost:3000/api'
```

开发环境建议走相对路径 `/api`（由 `vite.config.js` 代理），生产按部署网关配置 `VITE_API_URL`。

---

## 目录结构

```
travel-guide-frontend/
├── index.html
├── vite.config.js         # 端口 5173、/api 代理到后端 3000
├── package.json
├── netlify.toml           # Netlify 部署配置
├── public/                # 静态资源
├── electron/              # Electron 主进程（可选桌面端）
├── src/
│   ├── main.js            # 应用入口：Vue + Pinia + Router + Element Plus
│   ├── App.vue
│   ├── style.css / styles/
│   ├── api/               # 按业务拆分的接口模块
│   │   ├── index.js       # Axios 实例、Token 拦截器
│   │   ├── auth.js / user.js / destinations.js / ...
│   │   └── admin*.js      # 管理端接口
│   ├── router/index.js    # 路由表 + 管理端鉴权守卫
│   ├── stores/auth.js     # 登录态（用户 / 管理员）
│   ├── composables/       # 组合式逻辑（侧栏、共享景点等）
│   ├── components/        # 公共组件（导航、景点详情、对比、搜索等）
│   └── views/             # 页面
│       ├── Home.vue / Destinations.vue / Profile.vue
│       ├── Itinerary*.vue / Guide*.vue / News*.vue
│       ├── BigScreen.vue  # 数据大屏
│       └── admin/         # 管理后台布局与各管理页
└── server/                # 历史/附带服务目录（日常开发以 travel-guide-server 为准）
```

---

## 页面与路由（概要）

| 路径 | 说明 |
|------|------|
| `/` | 首页 |
| `/destinations` | 景点列表 / 浏览 |
| `/itinerary`、`/itinerary-detail` | 行程列表 / 详情 |
| `/guide`、`/guide-detail`、攻略编辑 | 攻略 |
| `/news`、`/news-detail` | 资讯 |
| `/profile` | 个人中心 |
| `/bigscreen` | 数据大屏 |
| `/admin/login` | 管理员登录 |
| `/admin/*` | 管理后台（Dashboard、景点、行程、攻略、资讯、用户、标签、评论等） |

管理路由带 `meta.requiresAdminAuth`，守卫在 `src/router/index.js`。

---

## 请求与鉴权

- 统一从 `src/api/index.js` 导出 `api`；业务模块（如 `destinations.js`）在其上封装方法。
- 请求拦截：从 `localStorage` 读 `token`，写入 `Authorization: Bearer ...`。
- 响应拦截：直接返回 `response.data`；`401` 时清 `token` / `admin` / `user` 并跳转首页。

本地联调链路：

```text
浏览器 → http://localhost:5173/api/...
       → Vite proxy → http://localhost:3000/api/...
```

部分图片/上传地址在页面里会拼 `http://localhost:3000`（相对路径上传资源），改端口时需一并留意。

---

## 与后端关系

| 项目 | 角色 | 默认地址 |
|------|------|----------|
| `travel-guide-server` | Express API + Sequelize + PostgreSQL | `http://localhost:3000` |
| 本仓库 | Vue SPA | `http://localhost:5173` |

后端 CORS 已放行本机 5173。接口前缀与模块划分见后端 `routes/index.js` 及本目录 `src/api/`。

---

## 部署（简要）

- **Netlify**：见 `netlify.toml`；生产 `VITE_API_URL=/api`，需在托管侧把 `/api` 反代到后端。
- **Electron**：`electron/` + `electron:build`，产物目录 `release/`。

---

## 新人上手建议

1. 先读并启动 `../travel-guide-server`，确认 `GET http://localhost:3000/health` 返回 ok。
2. 再 `npm run dev` 打开前端，从首页与 `/admin/login` 分别验证用户端 / 管理端。
3. 改接口：先对后端路由，再改 `src/api/` 对应文件；列表页在 `src/views/`，复用组件在 `src/components/`。
4. 鉴权与登录态以 `stores/auth.js` + `localStorage` 为准。
