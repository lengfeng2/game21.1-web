<template>
  <div class="task-panel">
    <div class="panel-header">
      <h3 class="panel-title">📋 任务目标</h3>
    </div>
    
    <div class="task-list">
      <div
        v-for="task in gameStore.tasks"
        :key="task.id"
        :class="[
          'task-item',
          { 
            completed: task.completed,
            claimed: task.claimed
          }
        ]"
      >
        <div class="task-header">
          <div class="task-status">
            <span v-if="task.claimed" class="status-icon claimed">✓</span>
            <span v-else-if="task.completed" class="status-icon completed">🎁</span>
            <span v-else class="status-icon pending">{{ task.current >= task.target ? '✓' : '○' }}</span>
          </div>
          <div class="task-info">
            <div class="task-title">{{ task.title }}</div>
            <div class="task-description">{{ task.description }}</div>
          </div>
        </div>
        
        <div class="task-progress" v-if="!task.claimed">
          <div class="progress-bar">
            <div 
              class="progress-fill" 
              :style="{ width: `${Math.min(100, (task.current / task.target) * 100)}%` }"
              :class="{ completed: task.completed }"
            ></div>
          </div>
          <div class="progress-text">
            <span class="progress-current">{{ task.current }}</span>
            <span class="progress-divider">/</span>
            <span class="progress-target">{{ task.target }}</span>
          </div>
        </div>
        
        <div class="task-footer">
          <div class="task-reward">
            <span class="reward-icon">💰</span>
            <span class="reward-value">+{{ task.reward }}</span>
          </div>
          
          <button
            v-if="task.completed && !task.claimed"
            class="claim-btn"
            @click="handleClaim(task.id)"
          >
            领取奖励
          </button>
          <span v-else-if="task.claimed" class="claimed-text">已领取</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useGameStore } from '../stores/gameStore'

const gameStore = useGameStore()

function handleClaim(taskId: string) {
  gameStore.claimTaskReward(taskId)
}
</script>

<style scoped>
.task-panel {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 15px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
  max-height: 400px;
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

.task-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.task-item {
  padding: 12px;
  border-radius: 10px;
  background: #f7fafc;
  border: 2px solid transparent;
  transition: all 0.2s ease;
}

.task-item.completed {
  background: linear-gradient(135deg, rgba(56, 161, 105, 0.1) 0%, rgba(72, 187, 120, 0.1) 100%);
  border-color: #38a169;
}

.task-item.claimed {
  opacity: 0.7;
}

.task-header {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 10px;
}

.task-status {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  flex-shrink: 0;
}

.status-icon {
  font-size: 14px;
  font-weight: bold;
}

.status-icon.pending {
  color: #718096;
}

.status-icon.completed {
  font-size: 18px;
  animation: pulse 1.5s ease-in-out infinite;
}

.status-icon.claimed {
  color: white;
}

.task-item.completed:not(.claimed) .task-status {
  background: linear-gradient(135deg, #f6e05e 0%, #ecc94b 100%);
}

.task-item.claimed .task-status {
  background: #38a169;
}

.task-info {
  flex: 1;
}

.task-title {
  font-size: 14px;
  font-weight: bold;
  color: #2d3748;
  margin-bottom: 4px;
}

.task-description {
  font-size: 12px;
  color: #718096;
}

.task-progress {
  margin-bottom: 10px;
}

.progress-bar {
  height: 8px;
  background: #e2e8f0;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 5px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #667eea, #764ba2);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-fill.completed {
  background: linear-gradient(90deg, #38a169, #48bb78);
}

.progress-text {
  display: flex;
  justify-content: flex-end;
  gap: 4px;
  font-size: 11px;
  color: #718096;
}

.progress-current {
  font-weight: bold;
  color: #667eea;
}

.task-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.task-reward {
  display: flex;
  align-items: center;
  gap: 4px;
}

.reward-icon {
  font-size: 14px;
}

.reward-value {
  font-size: 14px;
  font-weight: bold;
  color: #d69e2e;
}

.claim-btn {
  padding: 6px 14px;
  border: none;
  border-radius: 6px;
  background: linear-gradient(135deg, #38a169 0%, #48bb78 100%);
  color: white;
  font-size: 12px;
  font-weight: bold;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.claim-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(56, 161, 105, 0.4);
}

.claimed-text {
  font-size: 12px;
  color: #38a169;
  font-weight: bold;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

.task-panel::-webkit-scrollbar {
  width: 6px;
}

.task-panel::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.task-panel::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.task-panel::-webkit-scrollbar-thumb:hover {
  background: #a1a1a1;
}
</style>
