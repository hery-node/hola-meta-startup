/**
 * Server Configuration
 *
 * Settings for the user/role management startup application.
 * In production, replace placeholder values with secure secrets.
 */

import type { Settings } from 'hola-server';

export const dev_mode = true;

export const settings: Settings = {
    // Axios settings for HTTP client
    axios: { retry: 3, retry_delay: 1000, proxy: null },

    // Encryption settings - CHANGE IN PRODUCTION
    encrypt: { key: process.env.ENCRYPT_KEY || 'change_this_key_in_production' },

    // MongoDB connection settings
    mongo: { url: process.env.MONGODB_URL || 'mongodb://127.0.0.1/hola_startup', pool: 10 },

    // Logging configuration
    log: { col_log: 'log', log_level: 0, save_db: !dev_mode },

    // Role definitions
    roles: [
        { name: 'admin', root: true },
        { name: 'user' },
    ],

    // Server configuration
    server: {
        service_port: 8088,
        client_web_url: ['http://localhost:8080'],
        keep_session: true,
        check_user: !dev_mode,
        exclude_urls: ['/', '/user/login', '/user/register'],
        session: {
            cookie_max_age: 1000 * 60 * 60 * 24 * 7, // 7 days
            secret: process.env.SESSION_SECRET || 'change_this_secret_in_production',
        },
        threshold: {
            max_download_size: 5000,
            body_limit: '10mb',
            default_list_limit: 1000,
        },
        routes: ['router'],
        api_prefix: '/api',
    },
};
