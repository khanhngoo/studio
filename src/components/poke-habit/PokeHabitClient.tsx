"use client";

import { useState } from 'react';
import type { PlayerState, Task, Encounter, BattleOutcome, PlayerPokemon } from '@/lib/types';
import { POKEMON_DATA, STARTER_POKEMON_IDS, WILD_POKEMON_IDS, createPlayerPokemon, getXpForNextLevel } from '@/lib/constants';
import useLocalStorageState from '@/hooks/use-local-storage-state';
import StarterSelection from './StarterSelection';
import PlayerProfile from './PlayerProfile';
import TaskList from './TaskList';
import TaskForm from './TaskForm';
import { Button } from '@/components/ui/button';
import { Coins, ShoppingBag } from 'lucide-react';
import ShopModal from './ShopModal';
import EncounterModal from './EncounterModal';
import BattleResultModal from './BattleResultModal';
import { calculateBattleOutcome } from '@/ai/flows/calculate-battle-outcome';
import { useToast } from '@/hooks/use-toast';

const INITIAL_PLAYER_STATE: PlayerState = {
  hasChosenStarter: false,
  equippedPokemon: null,
  coins: 500,
  inventory: {
    pokeball: 5,
    greatball: 0,
    ultraball: 0,
    masterball: 0,
    potion: 1,
  },
  capturedPokemonIds: [],
};

