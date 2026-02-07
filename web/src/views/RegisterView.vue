<script setup lang="ts">
/**
 * Register View
 *
 * User registration form with email, name, and password.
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

const form = reactive({ email: '', name: '', password: '' });

const rules = {
    email: [
        (v: string) => !!v || t('validation.email_required'),
        (v: string) => /.+@.+\..+/.test(v) || t('validation.email_invalid'),
    ],
    name: [(v: string) => !!v || t('validation.name_required')],
    password: [(v: string) => !!v || t('validation.password_required')],
};

interface RegisterResponse {
    code: number;
    err?: string;
    user?: { role: string };
    access_token?: string;
    refresh_token?: string;
}

const handleRegister = async () => {
    loading.value = true;
    error.value = null;

    try {
        const response = await axiosPost<RegisterResponse>('/user/register', {
            email: form.email,
            name: form.name,
            password: form.password,
        });

        if (isSuccessResponse(response.code)) {
            setAuthState('user');
            router.push('/');
        } else {
            error.value = response.err || t('register.error');
        }
    } catch {
        error.value = t('register.error');
    } finally {
        loading.value = false;
    }
};

const goToLogin = () => {
    router.push({ name: 'login' });
};
</script>

<template>
    <div class="register-container">
        <v-card class="register-card mx-auto" max-width="420" elevation="8">
            <v-card-title class="text-center pt-6 pb-4">
                <v-icon size="48" color="primary" class="mb-2">mdi-account-plus</v-icon>
                <div class="text-h5 font-weight-bold">{{ t('register.title') }}</div>
                <div class="text-body-2 text-grey mt-1">{{ t('register.subtitle') }}</div>
            </v-card-title>

            <v-card-text class="px-6 pb-6">
                <v-form @submit.prevent="handleRegister">
                    <v-alert v-if="error" type="error" variant="tonal" density="compact" closable class="mb-4"
                        @click:close="error = null">
                        {{ error }}
                    </v-alert>

                    <v-text-field v-model="form.email" :label="t('login.email')" :rules="rules.email" type="email"
                        prepend-inner-icon="mdi-email-outline" variant="outlined" density="comfortable" class="mb-2"
                        autocomplete="email" />

                    <v-text-field v-model="form.name" :label="t('register.name')" :rules="rules.name"
                        prepend-inner-icon="mdi-account-outline" variant="outlined" density="comfortable"
                        class="mb-2" />

                    <v-text-field v-model="form.password" :label="t('login.password')" :rules="rules.password"
                        :type="showPassword ? 'text' : 'password'" prepend-inner-icon="mdi-lock-outline"
                        :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'" variant="outlined"
                        density="comfortable" class="mb-4" autocomplete="new-password"
                        @click:append-inner="showPassword = !showPassword" />

                    <v-btn type="submit" color="primary" size="large" block :loading="loading" :disabled="loading">
                        {{ t('register.submit') }}
                    </v-btn>
                </v-form>

                <div class="text-center mt-4">
                    <span class="text-body-2 text-grey">{{ t('register.has_account') }}</span>
                    <v-btn variant="text" color="primary" size="small" class="ml-1" @click="goToLogin">
                        {{ t('login.submit') }}
                    </v-btn>
                </div>
            </v-card-text>
        </v-card>
    </div>
</template>

<style scoped>
.register-container {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    padding: 20px;
}

.register-card {
    border-radius: 16px;
}
</style>
