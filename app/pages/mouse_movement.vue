<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const x = ref(0)
const y = ref(0)

function updateMouse(event) {
  x.value = event.pageX
  y.value = event.pageY
}

onMounted(() => window.addEventListener('mousemove', updateMouse))
onUnmounted(() => window.removeEventListener('mousemove', updateMouse))
</script>

<template>
  <div>
    <HelloWorld msg="You did it" />
  </div>
  <div class="hello">
    <h1>Hello World {{ somevar }}</h1>
    Mouse position is at: {{ x }}, {{ y }}
  </div>
  <div v-if="x < 300">
    Left
  </div>
  <div v-else-if="x > 800">
    Right
  </div>
  <div v-else>
    Other
  </div>
</template>

<style scoped>
.hello {
  font-family: Arial, Helvetica, sans-serif;
  font-size: 3rem;
  padding: 2rem;
}
</style>