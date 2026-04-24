<template>
  <div class="game-page">
    <div class="game-header">
      <StatusBar />
    </div>
    
    <div class="game-main">
      <div class="left-panel">
        <BuildingPanel />
      </div>
      
      <div class="game-center">
        <GameCanvas />
        <div class="game-hint" v-if="gameStore.currentBuildingType">
          💡 点击地图上的格子放置 {{ getBuildingName(gameStore.currentBuildingType) }}
        </div>
        <div class="game-hint" v-else-if="!gameStore.selectedBuilding">
          💡 选择左侧建筑进行放置，或点击已建造的建筑查看详情
        </div>
      </div>
      
      <div class="right-panel">
        <BuildingDetails v-if="gameStore.selectedBuilding" />
        <TaskPanel v-else />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useGameStore } from '../stores/gameStore'
import { BuildingType } from '../types'
import StatusBar from './StatusBar.vue'
import BuildingPanel from './BuildingPanel.vue'
import GameCanvas from './GameCanvas.vue'
import TaskPanel from './TaskPanel.vue'
import BuildingDetails from './BuildingDetails.vue'

const gameStore = useGameStore()

function getBuildingName(type: BuildingType): string {
  return gameStore.buildingConfigs[type].name
}
</script>

<style scoped>
.game-page {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 15px;
  gap: 15px;
  overflow: hidden;
}

.game-header {
  flex-shrink: 0;
}

.game-main {
  flex: 1;
  display: flex;
  gap: 15px;
  overflow: hidden;
  min-height: 0;
}

.left-panel {
  width: 280px;
  flex-shrink: 0;
  overflow-y: auto;
}

.game-center {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 15px;
  overflow: auto;
}

.right-panel {
  width: 300px;
  flex-shrink: 0;
  overflow-y: auto;
}

.game-hint {
  background: rgba(255, 255, 255, 0.9);
  padding: 12px 24px;
  border-radius: 25px;
  font-size: 14px;
  color: #4a5568;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.left-panel::-webkit-scrollbar,
.right-panel::-webkit-scrollbar,
.game-center::-webkit-scrollbar {
  width: 6px;
}

.left-panel::-webkit-scrollbar-track,
.right-panel::-webkit-scrollbar-track,
.game-center::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 3px;
}

.left-panel::-webkit-scrollbar-thumb,
.right-panel::-webkit-scrollbar-thumb,
.game-center::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 3px;
}

.left-panel::-webkit-scrollbar-thumb:hover,
.right-panel::-webkit-scrollbar-thumb:hover,
.game-center::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.3);
}

@media (max-width: 1200px) {
  .game-main {
    flex-direction: column;
  }
  
  .left-panel,
  .right-panel {
    width: 100%;
    max-height: 200px;
  }
  
  .game-center {
    order: -1;
  }
}
</style>
