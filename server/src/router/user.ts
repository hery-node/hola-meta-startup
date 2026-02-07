/**
 * User Router
 *
 * CRUD operations for user management.
 */

import { init_router } from 'hola-server';
import type { Elysia } from 'elysia';

const router: Elysia = init_router({
    collection: 'user',
    creatable: true,
    cloneable: true,
    readable: true,
    updatable: true,
    deleteable: true,
    primary_keys: ['name'],
    ref_label: 'name',
    fields: [
        { name: 'name', required: true },
        { name: 'password', type: 'password', required: true, view: '1' },
    ],
});

export default router;
