/**
 * Custom Type Definitions for hola-meta-startup Web
 *
 * Client-side type registrations matching server/src/core/type.ts.
 * Must be called before app initialization.
 */

import { registerType } from 'hola-web'
import type { TypeDefinition, SelectItem } from 'hola-web'

/**
 * Creates an int enum type with i18n support.
 * Labels are mapped to type.{name}_{label} i18n keys.
 */
const createIntEnumType = (name: string, labels: string[], i18n_prefix: string = name): TypeDefinition => ({
    name,
    inputType: 'autocomplete',
    items: (ctx: unknown) => {
        const vue = ctx as { t: (key: string) => string }
        return labels.map((label, i): SelectItem => ({ value: i, title: vue.t(`type.${i18n_prefix}_${label}`) }))
    },
    format: (value: unknown, t?: (key: string) => string): string => {
        if (value === undefined || value === null || value === '') return ''
        const label = labels[value as number]
        return label && t ? t(`type.${i18n_prefix}_${label}`) : ''
    },
})

// User status: 0=active, 1=inactive (matching server)
export const USER_STATUS = { ACTIVE: 0, INACTIVE: 1 } as const

// Role: 0=admin, 1=user (matching server)
export const ROLE = { ADMIN: 0, USER: 1 } as const

// Auth provider: 0=local (matching server)
export const AUTH_PROVIDER = { LOCAL: 0 } as const

/**
 * Register custom types for this application.
 * Must match server/src/core/type.ts.
 */
export const register_types = (): void => {
    registerType(createIntEnumType('user_status', ['active', 'inactive']))
    registerType(createIntEnumType('role', ['admin', 'user']))
    registerType(createIntEnumType('auth_provider', ['local']))
}
