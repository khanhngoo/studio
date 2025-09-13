"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import type { PlayerState } from '@/lib/types';
import { Award, Target, Coins, CheckSquare, Star } from 'lucide-react';
import Image from 'next/image';
import { PLAYER_AVATARS } from '@/lib/constants';

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerState: PlayerState;
}

const StatLine = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: string | number }) => (
    <div className="flex items-center justify-between text-lg py-2 border-b-2 border-dashed border-slate-300">
        <div className="flex items-center gap-3">
            {icon}
            <span className="font-semibold">{label}</span>
        </div>
        <span className="font-bold font-mono">{value}</span>
    </div>
)

export default function AchievementsModal({ isOpen, onClose, playerState }: AchievementsModalProps) {
  const { name, avatar, stats } = playerState;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md border-4 border-slate-800 shadow-[8px_8px_0px_rgba(30,41,59,0.8)]">
        <DialogHeader className="text-center items-center">
            <div className="relative h-24 w-24 border-4 border-slate-600 bg-slate-200 rounded-full mb-2">
                 <Image src={PLAYER_AVATARS[avatar]} alt={name} fill style={{ objectFit: 'contain', imageRendering: 'pixelated' }} unoptimized />
            </div>
          <DialogTitle className="font-headline text-3xl">{name}'s Profile</DialogTitle>
          <DialogDescription>
            A summary of your journey so far.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 mt-4">
            <StatLine icon={<Award className="text-yellow-500" />} label="Battles Won" value={stats.battlesWon} />
            <StatLine icon={<Target className="text-green-500" />} label="Pokémon Caught" value={stats.pokemonsCaptured} />
            <StatLine icon={<Target className="text-blue-500" />} label="Unique Species" value={stats.uniquePokemonsCaptured} />
            <StatLine icon={<Coins className="text-yellow-600" />} label="Total Coins Earned" value={stats.totalCoinsEarned} />
            <StatLine icon={<CheckSquare className="text-indigo-500" />} label="Habits Completed" value={stats.tasksCompleted} />
             <div className="pt-4">
                <h4 className="font-bold text-center mb-2">Encounters by Rarity</h4>
                 <div className="flex justify-around text-center">
                    {[1, 2, 3, 4, 5].map(rating => (
                        <div key={rating}>
                            <div className="flex justify-center items-center gap-1">
                                <span className="font-bold text-xl">{rating}</span>
                                <Star className="w-5 h-5 text-yellow-400" />
                            </div>
                            <p className="font-mono text-lg">{stats.encountersByRating[rating] || 0}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
