<template>
  <div class="building-details" v-if="gameStore.selectedBuilding">
    <div class="panel-header">
      <h3 class="panel-title">📋 建筑详情</h3>
      <button class="close-btn" @click="handleClose">✕</button>
    </div>
    
    <div class="building-info">
      <div class="building-icon-large">
        {{ getBuildingIcon(building.type) }}
      </div>
      <div class="building-info-text">
        <div class="building-name">{{ config.name }}</div>
        <div class="building-level">等级: {{ building.level }} / {{ config.maxLevel }}</div>
      </div>
    </div>
    
    <div class="building-description">
      {{ config.description }}
    </div>
    
    <div class="stats-section">
      <h4 class="stats-title">建筑属性</h4>
      <div class="stats-grid">
        <div class="stat-item">
          <span class="stat-item-icon">💰</span>
          <div class="stat-item-info">
            <span class="stat-item-label">每5秒收入</span>
            <span class="stat-item-value positive">+{{ getIncome() }}</span>
          </div>
        </div>
        
        <div class="stat-item" v-if="config.population > 0">
          <span class="stat-item-icon">👥</span>
          <div class="stat-item-info">
            <span class="stat-item-label">提供人口</span>
            <span class="stat-item-value positive">+{{ getPopulation() }}</span>
          </div>
        </div>
        
        <div class="stat-item">
          <span class="stat-item-icon">😊</span>
          <div class="stat-item-info">
            <span class="stat-item-label">满意度影响</span>
            <span 
              class="stat-item-value" 
              :class="config.satisfaction >= 0 ? 'positive' : 'negative'"
            >
              {{ getSatisfaction() > 0 ? '+' : '' }}{{ getSatisfaction() }}
            </span>
          </div>
        </div>
        
        <div class="stat-item">
          <span class="stat-item-icon">📍</span>
          <div class="stat-item-info">
            <span class="stat-item-label">位置</span>
            <span class="stat-item-value">({{ building.position.x }}, {{ building.position.y }})</span>
          </div>
        </div>
      </div>
    </div>
    
    <div class="action-section" v-if="building.level < config.maxLevel">
      <h4 class="action-title">升级建筑</h4>
      <div class="upgrade-info">
        <span class="upgrade-cost">升级费用: 💰 {{ upgradeCost }}</span>
        <span class="upgrade-level">Lv.{{ building.level }} → Lv.{{ building.level + 1 }}</span>
      </div>
      <button 
        class="btn btn-primary upgrade-btn" 
        :class="{ disabled: gameStore.gold < upgradeCost }"
        :disabled="gameStore.gold < upgradeCost"
        @click="handleUpgrade"
      >
        🔧 升级
      </button>
    </div>
    
    <div class="action-section" v-else>
      <div class="max-level-badge">
        ⭐ 已达到最高等级
      </div>
    </div>
    
    <div class="action-buttons">
      <button 
        class="action-btn rotate-btn"
        @click="handleRotate"
      >
        🔄 旋转
      </button>
      <button 
        class="action-btn remove-btn"
        @click="handleRemove"
      >
        🗑️ 拆除 (返还50%)
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { BuildingType } from '../types'

const gameStore = useGameStore()

const building = computed(() => gameStore.selectedBuilding!)
const config = computed(() => gameStore.buildingConfigs[building.value.type])

const upgradeCost = computed(() => {
  return config.value.upgradeCost[building.value.level - 1]
})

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

function getIncome(): number {
  const levelMultiplier = 1 + (building.value.level - 1) * 0.5
  return Math.floor(config.value.income * levelMultiplier)
}

function getPopulation(): number {
  const levelMultiplier = 1 + (building.value.level - 1) * 0.5
  return Math.floor(config.value.population * levelMultiplier)
}

function getSatisfaction(): number {
  const levelMultiplier = 1 + (building.value.level - 1) * 0.3
  return Math.floor(config.value.satisfaction * levelMultiplier)
}

function handleClose() {
  gameStore.selectBuilding(null)
}

function handleUpgrade() {
  gameStore.upgradeBuilding(building.value)
}

function handleRotate() {
  gameStore.rotateBuilding(building.value)
}

function handleRemove() {
  if (confirm(`确定要拆除 ${config.value.name} 吗？将返还50%的建造费用。`)) {
    gameStore.removeBuilding(building.value)
  }
}
</script>

<style scoped>
.building-details {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 15px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 2px solid #e2e8f0;
}

.panel-title {
  font-size: 18px;
  font-weight: bold;
  color: #2d3748;
}

.close-btn {
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 50%;
  background: #e2e8f0;
  color: #718096;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s ease, color 0.2s ease;
}

.close-btn:hover {
  background: #fc8181;
  color: white;
}

.building-info {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 15px;
}

.building-icon-large {
  font-size: 48px;
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 15px;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

.building-info-text {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.building-name {
  font-size: 20px;
  font-weight: bold;
  color: #2d3748;
}

.building-level {
  font-size: 14px;
  color: #667eea;
  font-weight: 600;
}

.building-description {
  font-size: 14px;
  color: #718096;
  margin-bottom: 20px;
  padding: 10px;
  background: #f7fafc;
  border-radius: 8px;
}

.stats-section {
  margin-bottom: 20px;
}

.stats-title {
  font-size: 14px;
  font-weight: bold;
  color: #2d3748;
  margin-bottom: 12px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background: #f7fafc;
  border-radius: 8px;
}

.stat-item-icon {
  font-size: 20px;
}

.stat-item-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.stat-item-label {
  font-size: 11px;
  color: #718096;
}

.stat-item-value {
  font-size: 14px;
  font-weight: bold;
  color: #2d3748;
}

.stat-item-value.positive {
  color: #38a169;
}

.stat-item-value.negative {
  color: #e53e3e;
}

.action-section {
  margin-bottom: 20px;
  padding: 15px;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%);
  border-radius: 10px;
  border: 2px solid rgba(102, 126, 234, 0.2);
}

.action-title {
  font-size: 14px;
  font-weight: bold;
  color: #2d3748;
  margin-bottom: 10px;
}

.upgrade-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.upgrade-cost {
  font-size: 14px;
  font-weight: bold;
  color: #d69e2e;
}

.upgrade-level {
  font-size: 13px;
  color: #667eea;
  font-weight: 600;
}

.upgrade-btn {
  width: 100%;
  padding: 10px;
  font-size: 14px;
  border-radius: 8px;
}

.upgrade-btn.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.max-level-badge {
  text-align: center;
  padding: 15px;
  background: linear-gradient(135deg, #f6e05e 0%, #ecc94b 100%);
  border-radius: 10px;
  font-size: 16px;
  font-weight: bold;
  color: #744210;
}

.action-buttons {
  display: flex;
  gap: 10px;
}

.action-btn {
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  font-weight: bold;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.rotate-btn {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: white;
}

.rotate-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(79, 172, 254, 0.4);
}

.remove-btn {
  background: linear-gradient(135deg, #f5576c 0%, #f093fb 100%);
  color: white;
}

.remove-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(245, 87, 108, 0.4);
}
</style>
