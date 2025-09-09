"use client";

import Image from 'next/image';
import type { PlayerPokemon } from '@/lib/types';
import { Progress } from '@/components/ui/progress';
import { PixelatedCard } from './PixelatedCard';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { POKEMON_TYPE_COLORS } from '@/lib/constants';

interface PlayerProfileProps {
  pokemon: PlayerPokemon;
}

export default function PlayerProfile({ pokemon }: PlayerProfileProps) {
  const xpPercentage = (pokemon.currentXp / pokemon.xpToNextLevel) * 100;

  return (
    <PixelatedCard className="p-4">
      <div className="flex items-center gap-4">
        <div className="bg-white/50 border-2 border-slate-600 rounded p-1">
          <Image src={pokemon.sprite} alt={pokemon.name} width={96} height={96} unoptimized />
        </div>
        <div className="flex-1">
          <div className="flex justify-between items-baseline">
            <h2 className="text-2xl font-bold">{pokemon.name}</h2>
            <span className="font-bold text-lg">Lv. {pokemon.level}</span>
          </div>
          <div className="flex gap-1 my-1">
            {pokemon.type.map(t => (
                <Badge key={t} className={cn("text-xs", POKEMON_TYPE_COLORS[t])}>{t}</Badge>
            ))}
          </div>
          <div className="mt-2">
            <div className="flex justify-between text-xs font-mono text-slate-600 mb-1">
              <span>XP</span>
              <span>{pokemon.currentXp} / {pokemon.xpToNextLevel}</span>
            </div>
            <Progress value={xpPercentage} className="h-4 border-2 border-slate-700 bg-slate-300" />
          </div>
        </div>
      </div>
    </PixelatedCard>
  );
}
