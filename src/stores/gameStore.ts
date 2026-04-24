import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { Building, BuildingType, Task, TaskType, UndoAction, GameStats } from '../types'
import { BUILDING_CONFIGS } from '../config/buildings'
import { INITIAL_TASKS } from '../config/tasks'

export const GRID_SIZE = 12
export const CELL_SIZE = 60
export const INCOME_INTERVAL = 5000

export const useGameStore = defineStore('game', () => {
  const gold = ref(500)
  const population = ref(0)
  const satisfaction = ref(50)
  const totalGoldEarned = ref(0)
  const buildings = ref<Building[]>([])
  const currentBuildingType = ref<BuildingType | null>(null)
  const selectedBuilding = ref<Building | null>(null)
  const isGameStarted = ref(false)
  const isGameOver = ref(false)
  const gameTime = ref(0)
  const undoStack = ref<UndoAction[]>([])
  const tasks = ref<Task[]>(JSON.parse(JSON.stringify(INITIAL_TASKS)))
  const buildingConfigs = ref(JSON.parse(JSON.stringify(BUILDING_CONFIGS)))
  const incomeTimer = ref<number | null>(null)
  const gameTimer = ref<number | null>(null)

  const stats = computed<GameStats>(() => {
    const buildingsByType = {} as Record<BuildingType, number>
    Object.values(BuildingType).forEach(type => {
      buildingsByType[type] = 0
    })
    
    let totalIncome = 0
    let totalExpenses = 0
    
    buildings.value.forEach(building => {
      const config = buildingConfigs.value[building.type]
      buildingsByType[building.type]++
      
      const levelMultiplier = 1 + (building.level - 1) * 0.5
      totalIncome += config.income * levelMultiplier
    })
    
    return {
      totalBuildings: buildings.value.length,
      buildingsByType,
      totalIncome,
      totalExpenses,
    }
  })

  function startGame() {
    isGameStarted.value = true
    isGameOver.value = false
    gold.value = 500
    population.value = 0
    satisfaction.value = 50
    totalGoldEarned.value = 0
    buildings.value = []
    currentBuildingType.value = null
    selectedBuilding.value = null
    gameTime.value = 0
    undoStack.value = []
    tasks.value = JSON.parse(JSON.stringify(INITIAL_TASKS))
    buildingConfigs.value = JSON.parse(JSON.stringify(BUILDING_CONFIGS))
    
    startTimers()
  }

  function startTimers() {
    if (incomeTimer.value) clearInterval(incomeTimer.value)
    if (gameTimer.value) clearInterval(gameTimer.value)
    
    incomeTimer.value = window.setInterval(() => {
      collectIncome()
    }, INCOME_INTERVAL)
    
    gameTimer.value = window.setInterval(() => {
      gameTime.value++
    }, 1000)
  }

  function stopTimers() {
    if (incomeTimer.value) {
      clearInterval(incomeTimer.value)
      incomeTimer.value = null
    }
    if (gameTimer.value) {
      clearInterval(gameTimer.value)
      gameTimer.value = null
    }
  }

  function collectIncome() {
    let totalIncome = 0
    
    buildings.value.forEach(building => {
      const config = buildingConfigs.value[building.type]
      const levelMultiplier = 1 + (building.level - 1) * 0.5
      totalIncome += config.income * levelMultiplier
    })
    
    if (totalIncome > 0) {
      gold.value += totalIncome
      totalGoldEarned.value += totalIncome
      updateTasks()
    }
  }

  function isCellOccupied(x: number, y: number): boolean {
    return buildings.value.some(b => b.position.x === x && b.position.y === y)
  }

  function placeBuilding(x: number, y: number, type: BuildingType): boolean {
    const config = buildingConfigs.value[type]
    
    if (gold.value < config.cost) {
      return false
    }
    
    if (isCellOccupied(x, y)) {
      return false
    }
    
    const building: Building = {
      id: `building-${Date.now()}-${Math.random()}`,
      type,
      position: { x, y },
      rotation: 0,
      level: 1,
      placedAt: Date.now(),
    }
    
    undoStack.value.push({
      type: 'place',
      building,
      previousGold: gold.value,
    })
    
    if (undoStack.value.length > 20) {
      undoStack.value.shift()
    }
    
    gold.value -= config.cost
    buildings.value.push(building)
    
    recalculatePopulation()
    recalculateSatisfaction()
    updateTasks()
    
    return true
  }

  function removeBuilding(building: Building): boolean {
    const config = buildingConfigs.value[building.type]
    const refund = Math.floor(config.cost * 0.5)
    
    undoStack.value.push({
      type: 'remove',
      building: { ...building },
      previousGold: gold.value,
    })
    
    if (undoStack.value.length > 20) {
      undoStack.value.shift()
    }
    
    const index = buildings.value.findIndex(b => b.id === building.id)
    if (index !== -1) {
      buildings.value.splice(index, 1)
      gold.value += refund
      
      if (selectedBuilding.value?.id === building.id) {
        selectedBuilding.value = null
      }
      
      recalculatePopulation()
      recalculateSatisfaction()
      return true
    }
    
    return false
  }

  function undo(): boolean {
    if (undoStack.value.length === 0) return false
    
    const action = undoStack.value.pop()!
    gold.value = action.previousGold
    
    if (action.type === 'place') {
      const index = buildings.value.findIndex(b => b.id === action.building.id)
      if (index !== -1) {
        buildings.value.splice(index, 1)
      }
    } else if (action.type === 'remove') {
      buildings.value.push(action.building)
    } else if (action.type === 'upgrade') {
      const building = buildings.value.find(b => b.id === action.building.id)
      if (building) {
        building.level = action.building.level
      }
    }
    
    recalculatePopulation()
    recalculateSatisfaction()
    updateTasks()
    
    return true
  }

  function rotateBuilding(building: Building) {
    building.rotation = (building.rotation + 90) % 360
  }

  function upgradeBuilding(building: Building): boolean {
    const config = buildingConfigs.value[building.type]
    
    if (building.level >= config.maxLevel) {
      return false
    }
    
    const upgradeCost = config.upgradeCost[building.level - 1]
    if (gold.value < upgradeCost) {
      return false
    }
    
    undoStack.value.push({
      type: 'upgrade',
      building: { ...building },
      previousGold: gold.value,
    })
    
    if (undoStack.value.length > 20) {
      undoStack.value.shift()
    }
    
    gold.value -= upgradeCost
    building.level++
    
    recalculatePopulation()
    recalculateSatisfaction()
    
    return true
  }

  function unlockBuilding(type: BuildingType): boolean {
    const config = buildingConfigs.value[type]
    
    if (config.unlocked || gold.value < config.unlockCost) {
      return false
    }
    
    gold.value -= config.unlockCost
    buildingConfigs.value[type].unlocked = true
    
    return true
  }

  function selectBuilding(building: Building | null) {
    selectedBuilding.value = building
  }

  function selectBuildingType(type: BuildingType | null) {
    currentBuildingType.value = type
    selectedBuilding.value = null
  }

  function recalculatePopulation() {
    let totalPopulation = 0
    
    buildings.value.forEach(building => {
      const config = buildingConfigs.value[building.type]
      const levelMultiplier = 1 + (building.level - 1) * 0.5
      totalPopulation += Math.floor(config.population * levelMultiplier)
    })
    
    population.value = totalPopulation
  }

  function recalculateSatisfaction() {
    let totalSatisfaction = 50
    let buildingCount = 0
    
    buildings.value.forEach(building => {
      const config = buildingConfigs.value[building.type]
      const levelMultiplier = 1 + (building.level - 1) * 0.3
      totalSatisfaction += config.satisfaction * levelMultiplier
      buildingCount++
    })
    
    if (buildingCount > 0) {
      totalSatisfaction = Math.floor(totalSatisfaction / Math.sqrt(buildingCount))
    }
    
    satisfaction.value = Math.max(0, Math.min(100, totalSatisfaction))
  }

  function updateTasks() {
    tasks.value.forEach(task => {
      if (task.completed) return
      
      switch (task.type) {
        case TaskType.BUILD_COUNT:
          task.current = buildings.value.length
          break
        case TaskType.POPULATION:
          task.current = population.value
          break
        case TaskType.SATISFACTION:
          task.current = satisfaction.value
          break
        case TaskType.GOLD_EARNED:
          task.current = totalGoldEarned.value
          break
      }
      
      if (task.current >= task.target && !task.completed) {
        task.completed = true
      }
    })
  }

  function claimTaskReward(taskId: string): boolean {
    const task = tasks.value.find(t => t.id === taskId)
    
    if (!task || !task.completed || task.claimed) {
      return false
    }
    
    gold.value += task.reward
    task.claimed = true
    
    return true
  }

  function endGame() {
    isGameOver.value = true
    stopTimers()
  }

  function canUndo(): boolean {
    return undoStack.value.length > 0
  }

  return {
    gold,
    population,
    satisfaction,
    totalGoldEarned,
    buildings,
    currentBuildingType,
    selectedBuilding,
    isGameStarted,
    isGameOver,
    gameTime,
    undoStack,
    tasks,
    buildingConfigs,
    stats,
    startGame,
    startTimers,
    stopTimers,
    collectIncome,
    isCellOccupied,
    placeBuilding,
    removeBuilding,
    undo,
    rotateBuilding,
    upgradeBuilding,
    unlockBuilding,
    selectBuilding,
    selectBuildingType,
    claimTaskReward,
    endGame,
    canUndo,
    GRID_SIZE,
    CELL_SIZE,
  }
})
