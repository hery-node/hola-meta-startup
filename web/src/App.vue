<script setup lang="ts">
/**
 * Root App Component
 *
 * Main entry point for the application.
 */
import { reactive, computed } from "vue";
import { useI18n } from "vue-i18n";

// i18n
const { t } = useI18n();

// State
const alert = reactive({
  shown: false,
  type: "info" as "info" | "success" | "warning" | "error",
  msg: "",
});

// Computed for i18n reactivity
const title = computed(() => t("app.title"));

const menus = computed(() => [
  {
    title: t("app.menu.management"),
    menus: [{ icon: "mdi-account", title: t("app.menu.users"), route: "/" }],
  },
]);

// Methods
interface AlertMessage {
  type?: "info" | "success" | "warning" | "error";
  msg?: string;
  delay?: number;
}

const showAlert = (msgObj: AlertMessage) => {
  const { type = "info", msg = "", delay } = msgObj;
  const time = delay ?? 10 * 1000;
  alert.shown = true;
  alert.type = type;
  alert.msg = msg.replace(/\n/g, "<br />");
  if (!delay && delay !== 0) {
    setTimeout(() => (alert.shown = false), time);
  }
};
</script>

<template>
  <v-app>
    <v-main>
      <h-navbar :title="title" :menus="menus" />
      <div class="ma-5">
        <v-alert v-model="alert.shown" :type="alert.type" closable>
          <span v-html="alert.msg"></span>
        </v-alert>
      </div>
      <router-view :key="$route.fullPath" class="mt-3" @alert="showAlert" />
    </v-main>
  </v-app>
</template>

<style>
/* Global styles */
html,
body {
  margin: 0;
  padding: 0;
  font-family: "Roboto", sans-serif;
}
</style>
