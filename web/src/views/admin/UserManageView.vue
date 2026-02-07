<script setup lang="ts">
/**
 * User Manage View (Admin)
 *
 * Admin CRUD for user entity.
 */

const entity = 'user';
const itemLabelKey = 'name';
const sortKey = ['name'];
const sortDesc = [false];
</script>

<template>
    <h-crud :entity="entity" :item-label-key="itemLabelKey" :sort-key="sortKey" :sort-desc="sortDesc" />
</template>
