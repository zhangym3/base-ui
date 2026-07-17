<template>
  <template v-if="icon">
    <svg-icon :icon-class="icon" />
  </template>
  <template v-if="title">
    <span v-if="title.length > 5" :title="title">{{ title }}</span>
    <span v-else>{{ title }}</span>
  </template>
</template>

<script>
export default {
  name: 'MenuItem',
  props: {
    icon: {
      type: String,
      default: ''
    },
    title: {
      type: String,
      default: ''
    }
  }
}
</script>
