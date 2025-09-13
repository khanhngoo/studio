"use client";

import Image from 'next/image';
import { POKEMON_DATA, STARTER_POKEMON_IDS, POKEMON_TYPE_COLORS } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { PixelatedCard } from './PixelatedCard';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface StarterSelectionProps {
  onSelectStarter: (pokemonId: number) => void;
}

export default function StarterSelection({ onSelectStarter }: StarterSelectionProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center">
      <h1 className="text-5xl font-bold font-headline mb-4 text-slate-800">Choose Your Partner!</h1>
      <p className="text-xl text-slate-600 mb-10">This Pokémon will accompany you on your journey.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {STARTER_POKEMON_IDS.map(id => {
          const pokemon = POKEMON_DATA[id];
          return (
            <PixelatedCard key={id} className="p-6 flex flex-col items-center transition-transform hover:scale-105 hover:-translate-y-2">
              <h2 className="text-3xl font-bold mb-4">{pokemon.name}</h2>
              <Image src={pokemon.sprite} alt={pokemon.name} width={128} height={128} unoptimized className="mb-4" />
              <div className="flex gap-2 mb-6">
                {pokemon.type.map(t => (
                  <Badge key={t} className={cn("text-sm", POKEMON_TYPE_COLORS[t])}>{t}</Badge>
                ))}
              </div>
              <Button 
                onClick={() => onSelectStarter(id)} 
                className="w-full text-lg py-6 border-2 border-b-4 border-slate-800 active:border-b-2"
                variant="default"
              >
                Choose {pokemon.name}
              </Button>
            </PixelatedCard>
          );
        })}
      </div>
    </div>
  );
}
