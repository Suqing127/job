<template>
  <div>
    <h2>测试页面</h2>
    <p>如果能看到这个页面，说明路由配置正确</p>
    <button @click="count++">点击计数: {{ count }}</button>
    <div>
      <router-link to="/login">去登录页</router-link> |
      <router-link to="/jobs">去职位页</router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const count = ref(0)
console.log('TestView loaded')
</script>

<style scoped>
div {
  padding: 20px;
}
</style>