/**
 * User Router
 *
 * CRUD operations for user management with JWT authentication.
 */

import { init_router, get_type, Entity, is_root_role, code, type FieldValue } from 'hola-server';
import type { plugins } from 'hola-server';
import { USER_STATUS, AUTH_PROVIDER, ROLE } from '../core/type.js';
import { settings } from '../setting.js';

// JWT context type from auth plugin
interface JwtContext {
    body: Record<string, FieldValue>;
    cookie: Record<string, { set: (opts: object) => void; remove: () => void }>;
    headers: Record<string, string>;
    query: Record<string, string>;
    params: Record<string, string>;
    set: { status?: number; headers?: Record<string, string> };
    user: plugins.JwtPayload | null;
    accessJwt: { sign: (payload: object) => Promise<string> };
    refreshJwt: { sign: (payload: object) => Promise<string> };
}

const get_role_name = (role_int: number): string | null => {
    if (!settings.roles || role_int < 0 || role_int >= settings.roles.length) return null;
    return settings.roles[role_int].name;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const router: any = init_router({
    collection: 'user',
    creatable: false,
    cloneable: false,
    readable: true,
    updatable: true,
    deleteable: true,
    primary_keys: ['email'],
    ref_label: 'name',
    roles: ['admin:rsd', 'user:ru'],

    fields: [
        { name: 'email', type: 'email', required: true, update: false },
        { name: 'name', type: 'string', required: true },
        { name: 'password', type: 'password', secure: true },
        { name: 'role', type: 'role', required: true, default: 1 },
        { name: 'status', type: 'user_status', required: true, default: 0 },
        { name: 'auth_provider', type: 'auth_provider', required: true, default: 0, search: false },
        { name: 'last_login_at', type: 'datetime', sys: true, list: true },
        { name: 'login_count', type: 'number', default: 0, sys: true },
        { name: 'created_at', type: 'datetime', sys: true, list: true },
    ],

    before_create: async ({ data }: { entity: Entity; data: Record<string, FieldValue> }) => {
        data.created_at = new Date();
        data.login_count = 0;
        return { code: code.SUCCESS };
    },

    route: (router: any, meta) => {
        const entity = new Entity(meta.collection);

        // Helper to issue JWT tokens and set cookies
        const issue_tokens = async (ctx: JwtContext, user: { _id: FieldValue; name: string; email: string; role: number }) => {
            const role_name = get_role_name(user.role);
            const payload = { sub: user._id + '', name: user.name, email: user.email, role: role_name };

            const access_token = await ctx.accessJwt.sign(payload);
            const refresh_token = await ctx.refreshJwt.sign(payload);

            // Update login activity
            const oid = entity.oid_query(user._id + '');
            const user_doc = oid ? await entity.find_one(oid, { login_count: 1 }) : null;
            const current_count = (user_doc as any)?.login_count || 0;
            if (oid) {
                await entity.update(oid, { last_login_at: new Date(), login_count: current_count + 1 });
            }

            // Set cookies for browser clients
            const is_browser = ctx.headers['user-agent']?.includes('Mozilla');
            if (is_browser) {
                const cookie_options = { httpOnly: true, secure: false, sameSite: 'strict' as const, path: '/' };
                ctx.cookie.access_token?.set({ value: access_token, ...cookie_options });
                ctx.cookie.refresh_token?.set({ value: refresh_token, ...cookie_options });
            }

            return { access_token, refresh_token, role_name };
        };

        // POST /register - Create new user
        router.post('/register', async (ctx: JwtContext) => {
            const { email, name, password } = ctx.body as { email?: string; name?: string; password?: string };
            if (!email || !name || !password) {
                return { code: code.NO_PARAMS, err: '[email,name,password] are required!' };
            }

            const existing = await entity.find_one({ email }, { _id: 1 });
            if (existing) {
                return { code: code.DUPLICATE_UNIQUE, err: 'User with this email already exists' };
            }

            const hashed_password = get_type('password').convert(password)['value'] as string;
            const user = await entity.create({ email, name, password: hashed_password, role: ROLE.USER, status: USER_STATUS.ACTIVE, auth_provider: AUTH_PROVIDER.LOCAL });

            const tokens = await issue_tokens(ctx, { _id: String(user._id), name, email, role: ROLE.USER });
            return { code: code.SUCCESS, user: { email, name, role: tokens.role_name }, access_token: tokens.access_token, refresh_token: tokens.refresh_token };
        });

        // POST /login - Authenticate user
        router.post('/login', async (ctx: JwtContext) => {
            const { email, password } = ctx.body as { email?: string; password?: string };
            if (!email || !password) {
                return { code: code.NO_PARAMS, err: '[email,password] are required!' };
            }

            const encrypted_password = get_type('password').convert(password)['value'] as string;
            const user = await entity.find_one({ email, password: encrypted_password }, { _id: 1, email: 1, name: 1, role: 1, status: 1 });

            if (user && (user as any).status === USER_STATUS.ACTIVE) {
                const tokens = await issue_tokens(ctx, user as any);
                return { code: code.SUCCESS, role: tokens.role_name, root: is_root_role(tokens.role_name), access_token: tokens.access_token, refresh_token: tokens.refresh_token };
            }
            return { code: code.NOT_FOUND, root: false, err: "Email and password don't match" };
        });

        // GET /auth/me - Get current user info
        router.get('/auth/me', async (ctx: JwtContext) => {
            if (!ctx.user) {
                return { code: code.NO_SESSION, err: 'Not authenticated' };
            }
            const user = await entity.find_by_oid(ctx.user.sub, { email: 1, name: 1, role: 1, created_at: 1 });
            if (!user) {
                return { code: code.NOT_FOUND, err: 'User not found' };
            }
            return { code: code.SUCCESS, user: { id: user._id, email: user.email, name: user.name, role: get_role_name(user.role) } };
        });

        // GET /role - Get current user's role
        router.get('/role', async (ctx: JwtContext) => {
            if (!ctx.user) {
                return { code: code.SUCCESS, role: null, user: null };
            }
            const db_user = await entity.find_by_oid(ctx.user.sub, { name: 1 });
            return { code: code.SUCCESS, role: ctx.user.role, user: { id: ctx.user.sub, name: db_user?.name || ctx.user.sub } };
        });

        // GET /logout - Clear JWT cookies
        router.get('/logout', (ctx: JwtContext) => {
            ctx.cookie.access_token?.remove();
            ctx.cookie.refresh_token?.remove();
            return { code: code.SUCCESS };
        });
    },
});

export default router;
