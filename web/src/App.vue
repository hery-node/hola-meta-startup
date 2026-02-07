<script setup lang="ts">
/**
 * Root App Component
 *
 * Layout switching between login (no navbar) and main app (with navbar).
 */
import { ref, reactive, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import NavBar from './components/NavBar.vue';

const route = useRoute();
const { t } = useI18n();

const navBarRef = ref<{ loadUserRole: () => void } | null>(null);

const alert = reactive({
    shown: false,
    type: 'info' as 'info' | 'success' | 'warning' | 'error',
    msg: '',
});

// Refresh user role on route change
watch(
    () => route.path,
    () => {
        if (!route.meta.login) {
            navBarRef.value?.loadUserRole();
        }
    }
);

interface AlertMessage {
    type?: 'info' | 'success' | 'warning' | 'error';
    msg?: string;
    delay?: number;
}

const showAlert = (msgObj: AlertMessage) => {
    const { type = 'info', msg = '', delay } = msgObj;
    const time = delay ?? 10 * 1000;
    alert.shown = true;
    alert.type = type;
    alert.msg = msg.replace(/\n/g, '<br />');
    if (!delay && delay !== 0) {
        setTimeout(() => (alert.shown = false), time);
    }
};
</script>

<template>
    <div>
        <!-- Login/Register Page (no navbar) -->
        <template v-if="route.meta.login || route.meta.public">
            <router-view />
        </template>

        <!-- Main App (with navbar) -->
        <template v-else>
            <v-app>
                <NavBar ref="navBarRef" :title="t('app.title')" />

                <v-main>
                    <div v-if="alert.shown" class="ma-3">
                        <v-alert v-model="alert.shown" :type="alert.type" closable variant="tonal">
                            <span v-html="alert.msg"></span>
                        </v-alert>
                    </div>

                    <router-view :key="route.fullPath" class="ma-3" @alert="showAlert" />
                </v-main>
            </v-app>
        </template>
    </div>
</template>

<style>
html,
body {
    margin: 0;
    padding: 0;
    font-family: 'Roboto', sans-serif;
}

.v-main {
    transition: padding 0.2s ease-in-out;
}
</style>
