/**
 * Main Entry Point
 *
 * Initializes the Hola server with JWT authentication and user management.
 */

import { Elysia } from 'elysia';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { plugins, init_settings, gen_i18n, Entity, get_type, init_db, validate_all_metas } from 'hola-server';
import { register_types, ROLE, USER_STATUS, AUTH_PROVIDER } from './core/type.js';
import { settings, dev_mode } from './setting.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Initialize settings and register custom types BEFORE importing routers
init_settings(settings);
register_types();

// Dynamic import routers AFTER types are registered
const userRouter = (await import('./router/user.js')).default;

validate_all_metas();

const app = new Elysia()
    .use(plugins.holaCors({ origin: settings.server.client_web_url }) as any)
    .use(plugins.holaBody({ limit: settings.server.threshold.body_limit }) as any)
    .use(plugins.holaAuth({ secret: settings.server.session.secret, accessExpiry: '24h', refreshExpiry: '30d', excludeUrls: settings.server.exclude_urls }) as any)
    .use(plugins.holaError() as any)
    .use(userRouter as any)
    .onStart(async () => {
        await init_db();

        if (dev_mode) {
            gen_i18n(__dirname + '/../../web/src/locales/en.json', true);
        }

        // Seed default users (create if not exists, update if exists)
        const user_entity = new Entity('user');
        const users = [
            { email: 'admin@app.com', name: 'Admin', password: get_type('password').convert('admin')['value'] as string, role: ROLE.ADMIN, status: USER_STATUS.ACTIVE, auth_provider: AUTH_PROVIDER.LOCAL, created_at: new Date(), login_count: 0 },
            { email: 'demo@app.com', name: 'Demo', password: get_type('password').convert('demo')['value'] as string, role: ROLE.USER, status: USER_STATUS.ACTIVE, auth_provider: AUTH_PROVIDER.LOCAL, created_at: new Date(), login_count: 0 },
        ];
        for (const user of users) {
            const existing = await user_entity.find_one({ email: user.email }, { _id: 1 });
            if (existing) {
                await user_entity.update({ email: user.email }, user as any);
            } else {
                await user_entity.create(user as any);
            }
        }

        console.log(`Server started on port ${settings.server.service_port}`);
    })
    .listen(settings.server.service_port);

export type App = typeof app;
