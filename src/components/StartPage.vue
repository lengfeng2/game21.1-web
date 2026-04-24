<template>
  <div class="start-page">
    <div class="background-decorations">
      <div class="cloud cloud-1"></div>
      <div class="cloud cloud-2"></div>
      <div class="cloud cloud-3"></div>
    </div>
    
    <div class="content-wrapper">
      <div class="title-section">
        <h1 class="game-title">🏙️ 城市建造模拟器</h1>
        <p class="subtitle">建造你的梦想城市</p>
      </div>
      
      <div class="info-cards">
        <div class="info-card">
          <div class="icon">🏠</div>
          <h3>建造建筑</h3>
          <p>放置住宅、商店、公园等建筑</p>
        </div>
        <div class="info-card">
          <div class="icon">💰</div>
          <h3>管理经济</h3>
          <p>平衡收入与支出，发展城市经济</p>
        </div>
        <div class="info-card">
          <div class="icon">😊</div>
          <h3>提升满意度</h3>
          <p>为居民提供良好的生活环境</p>
        </div>
      </div>
      
      <div class="action-section">
        <button class="btn btn-primary start-btn" @click="handleStart">
          开始游戏
        </button>
        <div class="game-tips">
          <p class="tip">💡 提示：建造公园可以大幅提升居民满意度</p>
          <p class="tip">💡 提示：合理规划道路网络可以让城市更高效</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useGameStore } from '../stores/gameStore'

const gameStore = useGameStore()

function handleStart() {
  gameStore.startGame()
}
</script>

<style scoped>
.start-page {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  position: relative;
  overflow: hidden;
}

.background-decorations {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  pointer-events: none;
}

.cloud {
  position: absolute;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 50px;
  animation: float 20s ease-in-out infinite;
}

.cloud::before,
.cloud::after {
  content: '';
  position: absolute;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 50%;
}

.cloud-1 {
  width: 100px;
  height: 40px;
  top: 15%;
  left: 10%;
}

.cloud-1::before {
  width: 50px;
  height: 50px;
  top: -25px;
  left: 10px;
}

.cloud-1::after {
  width: 60px;
  height: 60px;
  top: -35px;
  right: 10px;
}

.cloud-2 {
  width: 120px;
  height: 50px;
  top: 25%;
  right: 15%;
  animation-delay: -5s;
}

.cloud-2::before {
  width: 60px;
  height: 60px;
  top: -30px;
  left: 15px;
}

.cloud-2::after {
  width: 70px;
  height: 70px;
  top: -40px;
  right: 15px;
}

.cloud-3 {
  width: 80px;
  height: 35px;
  top: 40%;
  left: 5%;
  animation-delay: -10s;
}

.cloud-3::before {
  width: 40px;
  height: 40px;
  top: -20px;
  left: 8px;
}

.cloud-3::after {
  width: 50px;
  height: 50px;
  top: -28px;
  right: 8px;
}

@keyframes float {
  0%, 100% {
    transform: translateX(0) translateY(0);
  }
  25% {
    transform: translateX(30px) translateY(-10px);
  }
  50% {
    transform: translateX(60px) translateY(5px);
  }
  75% {
    transform: translateX(30px) translateY(-5px);
  }
}

.content-wrapper {
  z-index: 1;
  text-align: center;
  padding: 40px;
}

.title-section {
  margin-bottom: 50px;
}

.game-title {
  font-size: 56px;
  font-weight: bold;
  color: #2d3748;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 15px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.subtitle {
  font-size: 24px;
  color: #4a5568;
  font-weight: 500;
}

.info-cards {
  display: flex;
  gap: 30px;
  justify-content: center;
  margin-bottom: 60px;
  flex-wrap: wrap;
}

.info-card {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 20px;
  padding: 30px 25px;
  width: 220px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  backdrop-filter: blur(10px);
}

.info-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.15);
}

.icon {
  font-size: 50px;
  margin-bottom: 15px;
}

.info-card h3 {
  font-size: 20px;
  color: #2d3748;
  margin-bottom: 10px;
  font-weight: bold;
}

.info-card p {
  font-size: 14px;
  color: #718096;
  line-height: 1.5;
}

.action-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 25px;
}

.start-btn {
  font-size: 24px;
  padding: 20px 80px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50px;
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
}

.start-btn:hover {
  box-shadow: 0 15px 40px rgba(102, 126, 234, 0.5);
}

.game-tips {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 15px;
}

.tip {
  font-size: 14px;
  color: #5a67d8;
  background: rgba(255, 255, 255, 0.8);
  padding: 8px 20px;
  border-radius: 20px;
  backdrop-filter: blur(5px);
}

@media (max-width: 768px) {
  .game-title {
    font-size: 36px;
  }
  
  .subtitle {
    font-size: 18px;
  }
  
  .info-cards {
    flex-direction: column;
    align-items: center;
  }
  
  .info-card {
    width: 100%;
    max-width: 300px;
  }
  
  .start-btn {
    font-size: 20px;
    padding: 15px 50px;
  }
}
</style>
