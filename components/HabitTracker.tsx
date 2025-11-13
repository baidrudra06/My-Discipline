import React, { useState, useMemo } from 'react';
import { Habit, HabitStatus, DailyLog } from '../types';
import { CheckIcon, XIcon, PlusIcon, RefreshIcon, EditIcon, SaveIcon } from './icons';

interface HabitTrackerProps {
  habits: Habit[];
  dailyLogs: Record<string, DailyLog>;
  setHabits: React.Dispatch<React.SetStateAction<Habit[]>>;
  updateHabitStatus: (habitId: string, date: string, status: HabitStatus) => void;
  resetTracker: () => void;
}

const HabitTracker: React.FC<HabitTrackerProps> = ({ habits, dailyLogs, setHabits, updateHabitStatus, resetTracker }) => {
  const [newHabitName, setNewHabitName] = useState('');
  const [addingHabit, setAddingHabit] = useState(false);
  const [editingHabitId, setEditingHabitId] = useState<string | null>(null);
  const [editedName, setEditedName] = useState('');

  const dates = useMemo(() => {
    return Array.from({ length: 30 }).map((_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date;
    }).reverse();
  }, []);

  const handleAddHabit = () => {
    if (newHabitName.trim() && habits.length < 10) {
      setHabits(prev => [...prev, { id: Date.now().toString(), name: newHabitName.trim() }]);
      setNewHabitName('');
      setAddingHabit(false);
    }
  };

  const handleStatusClick = (habitId: string, date: Date, currentStatus: HabitStatus) => {
    const dateString = date.toISOString().split('T')[0];
    let nextStatus: HabitStatus;
    if (currentStatus === 'pending') nextStatus = 'completed';
    else if (currentStatus === 'completed') nextStatus = 'missed';
    else nextStatus = 'pending';
    updateHabitStatus(habitId, dateString, nextStatus);
  };
  
  const calculateStreak = (habitId: string) => {
    let streak = 0;
    for(let i = 0; i < 30; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateString = date.toISOString().split('T')[0];
        const log = dailyLogs[dateString];
        if(log && log.habits[habitId] === 'completed') {
            streak++;
        } else if (log && log.habits[habitId] === 'missed') {
            break;
        } else {
            if (new Date(dateString).getTime() < new Date(todayDateString).getTime()) {
               break;
            }
        }
    }
    return streak;
  }
  
  const handleStartEdit = (habit: Habit) => {
    setEditingHabitId(habit.id);
    setEditedName(habit.name);
  };

  const handleSaveEdit = () => {
    if (!editingHabitId || !editedName.trim()) return;
    setHabits(prev => prev.map(h => 
      h.id === editingHabitId ? { ...h, name: editedName.trim() } : h
    ));
    setEditingHabitId(null);
    setEditedName('');
  };

  const handleCancelEdit = () => {
      setEditingHabitId(null);
      setEditedName('');
  }

  const todayDateString = new Date().toISOString().split('T')[0];

  return (
    <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-neutral-200/80 w-full max-w-7xl mx-auto animate-fade-in-up">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-neutral-800">30-Day Habit Tracker</h2>
        <button onClick={resetTracker} className="flex items-center gap-2 text-sm bg-red-100 text-red-700 px-3 py-2 rounded-lg hover:bg-red-200 transition-colors">
            <RefreshIcon className="w-4 h-4" /> Reset Tracker
        </button>
      </div>
      <div className="overflow-x-auto border border-neutral-200 rounded-lg">
        <div className="grid gap-0 min-w-[900px]" style={{ gridTemplateColumns: `minmax(250px, 1.5fr) repeat(30, minmax(0, 1fr)) minmax(100px, 0.5fr)` }}>
          {/* Header */}
          <div className="font-semibold text-neutral-700 p-2 sticky left-0 bg-white z-10 border-b border-r border-neutral-200">Habit</div>
          {dates.map(date => (
            <div key={date.toISOString()} className={`text-center font-medium text-xs rounded-t-lg p-1 border-b border-r border-neutral-200 ${date.toISOString().split('T')[0] === todayDateString ? 'bg-primary/10 text-primary-dark' : 'text-neutral-700'}`}>
              <div>{date.toLocaleDateString('en-US', { month: 'short' })}</div>
              <div className="text-lg font-bold">{date.getDate()}</div>
            </div>
          ))}
           <div className="font-semibold text-neutral-700 p-2 text-center border-b border-l border-neutral-200 sticky right-0 bg-white z-10">30d Rate</div>

          {/* Habit Rows */}
          {habits.map((habit) => {
            const streak = calculateStreak(habit.id);
            const completedDays = dates.filter(date => {
                const dateString = date.toISOString().split('T')[0];
                return dailyLogs[dateString]?.habits[habit.id] === 'completed';
            }).length;
            const completionRate = Math.round((completedDays / dates.length) * 100);

            const getRateColor = (rate: number) => {
                if (rate >= 80) return 'text-green-600 bg-green-100';
                if (rate >= 50) return 'text-orange-600 bg-orange-100';
                return 'text-red-600 bg-red-100';
            }

            return (
              <React.Fragment key={habit.id}>
                <div className="font-medium text-neutral-700 sticky left-0 bg-white z-10 flex items-center border-b border-r border-neutral-200">
                    {editingHabitId === habit.id ? (
                        <div className="flex items-center gap-1 p-2 w-full">
                            <input
                                type="text"
                                value={editedName}
                                onChange={(e) => setEditedName(e.target.value)}
                                className="flex-grow p-1 border border-primary/50 rounded-md focus:ring-1 focus:ring-primary focus:outline-none text-sm"
                                onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit()}
                            />
                            <button onClick={handleSaveEdit} className="p-1 text-green-600 hover:bg-green-100 rounded-full"><SaveIcon className="w-5 h-5"/></button>
                            <button onClick={handleCancelEdit} className="p-1 text-red-600 hover:bg-red-100 rounded-full"><XIcon className="w-5 h-5"/></button>
                        </div>
                    ) : (
                        <div className="flex items-center justify-between w-full group p-2">
                            <span className="truncate">{habit.name}</span>
                            <div className="flex items-center">
                                {streak > 1 && <span className="mr-2 text-xs font-bold text-orange-500 bg-orange-100 rounded-full px-2 py-0.5">{streak}🔥</span>}
                                <button onClick={() => handleStartEdit(habit)} className="p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity text-neutral-500 hover:bg-neutral-200 hover:text-neutral-800">
                                    <EditIcon className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
                {dates.map(date => {
                  const dateString = date.toISOString().split('T')[0];
                  const status = dailyLogs[dateString]?.habits[habit.id] || 'pending';
                  const isToday = dateString === todayDateString;

                  return (
                    <div key={date.toISOString()} className={`flex justify-center items-center p-1 border-b border-r border-neutral-200 ${isToday ? 'bg-primary/5' : ''}`}>
                      <button
                        onClick={() => handleStatusClick(habit.id, date, status)}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 transform hover:scale-110 
                          ${status === 'completed' ? 'bg-secondary hover:bg-green-600 text-white' : ''}
                          ${status === 'missed' ? 'bg-red-500 hover:bg-red-600 text-white' : ''}
                          ${status === 'pending' ? 'bg-neutral-200 hover:bg-neutral-300' : ''}`}
                      >
                        {status === 'completed' && <CheckIcon className="w-5 h-5" />}
                        {status === 'missed' && <XIcon className="w-5 h-5" />}
                      </button>
                    </div>
                  );
                })}
                <div className={`flex justify-center items-center p-1 border-b border-l border-neutral-200 font-bold sticky right-0 bg-white z-10 text-sm`}>
                   <span className={`px-2 py-1 rounded-md ${getRateColor(completionRate)}`}>
                        {completionRate}%
                   </span>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>
      
      <div className="mt-6">
        {addingHabit ? (
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              placeholder="e.g., Learn a new skill"
              className="flex-grow p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
            />
            <button onClick={handleAddHabit} className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-light transition-colors">Add</button>
            <button onClick={() => setAddingHabit(false)} className="bg-neutral-200 text-neutral-700 px-4 py-2 rounded-lg hover:bg-neutral-300 transition-colors">Cancel</button>
          </div>
        ) : (
          habits.length < 10 && (
            <button onClick={() => setAddingHabit(true)} className="flex items-center gap-2 text-primary font-semibold hover:text-primary-dark">
              <PlusIcon className="w-5 h-5" />
              Add a new habit
            </button>
          )
        )}
      </div>
    </div>
  );
};

export default HabitTracker;
