# Hola Meta Startup

基于 [hola-server](https://github.com/hery-node/hola-server) 和 [hola-web](https://github.com/hery-node/hola-web) 的应用启动模板。克隆此仓库即可立即开始开发，无需复杂配置。

## 功能

- **用户认证** — 登录和注册，JWT 会话管理
- **角色权限控制** — 管理员和用户角色，路由权限保护
- **管理后台** — 用户管理，完整的增删改查操作
- **用户主页** — 普通用户仪表盘
- **自定义类型系统** — 角色、状态、认证方式的枚举类型，支持国际化标签
- **国际化支持** — 中英文翻译

## 默认账户

| 邮箱 | 密码 | 角色 |
|------|------|------|
| `admin@app.com` | `admin` | 管理员 |
| `demo@app.com` | `demo` | 用户 |

## 环境要求

- [Bun](https://bun.sh) 1.0+
- [MongoDB](https://www.mongodb.com/try/download/community) 运行在 `localhost:27017`

## 快速开始

```bash
# 克隆项目
git clone https://github.com/hery-node/hola-meta-startup.git
cd hola-meta-startup

# 安装服务端依赖
cd server
bun install

# 安装前端依赖
cd ../web
bun install
```

### 启动开发服务

**终端 1 — 服务端**（端口 8088）：
```bash
cd server
bun run dev
```

**终端 2 — 前端**（端口 8080）：
```bash
cd web
bun run dev
```

浏览器打开 http://localhost:8080。

## 项目结构

```
hola-meta-startup/
├── server/                    # 后端 API（Elysia + hola-server）
│   └── src/
│       ├── main.ts            # 服务入口，创建默认用户
│       ├── setting.ts         # 配置（端口、数据库、角色、认证）
│       ├── core/
│       │   └── type.ts        # 自定义类型（角色、用户状态、认证方式）
│       └── router/
│           └── user.ts        # 用户增删改查 + 登录/注册/角色接口
├── web/                       # 前端（Vue 3 + Vuetify + hola-web）
│   └── src/
│       ├── main.ts            # 应用入口，路由，认证守卫
│       ├── App.vue            # 根组件，导航栏
│       ├── core/
│       │   └── type.ts        # 客户端类型定义（与服务端对应）
│       ├── locales/           # 国际化翻译（中、英）
│       ├── components/
│       │   └── NavBar.vue     # 导航栏，按角色显示菜单
│       └── views/
│           ├── LoginView.vue       # 登录页
│           ├── RegisterView.vue    # 注册页
│           ├── HomeView.vue        # 用户主页
│           └── admin/
│               └── UserManageView.vue  # 管理员用户管理（增删改查）
└── README.md
```

## 如何添加新实体

### 1. 服务端 — 创建路由

创建 `server/src/router/product.ts`：

```typescript
import { init_router } from 'hola-server';
import type { Elysia } from 'elysia';

const router: Elysia = init_router({
  collection: 'product',
  creatable: true,
  cloneable: true,
  readable: true,
  updatable: true,
  deleteable: true,
  primary_keys: ['name'],
  ref_label: 'name',
  fields: [
    { name: 'name', required: true },
    { name: 'price', type: 'float' },
    { name: 'description', type: 'text' },
  ],
});

export default router;
```

### 2. 前端 — 创建视图

创建 `web/src/views/ProductView.vue`：

```vue
<script setup lang="ts">
const entity = "product";
const itemLabelKey = "name";
const sortKey = ["name"];
const sortDesc = [false];
</script>

<template>
  <h-crud :entity="entity" :item-label-key="itemLabelKey"
    :sort-key="sortKey" :sort-desc="sortDesc" />
</template>
```

### 3. 前端 — 添加路由和菜单

在 `web/src/main.ts` 中添加路由：

```typescript
import ProductView from './views/ProductView.vue'

const routes = [
  // ... 现有路由
  { path: '/product', name: 'product', component: ProductView },
]
```

在 `web/src/main.ts` 中添加菜单：

```typescript
export const getUserMenus = (t: (key: string) => string) => [
  {
    title: t('app.menu.main'),
    menus: [
      { icon: 'mdi-home', title: t('app.menu.home'), route: '/' },
      { icon: 'mdi-package-variant', title: t('app.menu.products'), route: '/product' },
    ],
  },
]
```

### 4. 前端 — 添加国际化标签

在 `web/src/locales/en.json` 中添加：

```json
{
  "product": {
    "_label": "Product",
    "name": "Name",
    "name_hint": "Enter product name",
    "price": "Price",
    "price_hint": "",
    "description": "Description",
    "description_hint": ""
  }
}
```

## 配置说明

### 服务端配置（`server/src/setting.ts`）

| 配置项 | 默认值 | 说明 |
|--------|--------|------|
| `server.service_port` | `8088` | API 服务端口 |
| `server.client_web_url` | `['http://localhost:8080']` | 允许的跨域来源 |
| `mongo.url` | `mongodb://127.0.0.1/hola_startup` | MongoDB 连接地址 |
| `encrypt.key` | 占位符 | 加密密钥（**生产环境请修改**） |
| `server.session.secret` | 占位符 | JWT 密钥（**生产环境请修改**） |
| `roles` | `admin, user` | 角色定义 |

### 前端配置（`web/src/main.ts`）

| 配置项 | 默认值 | 说明 |
|--------|--------|------|
| `baseURL` | `http://localhost:8088` | 服务端 API 地址 |
| `locale` | `en` | 默认语言（`en` 或 `zh`） |

## 技术栈

| 层级 | 技术 |
|------|------|
| 服务端 | [Elysia](https://elysiajs.com) + [hola-server](https://www.npmjs.com/package/hola-server) |
| 数据库 | [MongoDB](https://www.mongodb.com) |
| 前端 | [Vue 3](https://vuejs.org) + [Vuetify 3](https://vuetifyjs.com) + [hola-web](https://www.npmjs.com/package/hola-web) |
| 运行时 | [Bun](https://bun.sh) |

## 许可证

ISC
