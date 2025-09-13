"use client";

import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { PlayerPokemon } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CheckCircle, ArrowDownToLine, ArrowUpFromLine } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { POKEMON_TYPE_COLORS, ITEM_SPRITES, MAX_PARTY_SIZE } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { Progress } from '../ui/progress';
import { Separator } from '../ui/separator';

interface PokedexModalProps {
  isOpen: boolean;
  onClose: () => void;
  party: PlayerPokemon[];
  pc: PlayerPokemon[];
  onEquip: (instanceId: string) => void;
  onStorageAction: (instanceId: string, action: 'store' | 'retrieve') => void;
  equippedId: string | null;
}

const PartyPokemonCard = ({ pokemon, isEquipped, onEquip, onStore }: { pokemon: PlayerPokemon, isEquipped: boolean, onEquip: () => void, onStore: () => void }) => {
    return (
        <div className={cn(
            "flex items-center justify-between bg-card p-3 rounded-md border-2 border-slate-700 transition-all",
            isEquipped && "border-primary ring-2 ring-primary shadow-lg"
        )}>
            <div className="flex items-center gap-4">
                <div className="flex-shrink-0 bg-white/50 border border-slate-400 rounded p-1 w-20 h-20 flex items-center justify-center">
                    <Image src={pokemon.sprite} alt={pokemon.name} width={64} height={64} unoptimized />
                </div>
                <div className='w-48'>
                    <p className="font-bold text-lg">{pokemon.name} <span className="text-base font-medium text-slate-500">Lv. {pokemon.level}</span></p>
                    <div className="flex items-center gap-1 my-1">
                        {pokemon.type.map(t => (
                            <Badge key={t} className={cn("text-xs", POKEMON_TYPE_COLORS[t])}>{t}</Badge>
                        ))}
                        <Image src={ITEM_SPRITES[pokemon.capturedIn]} alt={pokemon.capturedIn} width={16} height={16} unoptimized />
                    </div>
                    <div className="text-xs text-muted-foreground">XP: {pokemon.currentXp}/{pokemon.xpToNextLevel}</div>
                    <Progress value={(pokemon.currentXp / pokemon.xpToNextLevel) * 100} className="h-2 mt-1" />
                </div>
            </div>
            <div className="flex flex-col gap-2">
                {isEquipped ? (
                    <Button disabled variant="secondary" className="gap-2 w-full">
                        <CheckCircle /> Equipped
                    </Button>
                ) : (
                    <Button onClick={onEquip} className="w-full">
                        Set Partner
                    </Button>
                )}
                <Button onClick={onStore} variant="outline" size="sm" className="w-full gap-2">
                    <ArrowDownToLine className="w-4 h-4" /> Store
                </Button>
            </div>
        </div>
    );
};


const PcPokemonCard = ({ pokemon, onRetrieve, partyIsFull }: { pokemon: PlayerPokemon, onRetrieve: () => void, partyIsFull: boolean }) => (
    <div className="group relative aspect-square bg-muted/50 border-2 border-slate-600 rounded-md flex items-center justify-center p-1">
        <Image src={pokemon.sprite} alt={pokemon.name} width={80} height={80} unoptimized style={{ imageRendering: 'pixelated' }} />
        <div className="absolute inset-0 bg-black/70 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
                size="sm"
                onClick={onRetrieve}
                disabled={partyIsFull}
                title={partyIsFull ? "Party is full" : `Retrieve ${pokemon.name}`}
            >
                <ArrowUpFromLine className="w-4 h-4" />
            </Button>
        </div>
    </div>
);

export default function PokedexModal({ isOpen, onClose, party, pc, onEquip, onStorageAction, equippedId }: PokedexModalProps) {
  const partyIsFull = party.length >= MAX_PARTY_SIZE;
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl h-[80vh] flex flex-col border-4 border-slate-800 shadow-[8px_8px_0px_rgba(30,41,59,0.8)]">
        <DialogHeader>
          <DialogTitle className="font-headline text-3xl">Party & PC</DialogTitle>
          <DialogDescription>Manage your team of Pokémon.</DialogDescription>
        </DialogHeader>
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 min-h-0">
          {/* Party Section */}
          <div className="flex flex-col gap-3">
            <h3 className="font-bold text-xl text-slate-800 border-b-2 pb-1">Party ({party.length}/{MAX_PARTY_SIZE})</h3>
            <ScrollArea className="flex-1 -mr-3 pr-3">
              <div className="space-y-3">
                {party.sort((a,b) => (a.instanceId === equippedId ? -1 : 1) - (b.instanceId === equippedId ? -1 : 1)).map(pokemon => (
                  <PartyPokemonCard
                    key={pokemon.instanceId}
                    pokemon={pokemon}
                    isEquipped={equippedId === pokemon.instanceId}
                    onEquip={() => onEquip(pokemon.instanceId)}
                    onStore={() => onStorageAction(pokemon.instanceId, 'store')}
                  />
                ))}
              </div>
            </ScrollArea>
          </div>

          <Separator orientation="vertical" className="hidden md:block h-full mx-auto" />
          
          {/* PC Section */}
          <div className="flex flex-col gap-3">
             <h3 className="font-bold text-xl text-slate-800 border-b-2 pb-1">PC Storage ({pc.length})</h3>
             <ScrollArea className="flex-1 -mr-3 pr-3">
                {pc.length > 0 ? (
                    <div className="grid grid-cols-4 gap-2">
                        {pc.sort((a,b) => a.id - b.id).map(pokemon => (
                            <PcPokemonCard 
                                key={pokemon.instanceId}
                                pokemon={pokemon}
                                onRetrieve={() => onStorageAction(pokemon.instanceId, 'retrieve')}
                                partyIsFull={partyIsFull}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                        <p>Your PC is empty.</p>
                    </div>
                )}
             </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
