<template>
  <div class="building-panel">
    <div class="panel-header">
      <h3 class="panel-title">🏗️ 建筑选择</h3>
    </div>
    
    <div class="building-list">
      <div
        v-for="config in buildingList"
        :key="config.type"
        :class="[
          'building-item',
          { 
            selected: isSelected(config.type),
            unlocked: config.unlocked,
            locked: !config.unlocked
          }
        ]"
        @click="handleBuildingClick(config)"
      >
        <div class="building-icon">
          {{ getBuildingIcon(config.type) }}
        </div>
        <div class="building-info">
          <div class="building-name">{{ config.name }}</div>
          <div class="building-cost">
            <span v-if="config.unlocked">💰 {{ config.cost }}</span>
            <span v-else>🔒 解锁: {{ config.unlockCost }}</span>
          </div>
        </div>
        <div class="building-stats" v-if="config.unlocked">
          <div class="stat" v-if="config.income > 0">
            <span class="stat-icon">📈</span>
            <span class="stat-value">+{{ config.income }}</span>
          </div>
          <div class="stat" v-if="config.population > 0">
            <span class="stat-icon">👥</span>
            <span class="stat-value">+{{ config.population }}</span>
          </div>
          <div class="stat">
            <span class="stat-icon">😊</span>
            <span class="stat-value" :class="{ negative: config.satisfaction < 0 }">
              {{ config.satisfaction > 0 ? '+' : '' }}{{ config.satisfaction }}
            </span>
          </div>
        </div>
        <div class="lock-overlay" v-if="!config.unlocked">
          <span class="lock-text">点击解锁</span>
        </div>
      </div>
    </div>
    
    <div class="action-buttons" v-if="gameStore.canUndo()">
      <button 
        class="btn btn-warning undo-btn" 
        @click="handleUndo"
      >
        ↩️ 撤销
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { BuildingType } from '../types'

const gameStore = useGameStore()

const buildingList = computed(() => {
  return Object.values(gameStore.buildingConfigs)
})

function isSelected(type: BuildingType): boolean {
  return gameStore.currentBuildingType === type
}

function getBuildingIcon(type: BuildingType): string {
  const icons: Record<BuildingType, string> = {
    [BuildingType.ROAD]: '🛤️',
    [BuildingType.RESIDENTIAL]: '🏠',
    [BuildingType.SHOP]: '🏪',
    [BuildingType.PARK]: '🌳',
    [BuildingType.OFFICE]: '🏢',
    [BuildingType.HOSPITAL]: '🏥',
    [BuildingType.SCHOOL]: '🏫',
    [BuildingType.FIRE_STATION]: '🚒',
    [BuildingType.POLICE_STATION]: '🚔',
    [BuildingType.INDUSTRIAL]: '🏭',
  }
  return icons[type]
}

function handleBuildingClick(config: any) {
  if (!config.unlocked) {
    if (gameStore.gold >= config.unlockCost) {
      gameStore.unlockBuilding(config.type)
    }
    return
  }
  
  if (gameStore.currentBuildingType === config.type) {
    gameStore.selectBuildingType(null)
  } else {
    gameStore.selectBuildingType(config.type)
  }
}

function handleUndo() {
  gameStore.undo()
}
</script>

<style scoped>
.building-panel {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 15px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
  max-height: 500px;
  overflow-y: auto;
}

.panel-header {
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 2px solid #e2e8f0;
}

.panel-title {
  font-size: 18px;
  font-weight: bold;
  color: #2d3748;
}

.building-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.building-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 2px solid transparent;
  background: #f7fafc;
  position: relative;
}

.building-item:hover {
  background: #edf2f7;
  transform: translateX(3px);
}

.building-item.selected {
  border-color: #667eea;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
}

.building-item.locked {
  opacity: 0.7;
}

.building-item.locked:hover {
  opacity: 0.9;
}

.building-icon {
  font-size: 28px;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.building-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.building-name {
  font-size: 14px;
  font-weight: bold;
  color: #2d3748;
}

.building-cost {
  font-size: 12px;
  color: #667eea;
  font-weight: 600;
}

.building-stats {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 60px;
}

.stat {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
}

.stat-icon {
  font-size: 12px;
}

.stat-value {
  font-weight: bold;
  color: #38a169;
}

.stat-value.negative {
  color: #e53e3e;
}

.lock-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.building-item:hover .lock-overlay {
  opacity: 1;
}

.lock-text {
  color: white;
  font-weight: bold;
  font-size: 14px;
}

.action-buttons {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 2px solid #e2e8f0;
}

.undo-btn {
  width: 100%;
  padding: 10px;
  font-size: 14px;
  border-radius: 10px;
}

.building-panel::-webkit-scrollbar {
  width: 6px;
}

.building-panel::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.building-panel::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.building-panel::-webkit-scrollbar-thumb:hover {
  background: #a1a1a1;
}
</style>
