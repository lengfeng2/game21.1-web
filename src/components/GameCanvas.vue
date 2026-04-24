<template>
  <div class="game-canvas-container" ref="containerRef">
    <canvas ref="canvasRef" class="game-canvas"></canvas>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as PIXI from 'pixi.js'
import { useGameStore, GRID_SIZE, CELL_SIZE } from '../stores/gameStore'
import { BuildingType, Building } from '../types'

const containerRef = ref<HTMLDivElement>()
const canvasRef = ref<HTMLCanvasElement>()

const gameStore = useGameStore()

let app: PIXI.Application | null = null
let gridContainer: PIXI.Container | null = null
let buildingsContainer: PIXI.Container | null = null
let hoverSprite: PIXI.Graphics | null = null
let cellSprites: PIXI.Graphics[][] = []

function initPixi() {
  if (!canvasRef.value || !containerRef.value) return
  
  const width = GRID_SIZE * CELL_SIZE
  const height = GRID_SIZE * CELL_SIZE
  
  app = new PIXI.Application({
    canvas: canvasRef.value,
    width,
    height,
    backgroundColor: 0x90EE90,
    antialias: true,
  })
  
  gridContainer = new PIXI.Container()
  buildingsContainer = new PIXI.Container()
  
  app.stage.addChild(gridContainer)
  app.stage.addChild(buildingsContainer)
  
  createGrid()
  setupInteraction()
  
  renderBuildings()
}

function createGrid() {
  if (!gridContainer || !app) return
  
  gridContainer.removeChildren()
  cellSprites = []
  
  for (let y = 0; y < GRID_SIZE; y++) {
    cellSprites[y] = []
    for (let x = 0; x < GRID_SIZE; x++) {
      const cell = new PIXI.Graphics()
      
      const isEven = (x + y) % 2 === 0
      cell.beginFill(isEven ? 0x98FB98 : 0x90EE90)
      cell.drawRect(0, 0, CELL_SIZE, CELL_SIZE)
      cell.endFill()
      
      cell.lineStyle(1, 0x7CCD7C, 0.8)
      cell.drawRect(0, 0, CELL_SIZE, CELL_SIZE)
      
      cell.x = x * CELL_SIZE
      cell.y = y * CELL_SIZE
      cell.interactive = true
      cell.hitArea = new PIXI.Rectangle(0, 0, CELL_SIZE, CELL_SIZE)
      
      const gridX = x
      const gridY = y
      
      cell.on('pointerover', () => onCellHover(gridX, gridY))
      cell.on('pointerout', () => onCellOut())
      cell.on('pointerdown', (event: PIXI.FederatedPointerEvent) => {
        event.stopPropagation()
        onCellClick(gridX, gridY)
      })
      
      gridContainer.addChild(cell)
      cellSprites[y][x] = cell
    }
  }
}

function setupInteraction() {
  if (!app || !app.stage) return
  
  hoverSprite = new PIXI.Graphics()
  hoverSprite.alpha = 0.5
  app.stage.addChild(hoverSprite)
  
  app.stage.interactive = true
  app.stage.hitArea = app.screen
}

function onCellHover(x: number, y: number) {
  if (!gameStore.currentBuildingType || !hoverSprite) return
  
  const config = gameStore.buildingConfigs[gameStore.currentBuildingType]
  const isOccupied = gameStore.isCellOccupied(x, y)
  const canAfford = gameStore.gold >= config.cost
  
  hoverSprite.clear()
  hoverSprite.beginFill(isOccupied || !canAfford ? 0xFF0000 : 0x00FF00)
  hoverSprite.drawRect(0, 0, CELL_SIZE, CELL_SIZE)
  hoverSprite.endFill()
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
  if (gameStore.currentBuildingType) {
    const success = gameStore.placeBuilding(x, y, gameStore.currentBuildingType)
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
  
  const color = parseInt(config.color.replace('#', ''), 16)
  const padding = 4
  const size = CELL_SIZE - padding * 2
  
  graphics.beginFill(color)
  graphics.drawRoundedRect(padding, padding, size, size, 8)
  graphics.endFill()
  
  graphics.lineStyle(3, 0xffffff, 0.8)
  graphics.drawRoundedRect(padding, padding, size, size, 8)
  
  const iconText = getBuildingIcon(building.type)
  const text = new PIXI.Text(iconText, {
    fontSize: 24,
    fill: 0xffffff,
    fontWeight: 'bold',
  })
  text.anchor.set(0.5)
  text.x = CELL_SIZE / 2
  text.y = CELL_SIZE / 2 - 8
  graphics.addChild(text)
  
  if (building.level > 1) {
    const levelText = new PIXI.Text(`Lv.${building.level}`, {
      fontSize: 12,
      fill: 0xffffff,
      fontWeight: 'bold',
    })
    levelText.anchor.set(0.5)
    levelText.x = CELL_SIZE / 2
    levelText.y = CELL_SIZE - 15
    graphics.addChild(levelText)
  }
  
  graphics.x = building.position.x * CELL_SIZE
  graphics.y = building.position.y * CELL_SIZE
  
  graphics.interactive = true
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
  (started) => {
    if (started && !app) {
      initPixi()
    }
  }
)

onMounted(() => {
  if (gameStore.isGameStarted) {
    initPixi()
  }
})

onUnmounted(() => {
  if (app) {
    app.destroy(true)
    app = null
  }
})
</script>

<style scoped>
.game-canvas-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  background: rgba(0, 0, 0, 0.1);
  border-radius: 15px;
}

.game-canvas {
  border-radius: 10px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  cursor: pointer;
}
</style>
