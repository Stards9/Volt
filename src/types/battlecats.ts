export type CatRarity =
  | 'Normal'
  | 'Special'
  | 'Rare'
  | 'Super Rare'
  | 'Uber Super Rare'
  | 'Legend Rare';

export type EnemyTrait =
  | 'Red'
  | 'Floating'
  | 'Black'
  | 'Metal'
  | 'Traitless'
  | 'Angel'
  | 'Alien'
  | 'Zombie'
  | 'Relic'
  | 'Aku';

export type CatAbility =
  | 'Area Attack'
  | 'Long Distance'
  | 'Multi-Hit'
  | 'Wave Attack'
  | 'Surge Attack'
  | 'Critical Hit'
  | 'Barrier Breaker'
  | 'Shield Piercing'
  | 'Warp Blocker'
  | 'Curse Immunity'
  | 'Savage Blow'
  | 'Strengthen'
  | 'Survive Lethal Strike'
  | 'Strong vs Red'
  | 'Strong vs Floating'
  | 'Strong vs Black'
  | 'Strong vs Metal'
  | 'Strong vs Angel'
  | 'Strong vs Alien'
  | 'Strong vs Zombie'
  | 'Strong vs Relic'
  | 'Strong vs Aku'
  | 'Resistant vs Red'
  | 'Resistant vs Floating'
  | 'Resistant vs Black'
  | 'Resistant vs Metal'
  | 'Resistant vs Angel'
  | 'Resistant vs Alien'
  | 'Resistant vs Zombie'
  | 'Resistant vs Relic'
  | 'Resistant vs Aku'
  | 'Knockback vs Red'
  | 'Knockback vs Floating'
  | 'Knockback vs Black'
  | 'Knockback vs Angel'
  | 'Knockback vs Alien'
  | 'Knockback vs Zombie'
  | 'Knockback vs Relic'
  | 'Knockback vs Aku'
  | 'Freeze vs Red'
  | 'Freeze vs Floating'
  | 'Freeze vs Black'
  | 'Freeze vs Angel'
  | 'Freeze vs Alien'
  | 'Freeze vs Zombie'
  | 'Freeze vs Relic'
  | 'Freeze vs Aku'
  | 'Slow vs Red'
  | 'Slow vs Floating'
  | 'Slow vs Black'
  | 'Slow vs Metal'
  | 'Slow vs Angel'
  | 'Slow vs Alien'
  | 'Slow vs Zombie'
  | 'Slow vs Relic'
  | 'Slow vs Aku'
  | 'Weaken vs Red'
  | 'Weaken vs Floating'
  | 'Weaken vs Black'
  | 'Weaken vs Metal'
  | 'Weaken vs Angel'
  | 'Weaken vs Alien'
  | 'Weaken vs Zombie'
  | 'Weaken vs Relic'
  | 'Weaken vs Aku';

export const ALL_CAT_ABILITIES: CatAbility[] = [
  'Area Attack', 'Long Distance', 'Multi-Hit', 'Wave Attack', 'Surge Attack',
  'Critical Hit', 'Barrier Breaker', 'Shield Piercing', 'Warp Blocker',
  'Curse Immunity', 'Savage Blow', 'Strengthen', 'Survive Lethal Strike',
  'Strong vs Red', 'Strong vs Floating', 'Strong vs Black', 'Strong vs Metal',
  'Strong vs Angel', 'Strong vs Alien', 'Strong vs Zombie', 'Strong vs Relic', 'Strong vs Aku',
  'Resistant vs Red', 'Resistant vs Floating', 'Resistant vs Black', 'Resistant vs Metal',
  'Resistant vs Angel', 'Resistant vs Alien', 'Resistant vs Zombie', 'Resistant vs Relic', 'Resistant vs Aku',
  'Knockback vs Red', 'Knockback vs Floating', 'Knockback vs Black',
  'Knockback vs Angel', 'Knockback vs Alien', 'Knockback vs Zombie', 'Knockback vs Relic', 'Knockback vs Aku',
  'Freeze vs Red', 'Freeze vs Floating', 'Freeze vs Black',
  'Freeze vs Angel', 'Freeze vs Alien', 'Freeze vs Zombie', 'Freeze vs Relic', 'Freeze vs Aku',
  'Slow vs Red', 'Slow vs Floating', 'Slow vs Black', 'Slow vs Metal',
  'Slow vs Angel', 'Slow vs Alien', 'Slow vs Zombie', 'Slow vs Relic', 'Slow vs Aku',
  'Weaken vs Red', 'Weaken vs Floating', 'Weaken vs Black', 'Weaken vs Metal',
  'Weaken vs Angel', 'Weaken vs Alien', 'Weaken vs Zombie', 'Weaken vs Relic', 'Weaken vs Aku',
];

