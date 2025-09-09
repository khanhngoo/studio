"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { BattleOutcome } from '@/lib/types';
import { Award, Frown, Handshake } from 'lucide-react';

interface BattleResultModalProps {
  result: BattleOutcome;
  onClose: () => void;
}

export default function BattleResultModal({ result, onClose }: BattleResultModalProps) {
  const isWin = result.outcome === 'win';
  const isLose = result.outcome === 'lose';
  const isDraw = result.outcome === 'draw';

  return (
    <Dialog open={!!result} onOpenChange={onClose}>
      <DialogContent className="max-w-md border-4 border-slate-800 shadow-[8px_8px_0px_rgba(30,41,59,0.8)] text-center">
        <DialogHeader>
          <DialogTitle className="font-headline text-3xl flex items-center justify-center gap-2">
            {isWin && <><Award className="text-yellow-500" /> Battle Won!</>}
            {isLose && <><Frown className="text-red-500" /> You Lost...</>}
            {isDraw && <><Handshake className="text-blue-500" /> It's a Draw</>}
          </DialogTitle>
          <DialogDescription>
            {result.log}
          </DialogDescription>
        </DialogHeader>
        <div className="my-4 p-4 bg-muted rounded-md border-2 border-slate-500">
          <h4 className="font-bold text-lg mb-2">Battle Summary</h4>
          <div className="space-y-1 text-left">
            <p><span className="font-semibold">Coins Earned:</span> {result.coinsEarned}</p>
            <p><span className="font-semibold">XP Gained:</span> {result.experienceGained}</p>
          </div>
        </div>
        <Button onClick={onClose} className="w-full text-md py-3 border-2 border-b-4 border-slate-800 active:border-b-2">
          Continue
        </Button>
      </DialogContent>
    </Dialog>
  );
}
