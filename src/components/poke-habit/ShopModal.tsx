"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { SHOP_ITEMS } from '@/lib/constants';
import type { PlayerState } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

interface ShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerState: PlayerState;
  setPlayerState: React.Dispatch<React.SetStateAction<PlayerState>>;
}

export default function ShopModal({ isOpen, onClose, playerState, setPlayerState }: ShopModalProps) {
  const { toast } = useToast();

  const handleBuy = (itemId: 'pokeball' | 'greatball' | 'ultraball' | 'masterball' | 'potion', price: number) => {
    if (playerState.coins < price) {
      toast({ title: "Not enough coins!", variant: "destructive" });
      return;
    }
    setPlayerState(prev => ({
      ...prev,
      coins: prev.coins - price,
      inventory: {
        ...prev.inventory,
        [itemId]: prev.inventory[itemId] + 1,
      },
    }));
    toast({ title: "Purchase successful!" });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md border-4 border-slate-800 shadow-[8px_8px_0px_rgba(30,41,59,0.8)]">
        <DialogHeader>
          <DialogTitle className="font-headline text-3xl">Pokémon Mart</DialogTitle>
          <DialogDescription>
            Your current coins: {playerState.coins}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
          {SHOP_ITEMS.map(item => (
            <div key={item.id} className="flex items-center justify-between bg-card p-3 rounded-md border-2 border-slate-700">
              <div>
                <p className="font-bold text-lg">{item.name}</p>
                <p className="text-sm text-slate-600">{item.description}</p>
                <p className="font-bold text-primary">{item.price} Coins</p>
              </div>
              <div className="text-right">
                <Button 
                  onClick={() => handleBuy(item.id, item.price)} 
                  disabled={playerState.coins < item.price}
                  className="border-2 border-b-4 border-slate-800 active:border-b-2"
                >
                  Buy
                </Button>
                <p className="text-xs mt-1">In Bag: {playerState.inventory[item.id]}</p>
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
