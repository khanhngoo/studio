export type PokemonType = 'Fire' | 'Water' | 'Grass' | 'Normal' | 'Electric' | 'Bug' | 'Poison';

export interface Pokemon {
  id: number;
  name: string;
  type: PokemonType[];
  sprite: string;
  basePower: number;
  starRating: 1 | 2 | 3 | 4 | 5;
}

export interface PlayerPokemon {
  id: number;
  name: string;
  type: PokemonType[];
  sprite: string;
  level: number;
  currentXp: number;
  xpToNextLevel: number;
  power: number;
  evolvesAt?: number;
  evolvesTo?: number;
}

export interface Task {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  dueDate: Date;
  completed: boolean;
  pokemonId: number;
}

export type ItemId = 'pokeball' | 'greatball' | 'ultraball' | 'masterball' | 'potion';

export interface ShopItem {
  id: ItemId;
  name: string;
  price: number;
  description: string;
  rate?: number;
}

export type Inventory = Record<ItemId, number>;

export interface PlayerState {
  hasChosenStarter: boolean;
  equippedPokemon: PlayerPokemon | null;
  coins: number;
  inventory: Inventory;
  capturedPokemonIds: number[];
}

export type Encounter = {
  task: Task;
  pokemon: Pokemon;
}

export type BattleOutcome = {
    battleResult: 'win' | 'lose' | 'draw';
    coinsEarned: number;
    experienceGained: number;
    log: string;
};
