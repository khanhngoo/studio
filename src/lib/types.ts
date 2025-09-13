export type PokemonType = 'Fire' | 'Water' | 'Grass' | 'Normal' | 'Electric' | 'Bug' | 'Poison';

export interface Pokemon {
  id: number;
  name: string;
  type: PokemonType[];
  sprite: string;
  basePower: number;
  starRating: 1 | 2 | 3 | 4 | 5;
}

export type ItemId = 'pokeball' | 'greatball' | 'ultraball' | 'masterball' | 'potion';

export interface PlayerPokemon {
  instanceId: string; // Unique instance ID for this specific pokemon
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
  capturedIn: ItemId;
}

export type TaskDifficulty = 'Trivia' | 'Easy' | 'Medium' | 'Hard' | 'Extreme';

export interface Task {
  id: string;
  title: string;
  difficulty: TaskDifficulty;
  dueDate: Date;
  completed: boolean;
  pokemonId: number;
}

export interface ShopItem {
  id: ItemId;
  name: string;
  price: number;
  description: string;
  rate?: number;
}

export type Inventory = Record<ItemId, number>;

export interface PlayerStats {
  pokemonsCaptured: number;
  uniquePokemonsCaptured: number;
  battlesWon: number;
  totalCoinsEarned: number;
  tasksCompleted: number;
  encountersByRating: Record<number, number>;
}


export interface PlayerState {
  hasChosenStarter: boolean;
  hasCreatedCharacter: boolean;
  name: string;
  avatar: string;
  equippedPokemonId: string | null; // instanceId of the equipped pokemon
  party: PlayerPokemon[];
  pc: PlayerPokemon[];
  coins: number;
  inventory: Inventory;
  stats: PlayerStats;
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
