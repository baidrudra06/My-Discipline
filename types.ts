export type HabitStatus = 'completed' | 'missed' | 'pending';

export interface Habit {
  id: string;
  name: string;
}

export interface DailyLog {
  date: string;
  habits: Record<string, HabitStatus>; // habit.id -> status
  sleep: number;
  mood: number;
  journal: string;
}

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: number;
  metadata?: {
    isGoalSuggestion?: boolean;
    goalText?: string;
  }
}

export interface WeeklyGoal {
    id: string;
    text: string;
    isCompleted: boolean;
    createdAt: string;
}