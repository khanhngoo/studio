"use client";

import { useState } from 'react';
import type { PlayerState, Task, Encounter, BattleOutcome, PlayerPokemon, ItemId, TaskDifficulty } from '@/lib/types';
import { POKEMON_DATA, WILD_POKEMON_IDS, createPlayerPokemon, getXpForNextLevel, MAX_PARTY_SIZE } from '@/lib/constants';
import useLocalStorageState from '@/hooks/use-local-storage-state';
import StarterSelection from './StarterSelection';
import PlayerProfile from './PlayerProfile';
import TaskList from './TaskList';
import TaskForm from './TaskForm';
import { Button } from '@/components/ui/button';
import { Coins, ShoppingBag, User, BookOpenCheck } from 'lucide-react';
import ShopModal from './ShopModal';
import EncounterModal from './EncounterModal';
import BattleResultModal from './BattleResultModal';
import { calculateBattleOutcome } from '@/ai/flows/calculate-battle-outcome';
import { useToast } from '@/hooks/use-toast';
import PokedexModal from './PokedexModal';
import AchievementsModal from './AchievementsModal';
import CharacterSelection from './CharacterSelection';


const INITIAL_PLAYER_STATE: PlayerState = {
  hasChosenStarter: false,
  hasCreatedCharacter: false,
  name: '',
  avatar: '',
  equippedPokemonId: null,
  party: [],
  pc: [],
  coins: 500,
  inventory: {
    pokeball: 5,
    greatball: 0,
    ultraball: 0,
    masterball: 0,
    potion: 1,
  },
  stats: {
    pokemonsCaptured: 0,
    uniquePokemonsCaptured: 0,
    battlesWon: 0,
    totalCoinsEarned: 0,
    tasksCompleted: 0,
    encountersByRating: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  }
};

