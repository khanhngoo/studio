import type { Pokemon, ShopItem, PlayerPokemon, PokemonType, ItemId } from './types';

export const MAX_PARTY_SIZE = 6;

export const POKEMON_DATA: Record<number, Pokemon> = {
  1: { id: 1, name: 'Bulbasaur', type: ['Grass', 'Poison'], sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png', basePower: 45, starRating: 3 },
  4: { id: 4, name: 'Charmander', type: ['Fire'], sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/4.png', basePower: 52, starRating: 3 },
  7: { id: 7, name: 'Squirtle', type: ['Water'], sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/7.png', basePower: 48, starRating: 3 },
  2: { id: 2, name: 'Ivysaur', type: ['Grass', 'Poison'], sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/2.png', basePower: 60, starRating: 4 },
  5: { id: 5, name: 'Charmeleon', type: ['Fire'], sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/5.png', basePower: 64, starRating: 4 },
  8: { id: 8, name: 'Wartortle', type: ['Water'], sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/8.png', basePower: 63, starRating: 4 },
  10: { id: 10, name: 'Caterpie', type: ['Bug'], sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/10.png', basePower: 20, starRating: 1 },
  13: { id: 13, name: 'Weedle', type: ['Bug', 'Poison'], sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/13.png', basePower: 20, starRating: 1 },
  16: { id: 16, name: 'Pidgey', type: ['Normal'], sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/16.png', basePower: 25, starRating: 1 },
  19: { id: 19, name: 'Rattata', type: ['Normal'], sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/19.png', basePower: 22, starRating: 1 },
  25: { id: 25, name: 'Pikachu', type: ['Electric'], sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png', basePower: 55, starRating: 4 },
  39: { id: 39, name: 'Jigglypuff', type: ['Normal'], sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/39.png', basePower: 30, starRating: 2 },
};

export const PLAYER_AVATARS: Record<string, string> = {
  'boy': 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/trainer/ethan.png',
  'girl': 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/trainer/lyra.png'
}

export const ITEM_SPRITES: Record<ItemId, string> = {
    pokeball: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png',
    greatball: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/great-ball.png',
    ultraball: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/ultra-ball.png',
    masterball: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/master-ball.png',
    potion: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/potion.png',
}

export const STARTER_POKEMON_IDS = [1, 4, 7];

export const WILD_POKEMON_IDS = [10, 13, 16, 19, 25, 39];

export const SHOP_ITEMS: ShopItem[] = [
  { id: 'pokeball', name: 'Pokéball', price: 200, description: 'A device for capturing wild Pokémon.', rate: 1 },
  { id: 'greatball', name: 'Great Ball', price: 600, description: 'A good, high-performance Pokéball.', rate: 1.5 },
  { id: 'ultraball', name: 'Ultra Ball', price: 1200, description: 'An ultra-high-performance Pokéball.', rate: 2 },
  { id: 'masterball', name: 'Master Ball', price: 100000, description: 'The best Pokéball with a perfect capture rate.', rate: 255 },
  { id: 'potion', name: 'Potion', price: 300, description: 'Restores a little bit of your motivation.' },
];

export const getXpForNextLevel = (level: number) => {
  return Math.floor(Math.pow(level, 3) * 1.2);
};

export const createPlayerPokemon = (pokemonId: number, capturedIn: ItemId = 'pokeball'): PlayerPokemon => {
  const basePokemon = POKEMON_DATA[pokemonId];
  const level = 5;
  const power = basePokemon.basePower + level * 2;
  
  let evolvesAt: number | undefined;
  let evolvesTo: number | undefined;

  if (pokemonId === 1) { evolvesAt = 16; evolvesTo = 2; }
  if (pokemonId === 4) { evolvesAt = 16; evolvesTo = 5; }
  if (pokemonId === 7) { evolvesAt = 16; evolvesTo = 8; }

  return {
    ...basePokemon,
    instanceId: crypto.randomUUID(),
    level,
    currentXp: 0,
    xpToNextLevel: getXpForNextLevel(level),
    power,
    evolvesAt,
    evolvesTo,
    capturedIn,
  };
};

export const POKEMON_TYPE_COLORS: Record<PokemonType, string> = {
  Normal: 'bg-gray-400 text-white',
  Fire: 'bg-orange-500 text-white',
  Water: 'bg-blue-500 text-white',
  Grass: 'bg-green-500 text-white',
  Electric: 'bg-yellow-400 text-black',
  Bug: 'bg-lime-500 text-white',
  Poison: 'bg-purple-600 text-white',
};
