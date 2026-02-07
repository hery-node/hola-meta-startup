/**
 * Main Entry Point
 *
 * Initializes the Hola server with configured settings.
 */

import { Elysia } from 'elysia';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { plugins, init_settings, gen_i18n, get_db, validate_all_metas } from 'hola-server';
import { settings, dev_mode } from './setting.js';
import userRouter from './router/user.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

init_settings(settings);
validate_all_metas();

const app = new Elysia()
    .use(plugins.holaCors({ origin: settings.server.client_web_url }))
    .use(plugins.holaBody({ limit: settings.server.threshold.body_limit }))
    .use(plugins.holaAuth({ secret: settings.server.session.secret, excludeUrls: ['.*'] }))
    .use(plugins.holaError())
    .use(userRouter)
    .onStart(async () => {
        // Initialize database connection
        await get_db();

        if (dev_mode) {
            gen_i18n(__dirname + '/../../web/src/locales/en.json', true);
        }

        console.log(`hola-meta server started on port ${settings.server.service_port}`);
    })
    .listen(settings.server.service_port);

export type App = typeof app;
