"use client";

import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { PlayerPokemon } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ArrowUpFromLine } from 'lucide-react';
import { MAX_PARTY_SIZE } from '@/lib/constants';

interface PokedexModalProps {
  isOpen: boolean;
  onClose: () => void;
  party: PlayerPokemon[];
  pc: PlayerPokemon[];
  onStorageAction: (instanceId: string, action: 'store' | 'retrieve') => void;
}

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

export default function PokedexModal({ isOpen, onClose, party, pc, onStorageAction }: PokedexModalProps) {
  const partyIsFull = party.length >= MAX_PARTY_SIZE;
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl h-[80vh] flex flex-col border-4 border-slate-800 shadow-[8px_8px_0px_rgba(30,41,59,0.8)]">
        <DialogHeader>
          <DialogTitle className="font-headline text-3xl">PC</DialogTitle>
          <DialogDescription>Manage your team of Pokémon.</DialogDescription>
        </DialogHeader>
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 min-h-0">
          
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
