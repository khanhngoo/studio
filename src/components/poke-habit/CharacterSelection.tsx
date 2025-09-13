"use client";

import { useState } from 'react';
import Image from 'next/image';
import { PLAYER_AVATARS } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { PixelatedCard } from './PixelatedCard';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface CharacterSelectionProps {
  onSelectCharacter: (avatar: string, name: string) => void;
}

export default function CharacterSelection({ onSelectCharacter }: CharacterSelectionProps) {
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);

  const handleSubmit = () => {
    if (name && selectedAvatar) {
      onSelectCharacter(selectedAvatar, name);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center">
      <h1 className="text-5xl font-bold font-headline mb-4 text-slate-800">Welcome to PokeHabit!</h1>
      <p className="text-xl text-slate-600 mb-10">First, create your trainer profile.</p>

      <PixelatedCard className="p-6 w-full max-w-2xl">
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-xl font-bold">What's your name?</Label>
            <Input
              id="name"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-center text-lg py-6 border-2 border-slate-500"
            />
          </div>

          <div className="space-y-2">
            <p className="text-xl font-bold">Choose your look:</p>
            <div className="flex justify-center gap-8">
              {Object.entries(PLAYER_AVATARS).map(([key, src]) => (
                <div
                  key={key}
                  onClick={() => setSelectedAvatar(key)}
                  className={`p-4 rounded-md cursor-pointer transition-all ${selectedAvatar === key ? 'bg-primary/30 scale-110 border-4 border-primary' : 'bg-muted hover:bg-muted/80'}`}
                >
                  <Image src={src} alt={key} width={80} height={80} unoptimized style={{ imageRendering: 'pixelated' }} />
                </div>
              ))}
            </div>
          </div>
          
          <Button
            onClick={handleSubmit}
            disabled={!name || !selectedAvatar}
            className="w-full text-lg py-6 border-2 border-b-4 border-slate-800 active:border-b-2"
          >
            Start My Journey
          </Button>
        </div>
      </PixelatedCard>
    </div>
  );
}
