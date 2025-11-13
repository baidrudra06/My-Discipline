
import React, { useState, useMemo } from 'react';
import useLocalStorage from './hooks/useLocalStorage';
import { Habit, DailyLog, HabitStatus, WeeklyGoal } from './types';
import { INITIAL_HABITS } from './constants';
import HabitTracker from './components/HabitTracker';
import AiAssistant from './components/AiAssistant';
import Dashboard from './components/Dashboard';
import DietPlanner from './components/DietPlanner';
import ProgressReports from './components/ProgressReports';
import MoodTracker from './components/MoodTracker';
import { DashboardIcon, TrackerIcon, AiIcon, DietIcon, ReportsIcon, MoodIcon } from './components/icons';

type View = 'DASHBOARD' | 'TRACKER' | 'AI' | 'DIET' | 'REPORTS' | 'MOOD';

const App: React.FC = () => {
  const [userName] = useState('Alex');
  const [view, setView] = useState<View>('DASHBOARD');
  const [habits, setHabits] = useLocalStorage<Habit[]>('habits', INITIAL_HABITS);
  const [dailyLogs, setDailyLogs] = useLocalStorage<Record<string, DailyLog>>('dailyLogs', {});
  const [weeklyGoals, setWeeklyGoals] = useLocalStorage<WeeklyGoal[]>('weeklyGoals', []);

  const getTodayString = () => new Date().toISOString().split('T')[0];
  
  // Find the most recent goal set within the last 7 days
  const activeWeeklyGoal = useMemo(() => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    return weeklyGoals
      .filter(goal => new Date(goal.createdAt) > sevenDaysAgo)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0] || null;
  }, [weeklyGoals]);

  const getLogForDate = (date: string): DailyLog => {
    return dailyLogs[date] || {
      date,
      habits: habits.reduce((acc, habit) => ({ ...acc, [habit.id]: 'pending' }), {}),
      sleep: 7.5,
      mood: 4,
      journal: '',
    };
  };

  const todayLog = useMemo(() => getLogForDate(getTodayString()), [dailyLogs, habits]);

  const updateLog = (date: string, newLogData: Partial<DailyLog>) => {
    setDailyLogs(prev => {
      const existingLog = getLogForDate(date);
      return {
        ...prev,
        [date]: { ...existingLog, ...newLogData },
      };
    });
  };
  
  const updateHabitStatus = (habitId: string, date: string, status: HabitStatus) => {
    const log = getLogForDate(date);
    const newHabits = { ...log.habits, [habitId]: status };
    updateLog(date, { habits: newHabits });
  };
  
  const updateSleep = (sleep: number) => {
    updateLog(getTodayString(), { sleep });
  };

  const updateMood = (mood: number) => {
    updateLog(getTodayString(), { mood });
  };
  
  const updateJournal = (journal: string) => {
    updateLog(getTodayString(), { journal });
  }
  
  const addWeeklyGoal = (goalText: string) => {
    const newGoal: WeeklyGoal = {
        id: Date.now().toString(),
        text: goalText,
        isCompleted: false,
        createdAt: new Date().toISOString(),
    };
    // To keep the UI clean, we can replace the old goals with the new one.
    // Or just append: setWeeklyGoals(prev => [...prev, newGoal]);
    setWeeklyGoals([newGoal]); 
    setView('DASHBOARD');
  };
  
  const toggleWeeklyGoal = () => {
    if (activeWeeklyGoal) {
        setWeeklyGoals(goals => goals.map(g => 
            g.id === activeWeeklyGoal.id ? {...g, isCompleted: !g.isCompleted} : g
        ));
    }
  };
  
  const resetTracker = () => {
      if(window.confirm("Are you sure you want to reset all your progress? This action cannot be undone.")){
          setDailyLogs({});
      }
  }


  const renderView = () => {
    switch (view) {
      case 'DASHBOARD':
        return <Dashboard 
          habits={habits} 
          dailyLogs={dailyLogs} 
          todayLog={todayLog} 
          weeklyGoal={activeWeeklyGoal}
          updateSleep={updateSleep} 
          updateMood={updateMood} 
          updateJournal={updateJournal} 
          updateHabitStatus={updateHabitStatus} 
          toggleWeeklyGoal={toggleWeeklyGoal}
          setView={setView}
        />;
      case 'TRACKER':
        return <HabitTracker habits={habits} dailyLogs={dailyLogs} setHabits={setHabits} updateHabitStatus={updateHabitStatus} resetTracker={resetTracker} />;
      case 'AI':
        return <AiAssistant 
            userName={userName} 
            habits={habits} 
            dailyLogs={dailyLogs} 
            todayLog={todayLog} 
            addWeeklyGoal={addWeeklyGoal}
        />;
      case 'DIET':
        return <DietPlanner />;
      case 'REPORTS':
        return <ProgressReports dailyLogs={dailyLogs} habits={habits} />;
      case 'MOOD':
        return <MoodTracker dailyLogs={dailyLogs} habits={habits} />;
      default:
        return <Dashboard 
          habits={habits} 
          dailyLogs={dailyLogs} 
          todayLog={todayLog} 
          weeklyGoal={activeWeeklyGoal}
          updateSleep={updateSleep} 
          updateMood={updateMood} 
          updateJournal={updateJournal} 
          updateHabitStatus={updateHabitStatus} 
          toggleWeeklyGoal={toggleWeeklyGoal}
          setView={setView}
        />;
    }
  };

  return (
    <div className="bg-neutral-50 min-h-screen text-neutral-800">
      <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-20 border-b border-neutral-200/80">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
            <div className="flex items-center gap-3">
                <svg className="w-8 h-8 text-primary" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.59L5.41 12 4 13.41 10 19.41l10-10L18.59 8 10 16.59z" fill="currentColor"/>
                </svg>
                <h1 className="text-2xl font-bold text-neutral-900">My Discipline</h1>
            </div>
            <div className="hidden md:flex items-center space-x-2 bg-neutral-100 p-1 rounded-full">
                <NavButton icon={<DashboardIcon className="w-5 h-5"/>} label="Dashboard" isActive={view === 'DASHBOARD'} onClick={() => setView('DASHBOARD')} />
                <NavButton icon={<TrackerIcon className="w-5 h-5"/>} label="Tracker" isActive={view === 'TRACKER'} onClick={() => setView('TRACKER')} />
                <NavButton icon={<MoodIcon className="w-5 h-5"/>} label="Mood" isActive={view === 'MOOD'} onClick={() => setView('MOOD')} />
                <NavButton icon={<ReportsIcon className="w-5 h-5"/>} label="Reports" isActive={view === 'REPORTS'} onClick={() => setView('REPORTS')} />
                <NavButton icon={<DietIcon className="w-5 h-5"/>} label="Diet Plan" isActive={view === 'DIET'} onClick={() => setView('DIET')} />
                <NavButton icon={<AiIcon className="w-5 h-5"/>} label="AI Coach" isActive={view === 'AI'} onClick={() => setView('AI')} />
            </div>
            <div className="flex items-center gap-3">
                <span className="text-neutral-700 hidden sm:block">Hello, {userName}</span>
                <img src={`https://i.pravatar.cc/150?u=${userName}`} alt="avatar" className="w-10 h-10 rounded-full border-2 border-primary/30"/>
            </div>
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderView()}
      </main>

      {/* Mobile Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-neutral-200 p-2 flex justify-around">
          <MobileNavButton icon={<DashboardIcon className="w-6 h-6"/>} label="Dashboard" isActive={view === 'DASHBOARD'} onClick={() => setView('DASHBOARD')} />
          <MobileNavButton icon={<TrackerIcon className="w-6 h-6"/>} label="Tracker" isActive={view === 'TRACKER'} onClick={() => setView('TRACKER')} />
          <MobileNavButton icon={<MoodIcon className="w-6 h-6"/>} label="Mood" isActive={view === 'MOOD'} onClick={() => setView('MOOD')} />
          <MobileNavButton icon={<ReportsIcon className="w-6 h-6"/>} label="Reports" isActive={view === 'REPORTS'} onClick={() => setView('REPORTS')} />
          <MobileNavButton icon={<DietIcon className="w-6 h-6"/>} label="Diet Plan" isActive={view === 'DIET'} onClick={() => setView('DIET')} />
          <MobileNavButton icon={<AiIcon className="w-6 h-6"/>} label="AI Coach" isActive={view === 'AI'} onClick={() => setView('AI')} />
      </div>
    </div>
  );
};

interface NavButtonProps {
    icon: React.ReactNode;
    label: string;
    isActive: boolean;
    onClick: () => void;
}

const NavButton: React.FC<NavButtonProps> = ({ icon, label, isActive, onClick }) => (
    <button onClick={onClick} className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-colors duration-200 ${isActive ? 'bg-white text-primary-dark shadow-sm' : 'text-neutral-700 hover:bg-neutral-200/70'}`}>
        {icon}
        {label}
    </button>
);

const MobileNavButton: React.FC<NavButtonProps> = ({ icon, label, isActive, onClick }) => (
    <button onClick={onClick} className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-colors w-1/5 ${isActive ? 'text-primary bg-primary/10' : 'text-neutral-700'}`}>
        {icon}
        <span className="text-xs font-medium">{label}</span>
    </button>
);


export default App;
