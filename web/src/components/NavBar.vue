<script setup lang="ts">
/**
 * Navigation Bar Component
 *
 * Role-aware navbar with user menu and logout.
 */
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { axiosGet, isSuccessResponse } from 'hola-web';
import { getAdminMenus, getUserMenus, resetAuthState } from '@/main';

defineProps<{ title: string }>();

const router = useRouter();
const { t } = useI18n();

const role = ref<string | null>(null);
const user = ref<{ id: string; name: string } | null>(null);
const authChecked = ref(false);

const menus = computed(() => {
    if (role.value === 'admin') return getAdminMenus(t);
    return getUserMenus(t);
});

const isLoggedIn = computed(() => !!user.value);
const isAdmin = computed(() => role.value === 'admin');

interface RoleResponse {
    code: number;
    role: string | null;
    user: { id: string; name: string } | null;
}

interface LogoutResponse {
    code: number;
}

const loadUserRole = async () => {
    const response = await axiosGet<RoleResponse>('/user/role');
    if (isSuccessResponse(response.code)) {
        role.value = response.role;
        user.value = response.user;
    }
    authChecked.value = true;
};

const logout = async () => {
    const { code } = await axiosGet<LogoutResponse>('/user/logout');
    if (isSuccessResponse(code)) {
        role.value = null;
        user.value = null;
        resetAuthState();
        router.push({ name: 'login' });
    }
};

defineExpose({ loadUserRole });

onMounted(() => {
    loadUserRole();
});
</script>

<template>
    <h-navbar :title="title" :menus="menus">
        <template #toolbar>
            <template v-if="isLoggedIn">
                <v-menu>
                    <template #activator="{ props }">
                        <v-btn icon v-bind="props">
                            <v-icon>mdi-account-circle</v-icon>
                        </v-btn>
                    </template>
                    <v-list>
                        <v-list-item>
                            <v-list-item-title class="font-weight-bold">{{ user?.name }}</v-list-item-title>
                            <v-list-item-subtitle>{{ isAdmin ? 'Administrator' : 'User' }}</v-list-item-subtitle>
                        </v-list-item>
                    </v-list>
                </v-menu>
                <v-btn icon @click="logout" :title="t('app.logout')">
                    <v-icon>mdi-logout</v-icon>
                </v-btn>
            </template>
        </template>
    </h-navbar>
</template>