export const ALL_TRAITS: EnemyTrait[] = [
  'Red', 'Floating', 'Black', 'Metal', 'Traitless',
  'Angel', 'Alien', 'Zombie', 'Relic', 'Aku',
];

export const ALL_RARITIES: CatRarity[] = [
  'Normal', 'Special', 'Rare', 'Super Rare', 'Uber Super Rare', 'Legend Rare',
];

export interface CatForm {
  formName: string;
  hp: number;
  attack: number;
  range: number;
  speed: number;
  cost: number;
  rechargeTime: number;
  attackFrequency: number;
  abilities: CatAbility[];
}

export interface Cat {
  id: string;
  catId: number;
  name: string;
  rarity: CatRarity;
  maxLevel: number;
  targetTraits: EnemyTrait[];
  forms: CatForm[];
  unlockMethod: string;
  description: string;
}

export interface EnemyAbility {
  name: string;
  description: string;
}

export interface Enemy {
  id: string;
  enemyId: number;
  name: string;
  hp: number;
  attack: number;
  range: number;
  speed: number;
  knockbackCount: number;
  traits: EnemyTrait[];
  abilities: string[];
  isBoss: boolean;
  description: string;
}

export type StageType =
  | 'Empire of Cats'
  | 'Into the Future'
  | 'Cats of the Cosmos'
  | 'Stories of Legend'
  | 'Uncanny Legends'
  | 'Zero Legends'
  | 'Event'
  | 'Collaboration'
  | 'Advent'
  | 'Catclaw Dojo';

export const ALL_STAGE_TYPES: StageType[] = [
  'Empire of Cats', 'Into the Future', 'Cats of the Cosmos',
  'Stories of Legend', 'Uncanny Legends', 'Zero Legends',
  'Event', 'Collaboration', 'Advent', 'Catclaw Dojo',
];

export interface StageEnemy {
  enemyId: string;
  count: number;
  startFrame: number;
  spawnInterval: number;
  isBoss: boolean;
}

export interface StageReward {
  item: string;
  amount: number;
  dropRate: number;
}

export interface Stage {
  id: string;
  stageId: number;
  name: string;
  chapter: string;
  stageType: StageType;
  energyCost: number;
  maxCatCost: number;
  startingMoney: number;
  castleHp: number;
  enemies: StageEnemy[];
  rewards: StageReward[];
  isTicketStage: boolean;
  isXpStage: boolean;
}

export type ItemType = 'Currency' | 'Upgrade Material' | 'Capsule' | 'Ticket' | 'Battle Item' | 'Special';

export const ALL_ITEM_TYPES: ItemType[] = [
  'Currency', 'Upgrade Material', 'Capsule', 'Ticket', 'Battle Item', 'Special',
];

export interface Item {
  id: string;
  name: string;
  type: ItemType;
  amount: number;
  maxStack: number;
  description: string;
  iconColor: string;
}

export interface GameSettings {
  playerName: string;
  playerLevel: number;
  catFood: number;
  xp: number;
  tickets: {
    normal: number;
    rare: number;
    platinum: number;
    legend: number;
  };
  catPowerLevel: number;
  workerCatLevel: number;
  researchLevel: number;
  accountingLevel: number;
  upgradeStorageLevel: number;
  monumentsCollected: number;
  totalBattlesWon: number;
}

export interface GameData {
  cats: Cat[];
  enemies: Enemy[];
  stages: Stage[];
  items: Item[];
  settings: GameSettings;
}
