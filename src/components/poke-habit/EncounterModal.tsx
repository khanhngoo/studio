"use client";

import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Encounter, Inventory, ItemId } from '@/lib/types';
import { POKEMON_TYPE_COLORS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { Star, Shield, Zap, X } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface EncounterModalProps {
  encounter: Encounter;
  inventory: Inventory;
  onFight: () => void;
  onCapture: (ball: ItemId) => void;
  onRun: () => void;
}

export default function EncounterModal({ encounter, inventory, onFight, onCapture, onRun }: EncounterModalProps) {
  const { pokemon } = encounter;
  const pokeballs = [
    { id: 'pokeball', name: 'Pokéball' },
    { id: 'greatball', name: 'Great Ball' },
    { id: 'ultraball', name: 'Ultra Ball' },
    { id: 'masterball', name: 'Master Ball' },
  ].filter(ball => inventory[ball.id as ItemId] > 0);

  return (
    <Dialog open={!!encounter} onOpenChange={(open) => !open && onRun()}>
      <DialogContent className="max-w-md border-4 border-slate-800 shadow-[8px_8px_0px_rgba(30,41,59,0.8)] text-center">
        <DialogHeader>
          <DialogTitle className="font-headline text-3xl">A wild {pokemon.name} appeared!</DialogTitle>
          <DialogDescription>You completed the habit: "{encounter.task.title}"</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center">
          <div className="bg-white/50 border-2 border-slate-600 rounded p-2 my-4">
            <Image src={pokemon.sprite} alt={pokemon.name} width={128} height={128} unoptimized />
          </div>
          <div className="flex items-center gap-4 text-sm text-slate-600 mb-4">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={cn("w-5 h-5", i < pokemon.starRating ? "text-yellow-400 fill-yellow-400" : "text-slate-400")} />
              ))}
            </div>
            <div className="flex gap-1">
              {pokemon.type.map(t => (
                <Badge key={t} className={cn("text-sm", POKEMON_TYPE_COLORS[t])}>{t}</Badge>
              ))}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Button onClick={onFight} variant="destructive" className="py-6 text-lg border-2 border-b-4 border-red-900 active:border-b-2">
            <Shield className="mr-2" /> Fight
          </Button>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="secondary" className="py-6 text-lg border-2 border-b-4 border-slate-600 active:border-b-2">
                <Zap className="mr-2" /> Capture
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-56 p-2">
              <div className="space-y-2">
                 {pokeballs.length > 0 ? pokeballs.map(ball => (
                   <Button key={ball.id} onClick={() => onCapture(ball.id as ItemId)} className="w-full justify-between">
                     {ball.name} <span>{inventory[ball.id as ItemId]}</span>
                   </Button>
                 )) : <p className="text-center text-sm text-muted-foreground">No Pokéballs!</p>}
              </div>
            </PopoverContent>
          </Popover>

          <Button onClick={onRun} variant="outline" className="py-6 text-lg border-2 border-b-4 border-slate-500 active:border-b-2">
            <X className="mr-2" /> Run
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
