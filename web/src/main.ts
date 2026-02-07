/**
 * Application Entry Point
 *
 * Initializes the Vue 3 application with hola-web components.
 */

import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { createPinia } from 'pinia'
import App from './App.vue'
import UserView from './views/UserView.vue'
import { initApp, initAxios, loadLocaleMessagesEager, deepMerge, installComponents } from 'hola-web'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import 'hola-web/style.css'

// Import hola-web locale messages
import holaEnMessages from 'hola-web/locales/en.json'
import holaZhMessages from 'hola-web/locales/zh.json'

// Load app locale files eagerly
const localeModules = import.meta.glob('./locales/*.json', { eager: true }) as Record<
    string,
    { default: Record<string, unknown> }
>
const appMessages = loadLocaleMessagesEager(localeModules)

// Merge hola-web messages with app messages (deep merge so nested keys like type.* are preserved)
const messages = {
    en: deepMerge(holaEnMessages as Record<string, unknown>, (appMessages.en || {}) as Record<string, unknown>),
    zh: deepMerge(holaZhMessages as Record<string, unknown>, (appMessages.zh || {}) as Record<string, unknown>),
}

// Configure Axios with backend API base URL
initAxios({ baseURL: 'http://localhost:8088' })

// Define routes
const routes = [
    { path: '/', name: 'user', component: UserView },
]

// Create Vue app
const app = createApp(App)

// Setup Router
const router = createRouter({
    history: createWebHistory(),
    routes,
})
app.use(router)

// Setup Pinia store
const pinia = createPinia()
app.use(pinia)

// Initialize hola-web with all plugins
initApp(app, {
    localeMessages: messages,
    locale: 'en',
})

// Install hola-web components (h-crud, h-navbar, etc.)
installComponents(app)

// Mount application
app.mount('#app')
