# Hola Meta Startup

A starter template for building applications with [hola-server](https://github.com/hery-node/hola-server) and [hola-web](https://github.com/hery-node/hola-web). Clone this repo and start building immediately — no complex setup required.

## Features

- **User Authentication** — Login & registration with JWT session management
- **Role-Based Access Control** — Admin and user roles with route protection
- **Admin Console** — User management with full CRUD operations
- **User Console** — Home dashboard for regular users
- **Custom Type System** — Int-enum types for role, status, and auth provider with i18n labels
- **i18n Support** — English and Chinese translations

## Default Accounts

| Email | Password | Role |
|-------|----------|------|
| `admin@app.com` | `admin` | Admin |
| `demo@app.com` | `demo` | User |

## Prerequisites

- [Bun](https://bun.sh) 1.0+
- [MongoDB](https://www.mongodb.com/try/download/community) running on `localhost:27017`

## Quick Start

```bash
# Clone the project
git clone https://github.com/hery-node/hola-meta-startup.git
cd hola-meta-startup

# Install server dependencies
cd server
bun install

# Install web dependencies
cd ../web
bun install
```

### Start Development

**Terminal 1 — Server** (runs on port 8088):
```bash
cd server
bun run dev
```

**Terminal 2 — Web** (runs on port 8080):
```bash
cd web
bun run dev
```

Open http://localhost:8080 in your browser.

## Project Structure

```
hola-meta-startup/
├── server/                    # Backend API (Elysia + hola-server)
│   └── src/
│       ├── main.ts            # Server entry, seeds default users
│       ├── setting.ts         # Config (ports, DB, roles, auth)
│       ├── core/
│       │   └── type.ts        # Custom types (role, user_status, auth_provider)
│       └── router/
│           └── user.ts        # User CRUD + login/register/role endpoints
├── web/                       # Frontend (Vue 3 + Vuetify + hola-web)
│   └── src/
│       ├── main.ts            # App entry, routes, auth guard
│       ├── App.vue            # Root component with navbar
│       ├── core/
│       │   └── type.ts        # Client-side type definitions (mirrors server)
│       ├── locales/           # i18n translations (en, zh)
│       ├── components/
│       │   └── NavBar.vue     # Navigation bar with role-based menus
│       └── views/
│           ├── LoginView.vue       # Login page
│           ├── RegisterView.vue    # Registration page
│           ├── HomeView.vue        # User home dashboard
│           └── admin/
│               └── UserManageView.vue  # Admin user management (CRUD)
└── README.md
```

## How to Add a New Entity

### 1. Server — Create a Router

Create `server/src/router/product.ts`:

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

### 2. Web — Create a View

Create `web/src/views/ProductView.vue`:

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

### 3. Web — Add Route and Menu

Add route in `web/src/main.ts`:

```typescript
import ProductView from './views/ProductView.vue'

const routes = [
  // ... existing routes
  { path: '/product', name: 'product', component: ProductView },
]
```

Add menu in `web/src/main.ts`:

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

### 4. Web — Add i18n Labels

Add to `web/src/locales/en.json`:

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

## Configuration

### Server Settings (`server/src/setting.ts`)

| Setting | Default | Description |
|---------|---------|-------------|
| `server.service_port` | `8088` | API server port |
| `server.client_web_url` | `['http://localhost:8080']` | Allowed CORS origins |
| `mongo.url` | `mongodb://127.0.0.1/hola_startup` | MongoDB connection URL |
| `encrypt.key` | placeholder | Encryption key (**change in production**) |
| `server.session.secret` | placeholder | JWT secret (**change in production**) |
| `roles` | `admin, user` | Role definitions |

### Web Settings (`web/src/main.ts`)

| Setting | Default | Description |
|---------|---------|-------------|
| `baseURL` | `http://localhost:8088` | Server API base URL |
| `locale` | `en` | Default language (`en` or `zh`) |

## Tech Stack

| Layer | Technology |
|-------|------------|
| Server | [Elysia](https://elysiajs.com) + [hola-server](https://www.npmjs.com/package/hola-server) |
| Database | [MongoDB](https://www.mongodb.com) |
| Frontend | [Vue 3](https://vuejs.org) + [Vuetify 3](https://vuetifyjs.com) + [hola-web](https://www.npmjs.com/package/hola-web) |
| Runtime | [Bun](https://bun.sh) |

## License

ISC
