<template>
  <div class="status-bar">
    <div class="status-item gold">
      <span class="status-icon">💰</span>
      <div class="status-info">
        <span class="status-label">金币</span>
        <span class="status-value">{{ gameStore.gold }}</span>
      </div>
      <div v-if="gameStore.stats.totalIncome > 0" class="status-income">
        <span class="income-icon">📈</span>
        <span class="income-value">+{{ Math.floor(gameStore.stats.totalIncome) }}/5s</span>
      </div>
    </div>
    
    <div class="status-item population">
      <span class="status-icon">👥</span>
      <div class="status-info">
        <span class="status-label">人口</span>
        <span class="status-value">{{ gameStore.population }}</span>
      </div>
    </div>
    
    <div class="status-item satisfaction">
      <span class="status-icon">😊</span>
      <div class="status-info">
        <span class="status-label">满意度</span>
        <div class="satisfaction-bar-container">
          <div 
            class="satisfaction-bar" 
            :style="{ width: `${gameStore.satisfaction}%` }"
            :class="getSatisfactionClass()"
          ></div>
        </div>
      </div>
      <span class="satisfaction-value">{{ gameStore.satisfaction }}%</span>
    </div>
    
    <div class="status-item time">
      <span class="status-icon">⏱️</span>
      <div class="status-info">
        <span class="status-label">游戏时间</span>
        <span class="status-value">{{ formatTime(gameStore.gameTime) }}</span>
      </div>
    </div>
    
    <div class="status-item actions">
      <button 
        class="end-btn"
        @click="handleEndGame"
        title="结束游戏"
      >
        🏁 结束
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useGameStore } from '../stores/gameStore'

const gameStore = useGameStore()

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

function getSatisfactionClass(): string {
  if (gameStore.satisfaction >= 70) return 'high'
  if (gameStore.satisfaction >= 40) return 'medium'
  return 'low'
}

function handleEndGame() {
  if (confirm('确定要结束当前游戏吗？')) {
    gameStore.endGame()
  }
}
</script>

<style scoped>
.status-bar {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 15px 30px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
  flex-wrap: wrap;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 15px;
  border-radius: 10px;
  background: #f7fafc;
}

.status-icon {
  font-size: 24px;
}

.status-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.status-label {
  font-size: 11px;
  color: #718096;
  font-weight: 500;
}

.status-value {
  font-size: 18px;
  font-weight: bold;
  color: #2d3748;
}

.status-item.gold .status-value {
  color: #d69e2e;
}

.status-item.population .status-value {
  color: #38a169;
}

.status-income {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-left: 8px;
  padding-left: 8px;
  border-left: 2px solid #e2e8f0;
}

.income-icon {
  font-size: 14px;
}

.income-value {
  font-size: 12px;
  font-weight: bold;
  color: #38a169;
}

.satisfaction-bar-container {
  width: 80px;
  height: 8px;
  background: #e2e8f0;
  border-radius: 4px;
  overflow: hidden;
}

.satisfaction-bar {
  height: 100%;
  transition: width 0.3s ease, background-color 0.3s ease;
}

.satisfaction-bar.high {
  background: linear-gradient(90deg, #38a169, #48bb78);
}

.satisfaction-bar.medium {
  background: linear-gradient(90deg, #d69e2e, #ecc94b);
}

.satisfaction-bar.low {
  background: linear-gradient(90deg, #e53e3e, #fc8181);
}

.satisfaction-value {
  font-size: 14px;
  font-weight: bold;
  margin-left: 8px;
}

.satisfaction-value:nth-child(2) {
  color: #38a169;
}

.status-item.time {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.status-item.time .status-label,
.status-item.time .status-value {
  color: white;
}

.status-item.actions {
  background: transparent;
  padding: 0;
}

.end-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #f5576c 0%, #f093fb 100%);
  color: white;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.end-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(245, 87, 108, 0.4);
}

@media (max-width: 1024px) {
  .status-bar {
    gap: 10px;
    padding: 10px 15px;
  }
  
  .status-item {
    padding: 8px 12px;
  }
  
  .status-icon {
    font-size: 20px;
  }
  
  .status-value {
    font-size: 16px;
  }
  
  .status-income {
    display: none;
  }
}
</style>
