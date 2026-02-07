<script setup lang="ts">
/**
 * User View
 *
 * CRUD operations for user management.
 */

const entity = "user";
const itemLabelKey = "name";
const sortKey = ["name"];
const sortDesc = [false];
const updateView = "1";
</script>

<template>
  <h-crud :entity="entity" :item-label-key="itemLabelKey" :sort-key="sortKey" :sort-desc="sortDesc" :update-view="updateView" />
</template>
