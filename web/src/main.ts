/**
 * Application Entry Point
 *
 * Initializes Vue 3 app with auth, routing, and hola-web components.
 */

import { createApp } from 'vue'
import { createRouter, createWebHistory, type RouteLocationNormalized } from 'vue-router'
import { createPinia } from 'pinia'
import App from './App.vue'
import { initApp, initAxios, loadLocaleMessagesEager, deepMerge, installComponents, axiosGet, isSuccessResponse } from 'hola-web'
import { register_types } from './core/type'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import 'hola-web/style.css'

// Views
import LoginView from './views/LoginView.vue'
import RegisterView from './views/RegisterView.vue'
import HomeView from './views/HomeView.vue'
import UserManageView from './views/admin/UserManageView.vue'

// Import hola-web locale messages
import holaEnMessages from 'hola-web/locales/en.json'
import holaZhMessages from 'hola-web/locales/zh.json'

// Load app locale files eagerly
const localeModules = import.meta.glob('./locales/*.json', { eager: true }) as Record<
    string,
    { default: Record<string, unknown> }
>
const appMessages = loadLocaleMessagesEager(localeModules)

// Merge hola-web messages with app messages
const messages = {
    en: deepMerge(holaEnMessages as Record<string, unknown>, (appMessages.en || {}) as Record<string, unknown>),
    zh: deepMerge(holaZhMessages as Record<string, unknown>, (appMessages.zh || {}) as Record<string, unknown>),
}

// Register custom types before app initialization
register_types()

// Configure Axios
const axiosInstance = initAxios({ baseURL: 'http://localhost:8088' })

// Auth state
let userRole: string | null = null
let authChecked = false

// Router reference
let router: ReturnType<typeof createRouter>

// Define routes
const routes = [
    // Public routes
    { path: '/login', name: 'login', component: LoginView, meta: { login: true, public: true } },
    { path: '/register', name: 'register', component: RegisterView, meta: { public: true } },

    // User routes
    { path: '/', name: 'home', component: HomeView },

    // Admin routes
    { path: '/admin/users', name: 'admin-users', component: UserManageView, meta: { requiresAdmin: true } },
]

// User menus
export const getUserMenus = (t: (key: string) => string) => [
    {
        title: t('app.menu.main'),
        menus: [{ icon: 'mdi-home', title: t('app.menu.home'), route: '/' }],
    },
]

// Admin menus
export const getAdminMenus = (t: (key: string) => string) => [
    {
        title: t('app.menu.admin'),
        menus: [{ icon: 'mdi-account-group', title: t('app.menu.users'), route: '/admin/users' }],
    },
]

// Auth helpers
export const setAuthState = (role: string | null) => {
    userRole = role
    authChecked = true
}

export const resetAuthState = () => {
    userRole = null
    authChecked = false
}

export const getCurrentRole = () => userRole

// Role response type
interface RoleResponse {
    code: number
    role: string | null
}

const checkAuth = async (): Promise<boolean> => {
    try {
        const response = await axiosGet<RoleResponse>('/user/role')
        if (isSuccessResponse(response.code) && response.role !== undefined) {
            userRole = response.role
            authChecked = true
            return true
        }
        userRole = null
        authChecked = true
        return false
    } catch {
        userRole = null
        authChecked = true
        return false
    }
}

// Create Vue app
const app = createApp(App)

// Setup Router
router = createRouter({ history: createWebHistory(), routes })

// 401 interceptor → redirect to login
axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            userRole = null
            authChecked = false
            router.push({ name: 'login' })
        }
        return Promise.reject(error)
    },
)

// Navigation guard
router.beforeEach(async (to: RouteLocationNormalized) => {
    if (to.meta.public) return true

    if (!authChecked) {
        await checkAuth()
    }

    if (userRole === null) {
        return { name: 'login' }
    }

    if (to.meta.requiresAdmin && userRole !== 'admin') {
        return { name: 'home' }
    }

    return true
})

app.use(router)

// Setup Pinia store
const pinia = createPinia()
app.use(pinia)

// Initialize hola-web
initApp(app, { localeMessages: messages, locale: 'en' })

// Install hola-web components
installComponents(app)

// Mount application
app.mount('#app')
