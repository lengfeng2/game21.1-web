<template>
  <div class="game-canvas-wrapper">
    <div 
      ref="containerRef" 
      class="game-canvas-container"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import * as PIXI from 'pixi.js'
import { useGameStore, GRID_SIZE, CELL_SIZE } from '../stores/gameStore'
import { BuildingType, Building } from '../types'

const containerRef = ref<HTMLDivElement>()

const gameStore = useGameStore()

let app: PIXI.Application | null = null
let gridContainer: PIXI.Container | null = null
let buildingsContainer: PIXI.Container | null = null
let hoverSprite: PIXI.Graphics | null = null
let cellSprites: PIXI.Graphics[][] = []

async function initPixi() {
  if (!containerRef.value) return
  
  if (app) {
    app.destroy(true)
    app = null
  }
  
  const width = GRID_SIZE * CELL_SIZE
  const height = GRID_SIZE * CELL_SIZE
  
  console.log('Initializing PIXI...', { width, height, GRID_SIZE, CELL_SIZE })
  
  try {
    app = new PIXI.Application({
      width,
      height,
      background: '#90EE90',
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    })
    
    containerRef.value.innerHTML = ''
    containerRef.value.appendChild(app.view as unknown as Node)
    
    console.log('PIXI Application created successfully')
    
    gridContainer = new PIXI.Container()
    buildingsContainer = new PIXI.Container()
    
    app.stage.addChild(gridContainer)
    app.stage.addChild(buildingsContainer)
    
    createGrid()
    setupInteraction()
    renderBuildings()
    
  } catch (error) {
    console.error('Failed to initialize PIXI:', error)
  }
}

function createGrid() {
  if (!gridContainer || !app) return
  
  console.log('Creating grid...', { GRID_SIZE, CELL_SIZE })
  
  gridContainer.removeChildren()
  cellSprites = []
  
  for (let y = 0; y < GRID_SIZE; y++) {
    cellSprites[y] = []
    for (let x = 0; x < GRID_SIZE; x++) {
      const cell = new PIXI.Graphics()
      
      const isEven = (x + y) % 2 === 0
      const fillColor = isEven ? 0x98FB98 : 0x90EE90
      
      cell.beginFill(fillColor)
      cell.drawRect(0, 0, CELL_SIZE, CELL_SIZE)
      cell.endFill()
      
      cell.lineStyle(2, 0x5CB85C, 0.6)
      cell.drawRect(0, 0, CELL_SIZE, CELL_SIZE)
      
      cell.x = x * CELL_SIZE
      cell.y = y * CELL_SIZE
      cell.eventMode = 'static'
      cell.hitArea = new PIXI.Rectangle(0, 0, CELL_SIZE, CELL_SIZE)
      
      const gridX = x
      const gridY = y
      
      cell.on('pointerover', () => {
        onCellHover(gridX, gridY)
      })
      cell.on('pointerout', () => {
        onCellOut()
      })
      cell.on('pointerdown', (event: PIXI.FederatedPointerEvent) => {
        event.stopPropagation()
        onCellClick(gridX, gridY)
      })
      
      gridContainer.addChild(cell)
      cellSprites[y][x] = cell
    }
  }
  
  console.log('Grid created with', cellSprites.length, 'rows')
}

function setupInteraction() {
  if (!app || !app.stage) return
  
  hoverSprite = new PIXI.Graphics()
  hoverSprite.alpha = 0.5
  hoverSprite.visible = false
  app.stage.addChild(hoverSprite)
}

function onCellHover(x: number, y: number) {
  if (!gameStore.currentBuildingType || !hoverSprite) return
  
  const config = gameStore.buildingConfigs[gameStore.currentBuildingType]
  const isOccupied = gameStore.isCellOccupied(x, y)
  const canAfford = gameStore.gold >= config.cost
  
  hoverSprite.clear()
  const fillColor = (isOccupied || !canAfford) ? 0xFF4444 : 0x44FF44
  hoverSprite.beginFill(fillColor, 0.5)
  hoverSprite.drawRect(0, 0, CELL_SIZE, CELL_SIZE)
  hoverSprite.endFill()
  hoverSprite.lineStyle(3, fillColor, 0.8)
  hoverSprite.drawRect(0, 0, CELL_SIZE, CELL_SIZE)
  
  hoverSprite.x = x * CELL_SIZE
  hoverSprite.y = y * CELL_SIZE
  hoverSprite.visible = true
}

function onCellOut() {
  if (hoverSprite) {
    hoverSprite.visible = false
  }
}

