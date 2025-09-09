"use client";

import type { Task } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { PixelatedCard } from './PixelatedCard';
import { Check, Star, Trash2 } from 'lucide-react';
import { POKEMON_DATA, POKEMON_TYPE_COLORS } from '@/lib/constants';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

interface TaskListProps {
  tasks: Task[];
  onCompleteTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
}

export default function TaskList({ tasks, onCompleteTask, onDeleteTask }: TaskListProps) {
  const incompleteTasks = tasks.filter(task => !task.completed);

  return (
    <PixelatedCard className="p-4">
      <h3 className="text-xl font-bold mb-4 text-slate-800">Current Habits</h3>
      {incompleteTasks.length === 0 ? (
        <p className="text-slate-500 text-center py-8">No habits yet. Add one to start your adventure!</p>
      ) : (
        <ul className="space-y-3">
          {incompleteTasks.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime()).map(task => {
            const pokemon = POKEMON_DATA[task.pokemonId];
            return (
              <li key={task.id} className="bg-background/50 border-2 border-slate-700 rounded-md p-3 flex items-center justify-between gap-4">
                <div className="flex-1">
                  <p className="font-bold text-lg">{task.title}</p>
                  <div className="flex items-center gap-4 text-sm text-slate-600 mt-1">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={cn("w-4 h-4", i < pokemon.starRating ? "text-yellow-400 fill-yellow-400" : "text-slate-400")} />
                      ))}
                    </div>
                    <div className="flex gap-1">
                      {pokemon.type.map(t => (
                        <Badge key={t} className={cn("text-xs", POKEMON_TYPE_COLORS[t])}>{t}</Badge>
                      ))}
                    </div>
                     <p>Due {formatDistanceToNow(task.dueDate, { addSuffix: true })}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button 
                    onClick={() => onCompleteTask(task.id)} 
                    size="sm"
                    className="border-2 border-b-4 border-slate-800 active:border-b-2"
                  >
                    <Check className="w-4 h-4 mr-1" />
                    Complete
                  </Button>
                  <Button 
                    onClick={() => onDeleteTask(task.id)} 
                    size="icon"
                    variant="ghost"
                    className="text-slate-500 hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </PixelatedCard>
  );
}
