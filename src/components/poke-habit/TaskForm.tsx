"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { PixelatedCard } from './PixelatedCard';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { TaskDifficulty } from '@/lib/types';

interface TaskFormProps {
  onAddTask: (title: string, difficulty: TaskDifficulty, dueDate: Date) => void;
}

export default function TaskForm({ onAddTask }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState<TaskDifficulty>('Medium');
  const [dueDate, setDueDate] = useState<Date | undefined>(new Date());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !dueDate) return;
    onAddTask(title, difficulty, dueDate);
    setTitle('');
  };

  return (
    <PixelatedCard>
      <form onSubmit={handleSubmit} className="p-4 space-y-4">
        <h3 className="text-xl font-bold text-slate-800">Add a New Habit</h3>
        <div className="space-y-2">
          <Label htmlFor="title">Habit / Task</Label>
          <Input 
            id="title"
            value={title} 
            onChange={(e) => setTitle(e.target.value)} 
            placeholder="e.g., Go for a 30-min walk"
            required
            className="border-2 border-slate-500"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="difficulty">Difficulty</Label>
            <Select onValueChange={(value: TaskDifficulty) => setDifficulty(value)} value={difficulty}>
              <SelectTrigger className="border-2 border-slate-500">
                <SelectValue placeholder="Select difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Trivia">Trivia</SelectItem>
                <SelectItem value="Easy">Easy</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Hard">Hard</SelectItem>
                <SelectItem value="Extreme">Extreme</SelectItem>
              </SelectContent>
            </Select>
          </div>
           <div className="space-y-2">
            <Label htmlFor="due-date">Due Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className="w-full justify-start text-left font-normal border-2 border-slate-500"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dueDate ? format(dueDate, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={dueDate}
                  onSelect={setDueDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>
        <Button type="submit" className="w-full text-md py-3 border-2 border-b-4 border-slate-800 active:border-b-2" variant="accent">
          Add Habit & Encounter
        </Button>
      </form>
    </PixelatedCard>
  );
}
