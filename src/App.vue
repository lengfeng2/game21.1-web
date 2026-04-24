<template>
  <div class="app-container">
    <StartPage v-if="!gameStore.isGameStarted" />
    <GamePage v-else-if="gameStore.isGameStarted && !gameStore.isGameOver" />
    <ResultPage v-else-if="gameStore.isGameOver" />
  </div>
</template>

<script setup lang="ts">
import { useGameStore } from './stores/gameStore'
import StartPage from './components/StartPage.vue'
import GamePage from './components/GamePage.vue'
import ResultPage from './components/ResultPage.vue'

const gameStore = useGameStore()
</script>

<style scoped>
.app-container {
  width: 100%;
  height: 100%;
}
</style>
