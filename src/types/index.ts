export interface Position {
  x: number
  y: number
}

export interface Building {
  id: string
  type: BuildingType
  position: Position
  rotation: number
  level: number
  placedAt: number
}

export enum BuildingType {
  ROAD = 'road',
  RESIDENTIAL = 'residential',
  SHOP = 'shop',
  PARK = 'park',
  OFFICE = 'office',
  HOSPITAL = 'hospital',
  SCHOOL = 'school',
  FIRE_STATION = 'fireStation',
  POLICE_STATION = 'policeStation',
  INDUSTRIAL = 'industrial',
}

export interface BuildingConfig {
  type: BuildingType
  name: string
  description: string
  cost: number
  income: number
  satisfaction: number
  population: number
  unlockCost: number
  unlocked: boolean
  color: string
  upgradeCost: number[]
  maxLevel: number
  size: Position
}

export interface Task {
  id: string
  title: string
  description: string
  target: number
  current: number
  type: TaskType
  reward: number
  completed: boolean
  claimed: boolean
}

export enum TaskType {
  BUILD_COUNT = 'buildCount',
  POPULATION = 'population',
  SATISFACTION = 'satisfaction',
  GOLD_EARNED = 'goldEarned',
}

export interface GameState {
  gold: number
  population: number
  satisfaction: number
  totalGoldEarned: number
  buildings: Building[]
  currentBuildingType: BuildingType | null
  selectedBuilding: Building | null
  isGameStarted: boolean
  isGameOver: boolean
  gameTime: number
  undoStack: UndoAction[]
  tasks: Task[]
  buildingConfigs: Record<BuildingType, BuildingConfig>
}

export interface UndoAction {
  type: 'place' | 'remove' | 'upgrade'
  building: Building
  previousGold: number
}

export interface GridCell {
  x: number
  y: number
  building: Building | null
}

export interface GameStats {
  totalBuildings: number
  buildingsByType: Record<BuildingType, number>
  totalIncome: number
  totalExpenses: number
}