export default function PokeHabitClient() {
  const [playerState, setPlayerState] = useLocalStorageState<PlayerState>('pokehabit_player_state', INITIAL_PLAYER_STATE);
  const [tasks, setTasks] = useLocalStorageState<Task[]>('pokehabit_tasks', []);
  const [shopOpen, setShopOpen] = useState(false);
  const [encounter, setEncounter] = useState<Encounter | null>(null);
  const [battleOutcome, setBattleOutcome] = useState<BattleOutcome | null>(null);
  const { toast } = useToast();

  const handleSelectStarter = (pokemonId: number) => {
    const starterPokemon = createPlayerPokemon(pokemonId);
    setPlayerState(prev => ({
      ...prev,
      hasChosenStarter: true,
      equippedPokemon: starterPokemon,
      capturedPokemonIds: [pokemonId],
    }));
  };
  
  const handleAddTask = (title: string, difficulty: 'Easy' | 'Medium' | 'Hard', dueDate: Date) => {
    const randomWildPokemonId = WILD_POKEMON_IDS[Math.floor(Math.random() * WILD_POKEMON_IDS.length)];
    const newTask: Task = {
      id: crypto.randomUUID(),
      title,
      difficulty,
      dueDate,
      completed: false,
      pokemonId: randomWildPokemonId,
    };
    setTasks(prev => [...prev, newTask]);
  };

  const handleCompleteTask = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    setTasks(tasks.map(t => t.id === taskId ? { ...t, completed: true } : t));
    const wildPokemon = POKEMON_DATA[task.pokemonId];
    setEncounter({ task, pokemon: wildPokemon });
  };
  
  const handleDeleteTask = (taskId: string) => {
    setTasks(tasks.filter(t => t.id !== taskId));
  }

  const handleFight = async () => {
    if (!encounter || !playerState.equippedPokemon) return;

    const { pokemon } = encounter;
    const { equippedPokemon } = playerState;

    toast({ title: 'Battle in progress...', description: 'Calculating outcome...' });
    const result = await calculateBattleOutcome({
      equippedPokemonPower: equippedPokemon.power,
      wildPokemonPower: pokemon.basePower,
      wildPokemonStarRating: pokemon.starRating,
    });
    
    let log = '';
    if (result.battleResult === 'win') {
      log = `You won! Gained ${result.coinsEarned} coins and ${result.experienceGained} XP.`;
      
      setPlayerState(prev => {
        if (!prev.equippedPokemon) return prev;
        
        let { level, currentXp, xpToNextLevel, power } = prev.equippedPokemon;
        currentXp += result.experienceGained;

        let levelUpLog = '';
        while (currentXp >= xpToNextLevel) {
          level++;
          currentXp -= xpToNextLevel;
          xpToNextLevel = getXpForNextLevel(level);
          power += Math.floor(Math.random() * 3) + 1; // Power increases on level up
          levelUpLog += ` Your Pokémon grew to level ${level}!`;
        }

        toast({ title: "Victory!", description: `You defeated the wild ${pokemon.name}! ${levelUpLog}` });

        const updatedPokemon: PlayerPokemon = { ...prev.equippedPokemon, level, currentXp, xpToNextLevel, power };
        
        // Evolution
        if (updatedPokemon.evolvesAt && updatedPokemon.level >= updatedPokemon.evolvesAt && updatedPokemon.evolvesTo) {
          const evolvedBase = POKEMON_DATA[updatedPokemon.evolvesTo];
          toast({ title: "What's happening?!", description: `${updatedPokemon.name} is evolving!` });
          
          const evolvedPokemon = {
            ...createPlayerPokemon(evolvedBase.id),
            level: updatedPokemon.level,
            currentXp: updatedPokemon.currentXp,
            power: updatedPokemon.power + 10, // Evolution power boost
          };
          return { ...prev, coins: prev.coins + result.coinsEarned, equippedPokemon: evolvedPokemon };
        }

        return { ...prev, coins: prev.coins + result.coinsEarned, equippedPokemon: updatedPokemon };
      });

    } else if (result.battleResult === 'lose') {
      const coinsLost = Math.min(playerState.coins, Math.floor(pokemon.basePower / 2));
      log = `You lost... You dropped ${coinsLost} coins.`;
      setPlayerState(prev => ({ ...prev, coins: prev.coins - coinsLost }));
      toast({ title: "Defeat!", description: `The wild ${pokemon.name} was too strong!`, variant: 'destructive'});
    } else {
      log = `It's a draw. The wild ${pokemon.name} fled.`;
      toast({ title: "A Draw!", description: `The wild ${pokemon.name} fled the battle.`});
    }

    setBattleOutcome({ ...result, outcome: result.battleResult as 'win'|'lose'|'draw', log });
    setEncounter(null);
  };
  
  const handleCapture = (ball: 'pokeball' | 'greatball' | 'ultraball' | 'masterball') => {
    if (!encounter || !playerState.inventory[ball]) return;

    const { pokemon } = encounter;
    setPlayerState(prev => ({ ...prev, inventory: { ...prev.inventory, [ball]: prev.inventory[ball] - 1 } }));
    
    // Simplified capture formula
    const captureRate = (pokemon.basePower / 10) * (pokemon.starRating); // Higher power/stars = harder to catch
    const ballMultiplier = { pokeball: 1, greatball: 1.5, ultraball: 2, masterball: 255 }[ball];
    const chance = Math.max(1, (255 - captureRate) * ballMultiplier / 255);

    if (Math.random() < chance) {
      toast({ title: 'Gotcha!', description: `${pokemon.name} was caught!` });
      setPlayerState(prev => ({ ...prev, capturedPokemonIds: [...prev.capturedPokemonIds, pokemon.id] }));
    } else {
      toast({ title: 'Oh no!', description: `The ${pokemon.name} broke free!`, variant: 'destructive' });
    }
    setEncounter(null);
  };

  const handleRun = () => {
    toast({ title: 'You ran away safely.' });
    setEncounter(null);
  };

  if (!playerState.hasChosenStarter) {
    return <StarterSelection onSelectStarter={handleSelectStarter} />;
  }
  
  const { equippedPokemon, coins } = playerState;

  return (
    <div className="max-w-7xl mx-auto">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-4xl font-bold font-headline text-slate-800">PokeHabit</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-lg font-bold text-slate-700">
            <Coins className="text-yellow-500" />
            {coins}
          </div>
          <Button onClick={() => setShopOpen(true)} className="border-2 border-b-4 border-slate-800 active:border-b-2">
            <ShoppingBag className="mr-2" /> Shop
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <aside className="lg:col-span-1 space-y-8">
          {equippedPokemon && <PlayerProfile pokemon={equippedPokemon} />}
          <TaskForm onAddTask={handleAddTask} />
        </aside>
        <div className="lg:col-span-2">
          <TaskList tasks={tasks} onCompleteTask={handleCompleteTask} onDeleteTask={handleDeleteTask} />
        </div>
      </div>
      
      <ShopModal isOpen={shopOpen} onClose={() => setShopOpen(false)} playerState={playerState} setPlayerState={setPlayerState} />
      {encounter && <EncounterModal encounter={encounter} onFight={handleFight} onCapture={handleCapture} onRun={handleRun} inventory={playerState.inventory} />}
      {battleOutcome && <BattleResultModal result={battleOutcome} onClose={() => setBattleOutcome(null)} />}
    </div>
  );
}
