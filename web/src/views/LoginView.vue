<script setup lang="ts">
/**
 * Login View
 *
 * Simple email/password login form.
 */
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { axiosPost, isSuccessResponse } from 'hola-web';
import { setAuthState } from '@/main';

const router = useRouter();
const { t } = useI18n();

const loading = ref(false);
const error = ref<string | null>(null);
const showPassword = ref(false);

const form = reactive({ email: '', password: '' });

const rules = {
    email: [
        (v: string) => !!v || t('validation.email_required'),
        (v: string) => /.+@.+\..+/.test(v) || t('validation.email_invalid'),
    ],
    password: [(v: string) => !!v || t('validation.password_required')],
};

interface LoginResponse {
    code: number;
    role?: string;
    err?: string;
}

const handleLogin = async () => {
    loading.value = true;
    error.value = null;

    try {
        const response = await axiosPost<LoginResponse>('/user/login', {
            email: form.email,
            password: form.password,
        });

        if (isSuccessResponse(response.code)) {
            const role = response.role || 'user';
            setAuthState(role);
            router.push(role === 'admin' ? '/admin/users' : '/');
        } else {
            error.value = response.err || t('login.error');
        }
    } catch {
        error.value = t('login.error');
    } finally {
        loading.value = false;
    }
};

const goToRegister = () => {
    router.push({ name: 'register' });
};
</script>

<template>
    <div class="login-container">
        <v-card class="login-card mx-auto" max-width="420" elevation="8">
            <v-card-title class="text-center pt-6 pb-4">
                <v-icon size="48" color="primary" class="mb-2">mdi-shield-account</v-icon>
                <div class="text-h5 font-weight-bold">{{ t('app.title') }}</div>
                <div class="text-body-2 text-grey mt-1">{{ t('login.subtitle') }}</div>
            </v-card-title>

            <v-card-text class="px-6 pb-6">
                <v-form @submit.prevent="handleLogin">
                    <v-alert v-if="error" type="error" variant="tonal" density="compact" closable class="mb-4"
                        @click:close="error = null">
                        {{ error }}
                    </v-alert>

                    <v-text-field v-model="form.email" :label="t('login.email')" :rules="rules.email" type="email"
                        prepend-inner-icon="mdi-email-outline" variant="outlined" density="comfortable" class="mb-2"
                        autocomplete="email" />

                    <v-text-field v-model="form.password" :label="t('login.password')" :rules="rules.password"
                        :type="showPassword ? 'text' : 'password'" prepend-inner-icon="mdi-lock-outline"
                        :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'" variant="outlined"
                        density="comfortable" class="mb-4" autocomplete="current-password"
                        @click:append-inner="showPassword = !showPassword" />

                    <v-btn type="submit" color="primary" size="large" block :loading="loading" :disabled="loading">
                        {{ t('login.submit') }}
                    </v-btn>
                </v-form>

                <div class="text-center mt-4">
                    <span class="text-body-2 text-grey">{{ t('login.no_account') }}</span>
                    <v-btn variant="text" color="primary" size="small" class="ml-1" @click="goToRegister">
                        {{ t('login.create_account') }}
                    </v-btn>
                </div>
            </v-card-text>
        </v-card>
    </div>
</template>

<style scoped>
.login-container {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    padding: 20px;
}

.login-card {
    border-radius: 16px;
}
</style>
