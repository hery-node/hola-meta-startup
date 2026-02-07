/**
 * Custom Type Definitions
 *
 * Registers custom types for user status, roles, and auth providers.
 */

import { register_type, int_enum_type, register_schema_type } from 'hola-server';
import { t } from 'elysia';

// User status: 0=active, 1=inactive
export const USER_STATUS = { ACTIVE: 0, INACTIVE: 1 } as const;

// Role: 0=admin, 1=user
export const ROLE = { ADMIN: 0, USER: 1 } as const;

// Auth provider: 0=local
export const AUTH_PROVIDER = { LOCAL: 0 } as const;

export const register_types = (): void => {
    register_type(int_enum_type('user_status', Object.values(USER_STATUS)));
    register_type(int_enum_type('role', Object.values(ROLE)));
    register_type(int_enum_type('auth_provider', Object.values(AUTH_PROVIDER)));

    register_schema_type('user_status', () => t.Union([t.Literal(USER_STATUS.ACTIVE), t.Literal(USER_STATUS.INACTIVE)]) as any);
    register_schema_type('role', () => t.Union([t.Literal(ROLE.ADMIN), t.Literal(ROLE.USER)]) as any);
    register_schema_type('auth_provider', () => t.Union([t.Literal(AUTH_PROVIDER.LOCAL)]) as any);
};
