# Hola Meta Startup

A starter template for building applications with [hola-server](https://github.com/hery-node/hola-server) and [hola-web](https://github.com/hery-node/hola-web). Clone this repo and start building immediately — no complex setup required.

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
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── main.ts            # Server entry point
│       ├── setting.ts         # Configuration (ports, DB, auth)
│       └── router/
│           └── user.ts        # Sample user CRUD router
├── web/                       # Frontend (Vue 3 + Vuetify + hola-web)
│   ├── package.json
│   ├── vite.config.ts
│   ├── index.html
│   └── src/
│       ├── main.ts            # App entry point
│       ├── App.vue            # Root component with navbar
│       ├── locales/           # i18n translations (en, zh)
│       └── views/
│           └── UserView.vue   # Sample CRUD view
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

Then register it in `server/src/main.ts`:

```typescript
import productRouter from './router/product.js';
// ...
const app = new Elysia()
  // ... existing plugins
  .use(userRouter)
  .use(productRouter)  // Add new router
  // ...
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

Then add the route in `web/src/main.ts`:

```typescript
import ProductView from './views/ProductView.vue'

const routes = [
  { path: '/', name: 'user', component: UserView },
  { path: '/product', name: 'product', component: ProductView },
]
```

### 3. Web — Add i18n Labels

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

### 4. Web — Add Menu Item

In `web/src/App.vue`, add to the menus array:

```typescript
const menus = computed(() => [
  {
    title: t("app.menu.management"),
    menus: [
      { icon: "mdi-account", title: t("app.menu.users"), route: "/" },
      { icon: "mdi-package-variant", title: t("app.menu.products"), route: "/product" },
    ],
  },
]);
```

## Configuration

### Server Settings (`server/src/setting.ts`)

| Setting | Default | Description |
|---------|---------|-------------|
| `server.service_port` | `8088` | API server port |
| `server.client_web_url` | `['http://localhost:8080']` | Allowed CORS origins |
| `mongo.url` | `mongodb://127.0.0.1/hola` | MongoDB connection URL |
| `encrypt.key` | placeholder | Encryption key (**change in production**) |
| `server.session.secret` | placeholder | JWT secret (**change in production**) |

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
