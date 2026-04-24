<template>
  <div class="result-page">
    <div class="result-container">
      <div class="result-header">
        <h1 class="result-title">🏆 游戏结算</h1>
        <p class="result-subtitle">让我们看看你的城市建设成果</p>
      </div>
      
      <div class="stats-grid">
        <div class="stat-card primary">
          <div class="stat-icon">💰</div>
          <div class="stat-info">
            <span class="stat-label">金币余额</span>
            <span class="stat-value">{{ gameStore.gold }}</span>
          </div>
        </div>
        
        <div class="stat-card success">
          <div class="stat-icon">👥</div>
          <div class="stat-info">
            <span class="stat-label">总人口</span>
            <span class="stat-value">{{ gameStore.population }}</span>
          </div>
        </div>
        
        <div class="stat-card warning">
          <div class="stat-icon">😊</div>
          <div class="stat-info">
            <span class="stat-label">满意度</span>
            <span class="stat-value">{{ gameStore.satisfaction }}%</span>
          </div>
        </div>
        
        <div class="stat-card info">
          <div class="stat-icon">🏗️</div>
          <div class="stat-info">
            <span class="stat-label">建筑数量</span>
            <span class="stat-value">{{ gameStore.stats.totalBuildings }}</span>
          </div>
        </div>
        
        <div class="stat-card purple">
          <div class="stat-icon">⏱️</div>
          <div class="stat-info">
            <span class="stat-label">游戏时长</span>
            <span class="stat-value">{{ formatTime(gameStore.gameTime) }}</span>
          </div>
        </div>
        
        <div class="stat-card orange">
          <div class="stat-icon">📈</div>
          <div class="stat-info">
            <span class="stat-label">累计收入</span>
            <span class="stat-value">{{ gameStore.totalGoldEarned }}</span>
          </div>
        </div>
      </div>
      
      <div class="score-section">
        <div class="score-container">
          <div class="score-label">综合评分</div>
          <div class="score-value">{{ totalScore }}</div>
          <div class="score-rating">{{ rating }}</div>
        </div>
      </div>
      
      <div class="completed-tasks">
        <h3 class="tasks-title">📋 完成的任务</h3>
        <div class="tasks-list">
          <template v-if="completedTasks.length > 0">
            <div 
              v-for="task in completedTasks" 
              :key="task.id"
              class="task-item completed"
            >
              <span class="task-checkbox">✓</span>
              <span class="task-title">{{ task.title }}</span>
              <span class="task-reward">+{{ task.reward }}💰</span>
            </div>
          </template>
          <div v-else class="no-tasks">暂无完成的任务</div>
        </div>
      </div>
      
      <div class="action-buttons">
        <button class="btn btn-primary restart-btn" @click="handleRestart">
          🔄 重新开始
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'

const gameStore = useGameStore()

const completedTasks = computed(() => {
  return gameStore.tasks.filter(t => t.completed)
})

const totalScore = computed(() => {
  let score = 0
  score += gameStore.gold * 0.5
  score += gameStore.population * 2
  score += gameStore.satisfaction * 5
  score += gameStore.stats.totalBuildings * 10
  return Math.floor(score)
})

const rating = computed(() => {
  if (totalScore.value >= 5000) return '🌟🌟🌟🌟🌟 传奇市长'
  if (totalScore.value >= 3000) return '🌟🌟🌟🌟 优秀市长'
  if (totalScore.value >= 1500) return '🌟🌟🌟 良好市长'
  if (totalScore.value >= 500) return '🌟🌟 初级市长'
  return '🌟 新手市长'
})

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}分${secs}秒`
}

function handleRestart() {
  gameStore.startGame()
}
</script>

<style scoped>
.result-page {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow-y: auto;
  padding: 40px 20px;
}

.result-container {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 30px;
  padding: 50px;
  max-width: 900px;
  width: 100%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(10px);
}

.result-header {
  text-align: center;
  margin-bottom: 40px;
}

.result-title {
  font-size: 42px;
  font-weight: bold;
  color: #2d3748;
  margin-bottom: 10px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.result-subtitle {
  font-size: 18px;
  color: #718096;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 20px;
  border-radius: 15px;
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-card.primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-card.success {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
}

.stat-card.warning {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-card.info {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-card.purple {
  background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
}

.stat-card.orange {
  background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
}

.stat-icon {
  font-size: 36px;
}

.stat-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.stat-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.85);
  font-weight: 500;
}

.stat-card.purple .stat-label,
.stat-card.orange .stat-label {
  color: rgba(0, 0, 0, 0.7);
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: white;
}

.stat-card.purple .stat-value,
.stat-card.orange .stat-value {
  color: #2d3748;
}

.score-section {
  display: flex;
  justify-content: center;
  margin-bottom: 40px;
}

.score-container {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  padding: 30px 60px;
  text-align: center;
  color: white;
}

.score-label {
  font-size: 16px;
  opacity: 0.9;
  margin-bottom: 10px;
}

.score-value {
  font-size: 56px;
  font-weight: bold;
  margin-bottom: 5px;
}

.score-rating {
  font-size: 18px;
  opacity: 0.95;
}

.completed-tasks {
  margin-bottom: 40px;
}

.tasks-title {
  font-size: 20px;
  font-weight: bold;
  color: #2d3748;
  margin-bottom: 20px;
}

.tasks-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.task-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px 20px;
  border-radius: 10px;
  background: #f7fafc;
}

.task-item.completed {
  background: linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%);
}

.task-checkbox {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #28a745;
  color: white;
  border-radius: 50%;
  font-size: 14px;
  font-weight: bold;
}

.task-title {
  flex: 1;
  font-size: 16px;
  color: #2d3748;
  font-weight: 500;
}

.task-reward {
  font-size: 14px;
  color: #667eea;
  font-weight: bold;
}

.no-tasks {
  text-align: center;
  padding: 20px;
  color: #718096;
  font-size: 14px;
}

.action-buttons {
  display: flex;
  justify-content: center;
}

.restart-btn {
  font-size: 18px;
  padding: 15px 50px;
}

@media (max-width: 768px) {
  .result-container {
    padding: 30px 20px;
  }
  
  .result-title {
    font-size: 32px;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .score-container {
    padding: 25px 40px;
  }
  
  .score-value {
    font-size: 42px;
  }
}
</style>
