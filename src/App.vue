<template>
  <Toast />
  <template v-if="isStandaloneLayout">
    <router-view />
  </template>
  <template v-else>
    <MainHeader />
    <router-view class="__main-content" />
    <MainFooter />
  </template>
</template>

<script>
import Toast from "primevue/toast";
import MainHeader from "components/MainHeader.vue";
import MainFooter from "./components/MainFooter.vue";

export default {
  name: "App",
  components: {
    Toast,
    MainHeader,
    MainFooter,
  },
  computed: {
    isStandaloneLayout() {
      return ["master", "public-standalone"].includes(this.$route.meta?.layout);
    },
  },
};
</script>

<style>
@import "styles/main.css";
</style>