function onCellClick(x: number, y: number) {
  console.log('Cell clicked:', x, y)
  
  if (gameStore.currentBuildingType) {
    const config = gameStore.buildingConfigs[gameStore.currentBuildingType]
    console.log('Attempting to place:', config.name, 'cost:', config.cost, 'gold:', gameStore.gold)
    
    const success = gameStore.placeBuilding(x, y, gameStore.currentBuildingType)
    console.log('Place result:', success)
    
    if (success) {
      renderBuildings()
      updateCellHighlights()
    }
  } else {
    const building = gameStore.buildings.find(
      b => b.position.x === x && b.position.y === y
    )
    if (building) {
      gameStore.selectBuilding(building)
    } else {
      gameStore.selectBuilding(null)
    }
  }
}

function renderBuildings() {
  if (!buildingsContainer) return
  
  console.log('Rendering buildings:', gameStore.buildings.length)
  
  buildingsContainer.removeChildren()
  
  gameStore.buildings.forEach(building => {
    const sprite = createBuildingSprite(building)
    buildingsContainer!.addChild(sprite)
  })
  
  updateCellHighlights()
}

function createBuildingSprite(building: Building) {
  const config = gameStore.buildingConfigs[building.type]
  const graphics = new PIXI.Graphics()
  
  const colorStr = config.color.replace('#', '')
  const color = parseInt(colorStr, 16)
  const padding = 6
  const size = CELL_SIZE - padding * 2
  
  graphics.beginFill(color)
  graphics.drawRoundedRect(padding, padding, size, size, 10)
  graphics.endFill()
  
  graphics.lineStyle(3, 0xffffff, 0.9)
  graphics.drawRoundedRect(padding, padding, size, size, 10)
  
  const iconText = getBuildingIcon(building.type)
  const text = new PIXI.Text(iconText, {
    fontSize: 28,
    fill: 0xffffff,
    fontWeight: 'bold',
  })
  text.anchor.set(0.5)
  text.x = CELL_SIZE / 2
  text.y = CELL_SIZE / 2 - 10
  graphics.addChild(text)
  
  if (building.level > 1) {
    const levelText = new PIXI.Text(`Lv.${building.level}`, {
      fontSize: 11,
      fill: 0xffffff,
      fontWeight: 'bold',
      stroke: 0x333333,
      strokeThickness: 2,
    })
    levelText.anchor.set(0.5)
    levelText.x = CELL_SIZE / 2
    levelText.y = CELL_SIZE - 14
    graphics.addChild(levelText)
  }
  
  graphics.x = building.position.x * CELL_SIZE
  graphics.y = building.position.y * CELL_SIZE
  
  graphics.eventMode = 'static'
  graphics.hitArea = new PIXI.Rectangle(0, 0, CELL_SIZE, CELL_SIZE)
  
  graphics.on('pointerdown', (event: PIXI.FederatedPointerEvent) => {
    event.stopPropagation()
    if (gameStore.currentBuildingType) {
      onCellClick(building.position.x, building.position.y)
    } else {
      gameStore.selectBuilding(building)
    }
  })
  
  return graphics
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

function updateCellHighlights() {
  if (!cellSprites.length) return
  
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const cell = cellSprites[y][x]
      if (gameStore.selectedBuilding && 
          x === gameStore.selectedBuilding.position.x && 
          y === gameStore.selectedBuilding.position.y) {
        cell.tint = 0xffff00
      } else {
        cell.tint = 0xffffff
      }
    }
  }
}

watch(
  () => gameStore.buildings,
  () => {
    renderBuildings()
  },
  { deep: true }
)

watch(
  () => gameStore.selectedBuilding,
  () => {
    updateCellHighlights()
  }
)

watch(
  () => gameStore.currentBuildingType,
  () => {
    if (hoverSprite) {
      hoverSprite.visible = false
    }
  }
)

watch(
  () => gameStore.isGameStarted,
  async (started) => {
    console.log('isGameStarted changed:', started)
    if (started) {
      await nextTick()
      if (!app) {
        initPixi()
      }
    }
  },
  { immediate: true }
)

onMounted(async () => {
  console.log('GameCanvas mounted, isGameStarted:', gameStore.isGameStarted)
  await nextTick()
  if (gameStore.isGameStarted) {
    initPixi()
  }
})

onUnmounted(() => {
  console.log('GameCanvas unmounted')
  if (app) {
    app.destroy(true)
    app = null
  }
})
</script>

<style scoped>
.game-canvas-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
}

.game-canvas-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 10px;
  background: rgba(0, 0, 0, 0.15);
  border-radius: 15px;
  box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.1);
}

.game-canvas-container :deep(canvas) {
  border-radius: 10px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
  cursor: pointer;
  display: block;
}
</style>
