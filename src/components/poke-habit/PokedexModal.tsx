"use client";

import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { PlayerPokemon } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CheckCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { POKEMON_TYPE_COLORS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { Progress } from '../ui/progress';

interface PokedexModalProps {
  isOpen: boolean;
  onClose: () => void;
  pokemons: PlayerPokemon[];
  onEquip: (instanceId: string) => void;
  equippedId: string | null;
}

export default function PokedexModal({ isOpen, onClose, pokemons, onEquip, equippedId }: PokedexModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl border-4 border-slate-800 shadow-[8px_8px_0px_rgba(30,41,59,0.8)]">
        <DialogHeader>
          <DialogTitle className="font-headline text-3xl">Pokedex</DialogTitle>
          <DialogDescription>View your captured Pokémon and switch your active partner.</DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-[60vh] -mx-6">
          <div className="px-6 space-y-3">
            {pokemons.sort((a,b) => a.id - b.id).map(pokemon => (
              <div key={pokemon.instanceId} className="flex items-center justify-between bg-card p-3 rounded-md border-2 border-slate-700">
                <div className="flex items-center gap-4">
                  <div className="bg-white/50 border border-slate-400 rounded p-1">
                    <Image src={pokemon.sprite} alt={pokemon.name} width={64} height={64} unoptimized />
                  </div>
                  <div className='w-48'>
                    <p className="font-bold text-lg">{pokemon.name} <span className="text-base font-medium">Lv. {pokemon.level}</span></p>
                    <div className="flex gap-1 my-1">
                      {pokemon.type.map(t => (
                        <Badge key={t} className={cn("text-xs", POKEMON_TYPE_COLORS[t])}>{t}</Badge>
                      ))}
                    </div>
                     <Progress value={(pokemon.currentXp / pokemon.xpToNextLevel) * 100} className="h-3 mt-2" />
                  </div>
                </div>
                {equippedId === pokemon.instanceId ? (
                  <Button disabled variant="secondary" className="gap-2">
                    <CheckCircle /> Equipped
                  </Button>
                ) : (
                  <Button onClick={() => onEquip(pokemon.instanceId)}>
                    Set as Partner
                  </Button>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
