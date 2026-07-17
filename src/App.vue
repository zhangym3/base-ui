<template>
  <div class="app-root">
    <router-view />
    <theme-picker global-sync />
  </div>
</template>

<script>
import ThemePicker from "@/components/ThemePicker"

export default {
  name: "App",
  components: { ThemePicker }
}
</script>

<style scoped>
.app-root {
  height: 100%;
}
</style>
