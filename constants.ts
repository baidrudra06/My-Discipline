
import { Habit } from './types';

export const INITIAL_HABITS: Habit[] = [
  { id: '1', name: 'Wake up at 6 AM' },
  { id: '2', name: 'Read 10 pages' },
  { id: '3', name: '30 mins exercise' },
  { id: '4', name: 'No junk food' },
  { id: '5', name: 'Meditate 10 mins' },
  { id: '6', name: 'Plan the next day' },
  { id: '7', name: 'Journaling' },
  { id: '8', name: 'Work on side project' },
  { id: '9', name: 'Drink 8 glasses of water' },
  { id: '10', name: 'No social media after 9 PM' },
];

export const MOOD_OPTIONS = [
  { value: 1, emoji: '😔' },
  { value: 2, emoji: '😟' },
  { value: 3, emoji: '😐' },
  { value: 4, emoji: '🙂' },
  { value: 5, emoji: '😊' },
];

export const MOTIVATIONAL_QUOTE = "Discipline is the bridge between goals and accomplishment.";

export const MOOD_COLORS: Record<number, { bg: string; text: string }> = {
  1: { bg: 'bg-red-100', text: 'text-red-800' }, // 😔
  2: { bg: 'bg-orange-100', text: 'text-orange-800' }, // 😟
  3: { bg: 'bg-gray-200', text: 'text-gray-800' }, // 😐
  4: { bg: 'bg-green-100', text: 'text-green-800' }, // 🙂
  5: { bg: 'bg-yellow-200', text: 'text-yellow-800' }, // 😊
};