export default function PokeHabitClient() {
  const [playerState, setPlayerState] = useLocalStorageState<PlayerState>('pokehabit_player_state_v3', INITIAL_PLAYER_STATE);
  const [tasks, setTasks] = useLocalStorageState<Task[]>('pokehabit_tasks', []);
  const [shopOpen, setShopOpen] = useState(false);
  const [pokedexOpen, setPokedexOpen] = useState(false);
  const [achievementsOpen, setAchievementsOpen] = useState(false);
  const [encounter, setEncounter] = useState<Encounter | null>(null);
  const [battleOutcome, setBattleOutcome] = useState<BattleOutcome | null>(null);
  const { toast } = useToast();
  
  const handleSelectCharacter = (avatar: string, name: string) => {
    setPlayerState(prev => ({ ...prev, avatar, name, hasCreatedCharacter: true }));
  }

  const handleSelectStarter = (pokemonId: number) => {
    const starterPokemon = createPlayerPokemon(pokemonId);
    setPlayerState(prev => ({
      ...prev,
      hasChosenStarter: true,
      party: [starterPokemon],
      equippedPokemonId: starterPokemon.instanceId,
      stats: {
        ...prev.stats,
        pokemonsCaptured: 1,
        uniquePokemonsCaptured: 1,
      }
    }));
  };
  
  const handleAddTask = (title: string, difficulty: TaskDifficulty, dueDate: Date) => {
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
    
    setPlayerState(prev => ({
        ...prev,
        stats: {
            ...prev.stats,
            tasksCompleted: prev.stats.tasksCompleted + 1,
            encountersByRating: {
                ...prev.stats.encountersByRating,
                [wildPokemon.starRating]: (prev.stats.encountersByRating[wildPokemon.starRating] || 0) + 1,
            }
        }
    }));
  };
  
  const handleDeleteTask = (taskId: string) => {
    setTasks(tasks.filter(t => t.id !== taskId));
  }

  const handleFight = async () => {
    if (!encounter || !playerState.equippedPokemonId) return;

    const { pokemon: wildPokemon, task } = encounter;
    const equippedPokemon = playerState.party.find(p => p.instanceId === playerState.equippedPokemonId);
    if (!equippedPokemon) return;


    toast({ title: 'Battle in progress...', description: 'Calculating outcome...' });
    
    let result = await calculateBattleOutcome({
      equippedPokemonPower: equippedPokemon.power,
      wildPokemonPower: wildPokemon.basePower,
      wildPokemonStarRating: wildPokemon.starRating,
    });

    if (task.difficulty === 'Extreme') {
      result.experienceGained = 9999;
    }
    
    let log = '';
    if (result.battleResult === 'win') {
      log = `You won! Gained ${result.coinsEarned} coins and ${result.experienceGained} XP.`;
      
      setPlayerState(prev => {
        const currentPokemonIndex = prev.party.findIndex(p => p.instanceId === prev.equippedPokemonId);
        if (currentPokemonIndex === -1) return prev;
        const currentPokemon = prev.party[currentPokemonIndex];
        
        let { level, currentXp, xpToNextLevel, power } = currentPokemon;
        currentXp += result.experienceGained;

        let levelUpLog = '';
        while (currentXp >= xpToNextLevel) {
          level++;
          currentXp -= xpToNextLevel;
          xpToNextLevel = getXpForNextLevel(level);
          power += Math.floor(Math.random() * 3) + 1; // Power increases on level up
          levelUpLog += ` Your Pokémon grew to level ${level}!`;
        }

        toast({ title: "Victory!", description: `You defeated the wild ${wildPokemon.name}! ${levelUpLog}` });

        let updatedPokemon: PlayerPokemon = { ...currentPokemon, level, currentXp, xpToNextLevel, power };
        const newParty = [...prev.party];
        
        // Evolution
        if (updatedPokemon.evolvesAt && updatedPokemon.level >= updatedPokemon.evolvesAt && updatedPokemon.evolvesTo) {
          const evolvedBase = POKEMON_DATA[updatedPokemon.evolvesTo];
          toast({ title: "What's happening?!", description: `${updatedPokemon.name} is evolving!` });
          
          const evolvedPokemon = {
            ...createPlayerPokemon(evolvedBase.id),
            instanceId: updatedPokemon.instanceId, // Keep same instance ID
            level: updatedPokemon.level,
            currentXp: updatedPokemon.currentXp,
            power: updatedPokemon.power + 10, // Evolution power boost
          };
          updatedPokemon = evolvedPokemon;
        }

        newParty[currentPokemonIndex] = updatedPokemon;

        return { 
          ...prev, 
          coins: prev.coins + result.coinsEarned,
          party: newParty,
          stats: {
            ...prev.stats,
            battlesWon: prev.stats.battlesWon + 1,
            totalCoinsEarned: prev.stats.totalCoinsEarned + result.coinsEarned,
          }
        };
      });

    } else if (result.battleResult === 'lose') {
      const coinsLost = Math.min(playerState.coins, Math.floor(wildPokemon.basePower / 2));
      log = `You lost... You dropped ${coinsLost} coins.`;
      setPlayerState(prev => ({ ...prev, coins: prev.coins - coinsLost }));
      toast({ title: "Defeat!", description: `The wild ${wildPokemon.name} was too strong!`, variant: 'destructive'});
    } else {
      log = `It's a draw. The wild ${wildPokemon.name} fled.`;
      toast({ title: "A Draw!", description: `The wild ${wildPokemon.name} fled the battle.`});
    }

    setBattleOutcome({ outcome: result.battleResult as 'win'|'lose'|'draw', log, ...result });
    setEncounter(null);
  };
  
  const handleCapture = (ball: ItemId) => {
    if (!encounter || !playerState.inventory[ball]) return;

    const { pokemon } = encounter;
    setPlayerState(prev => ({ ...prev, inventory: { ...prev.inventory, [ball]: prev.inventory[ball] - 1 } }));
    
    const captureRate = (pokemon.basePower / 10) * (pokemon.starRating);
    const ballMultiplier = { pokeball: 1, greatball: 1.5, ultraball: 2, masterball: 255 }[ball as 'pokeball' | 'greatball' | 'ultraball' | 'masterball'];
    const chance = Math.max(1, (255 - captureRate) * ballMultiplier / 255);

    if (Math.random() < chance) {
      toast({ title: 'Gotcha!', description: `${pokemon.name} was caught!` });
      const newPokemon = createPlayerPokemon(pokemon.id, ball);
      
      setPlayerState(prev => {
        const isNewSpecies = !([...prev.party, ...prev.pc].some(p => p.id === pokemon.id));
        const destination = prev.party.length < MAX_PARTY_SIZE ? 'party' : 'pc';
        
        toast({ title: `${newPokemon.name} was sent to the ${destination.toUpperCase()}!` });

        return {
          ...prev,
          party: destination === 'party' ? [...prev.party, newPokemon] : prev.party,
          pc: destination === 'pc' ? [...prev.pc, newPokemon] : prev.pc,
          stats: {
            ...prev.stats,
            pokemonsCaptured: prev.stats.pokemonsCaptured + 1,
            uniquePokemonsCaptured: prev.stats.uniquePokemonsCaptured + (isNewSpecies ? 1 : 0),
          }
        }
      });

    } else {
      toast({ title: 'Oh no!', description: `The ${pokemon.name} broke free!`, variant: 'destructive' });
    }
    setEncounter(null);
  };

  const handleRun = () => {
    toast({ title: 'You ran away safely.' });
    setEncounter(null);
  };

  const handleEquipPokemon = (instanceId: string) => {
    setPlayerState(prev => ({...prev, equippedPokemonId: instanceId}));
    toast({ title: 'Pokémon Switched!', description: 'Your new partner is ready for battle.' });
  }

  const handleStorageAction = (instanceId: string, action: 'store' | 'retrieve') => {
    setPlayerState(prev => {
      if (action === 'store') {
        const pokemonToStore = prev.party.find(p => p.instanceId === instanceId);
        if (!pokemonToStore || prev.party.length <= 1) {
          toast({ variant: 'destructive', title: "Cannot store last Pokémon in party." });
          return prev;
        }
        if (instanceId === prev.equippedPokemonId) {
            toast({ variant: 'destructive', title: "Cannot store equipped Pokémon."});
            return prev;
        }
        const newParty = prev.party.filter(p => p.instanceId !== instanceId);
        const newPc = [...prev.pc, pokemonToStore];
        toast({ title: `${pokemonToStore.name} sent to PC.` });
        return { ...prev, party: newParty, pc: newPc };
      } else { // retrieve
        if (prev.party.length >= MAX_PARTY_SIZE) {
          toast({ variant: 'destructive', title: "Your party is full!" });
          return prev;
        }
        const pokemonToRetrieve = prev.pc.find(p => p.instanceId === instanceId);
        if (!pokemonToRetrieve) return prev;
        
        const newPc = prev.pc.filter(p => p.instanceId !== instanceId);
        const newParty = [...prev.party, pokemonToRetrieve];
        toast({ title: `${pokemonToRetrieve.name} added to party.` });
        return { ...prev, party: newParty, pc: newPc };
      }
    });
  }

  if (!playerState.hasCreatedCharacter) {
      return <CharacterSelection onSelectCharacter={handleSelectCharacter} />;
  }
  
  if (!playerState.hasChosenStarter) {
    return <StarterSelection onSelectStarter={handleSelectStarter} />;
  }
  
  const equippedPokemon = playerState.party.find(p => p.instanceId === playerState.equippedPokemonId);
  const { coins, avatar, name } = playerState;

  return (
    <div className="max-w-7xl mx-auto">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-4xl font-bold font-headline text-slate-800">PokeHabit</h1>
        <div className="flex items-center gap-2 md:gap-4">
          <div className="flex items-center gap-2 text-lg font-bold text-slate-700">
            <Coins className="text-yellow-500" />
            {coins}
          </div>
          <Button onClick={() => setAchievementsOpen(true)} variant="outline" size="icon" className="border-2 border-b-4 border-slate-800 active:border-b-2">
            <User />
          </Button>
          <Button onClick={() => setPokedexOpen(true)} variant="outline" size="icon" className="border-2 border-b-4 border-slate-800 active:border-b-2">
            <BookOpenCheck />
          </Button>
          <Button onClick={() => setShopOpen(true)} className="border-2 border-b-4 border-slate-800 active:border-b-2">
            <ShoppingBag className="mr-2" /> Shop
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <aside className="lg:col-span-1 space-y-8">
          {equippedPokemon && <PlayerProfile pokemon={equippedPokemon} avatar={avatar} name={name} />}
          <TaskForm onAddTask={handleAddTask} />
        </aside>
        <div className="lg:col-span-2">
          <TaskList tasks={tasks} onCompleteTask={handleCompleteTask} onDeleteTask={handleDeleteTask} />
        </div>
      </div>
      
      <ShopModal isOpen={shopOpen} onClose={() => setShopOpen(false)} playerState={playerState} setPlayerState={setPlayerState} />
      {pokedexOpen && <PokedexModal isOpen={pokedexOpen} onClose={() => setPokedexOpen(false)} party={playerState.party} pc={playerState.pc} onEquip={handleEquipPokemon} onStorageAction={handleStorageAction} equippedId={playerState.equippedPokemonId} />}
      {achievementsOpen && <AchievementsModal isOpen={achievementsOpen} onClose={() => setAchievementsOpen(false)} playerState={playerState} />}
      {encounter && <EncounterModal encounter={encounter} onFight={handleFight} onCapture={handleCapture} onRun={handleRun} inventory={playerState.inventory} />}
      {battleOutcome && <BattleResultModal result={battleOutcome} onClose={() => setBattleOutcome(null)} />}
    </div>
  );
}
