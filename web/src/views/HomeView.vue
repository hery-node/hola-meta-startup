<script setup lang="ts">
/**
 * Home View
 *
 * Simple welcome page for regular users.
 */
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
</script>

<template>
    <div class="pa-6">
        <h1 class="text-h4 mb-4">{{ t('home.welcome') }}</h1>
        <p class="text-body-1 text-grey">{{ t('home.description') }}</p>
    </div>
</template>
