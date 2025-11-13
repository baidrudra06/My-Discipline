import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart } from 'recharts';
import { Habit, DailyLog, HabitStatus, WeeklyGoal } from '../types';
import { MOTIVATIONAL_QUOTE, MOOD_OPTIONS } from '../constants';
import { getProgressInsight, summarizeJournal } from '../services/geminiService';
import { TargetIcon, CheckIcon } from './icons';
import CircularProgress from './CircularProgress';
import StepsTracker from './StepsTracker';

interface DashboardProps {
  habits: Habit[];
  dailyLogs: Record<string, DailyLog>;
  todayLog: DailyLog;
  weeklyGoal: WeeklyGoal | null;
  updateSleep: (sleep: number) => void;
  updateMood: (mood: number) => void;
  updateJournal: (journal: string) => void;
  updateHabitStatus: (habitId: string, date: string, status: HabitStatus) => void;
  toggleWeeklyGoal: () => void;
  setView: (view: 'DASHBOARD' | 'TRACKER' | 'AI' | 'DIET' | 'REPORTS' | 'MOOD') => void;
}

const Dashboard: React.FC<DashboardProps> = ({ habits, dailyLogs, todayLog, weeklyGoal, updateSleep, updateMood, updateJournal, updateHabitStatus, toggleWeeklyGoal, setView }) => {
  const [insight, setInsight] = useState('');
  const [journalSummary, setJournalSummary] = useState('');
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [loadingJournalSummary, setLoadingJournalSummary] = useState(false);

  const completedToday = Object.values(todayLog.habits).filter(s => s === 'completed').length;
  const progressPercentage = habits.length > 0 ? (completedToday / habits.length) * 100 : 0;

  const chartData = Object.values(dailyLogs)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-7)
    .map(log => ({
      name: new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      sleep: log.sleep,
      mood: log.mood,
      habits: Object.values(log.habits).filter(s => s === 'completed').length
    }));
  
  const handleGetInsight = async () => {
    setLoadingInsight(true);
    const last7DaysLogs = Object.values(dailyLogs)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 7);
    const res = await getProgressInsight(last7DaysLogs, habits);
    setInsight(res);
    setLoadingInsight(false);
  };
  
  const handleSummarizeJournal = async () => {
    if (!todayLog.journal) return;
    setLoadingJournalSummary(true);
    const res = await summarizeJournal(todayLog.journal);
    setJournalSummary(res);
    setLoadingJournalSummary(false);
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="text-center p-6 bg-primary/10 border-2 border-primary/20 rounded-2xl">
        <p className="text-lg text-primary-dark italic">"{MOTIVATIONAL_QUOTE}"</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-200/80 flex flex-col items-center justify-center">
            <p className="text-neutral-700 mb-4 font-semibold">Today's Habits</p>
            <div className="relative">
                <CircularProgress progress={progressPercentage} />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                     <span className="text-4xl font-bold text-primary-dark">{completedToday}</span>
                     <span className="text-xl text-neutral-300">/{habits.length}</span>
                </div>
            </div>
            <p className="text-neutral-700 mt-4 font-medium">habits completed</p>
        </div>

        <StepsTracker />
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-200/80">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-neutral-800 text-xl">Daily Check-in</h3>
                <button onClick={() => setView('MOOD')} className="text-sm text-primary font-semibold hover:underline">
                    View Mood History
                </button>
            </div>
            <div className="grid grid-cols-1 gap-6">
                <div>
                    <label htmlFor="sleep" className="block text-sm font-medium text-neutral-700">How many hours did you sleep?</label>
                    <div className="flex items-center gap-4 mt-2">
                        <input id="sleep" type="range" min="0" max="12" step="0.5" value={todayLog.sleep} onChange={(e) => updateSleep(parseFloat(e.target.value))} className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-primary" />
                        <span className="font-semibold text-primary w-12 text-center bg-primary/10 rounded-md py-1">{todayLog.sleep}h</span>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-neutral-700">How are you feeling?</label>
                    <div className="flex justify-around items-center mt-3">
                        {MOOD_OPTIONS.map(({value, emoji}) => (
                            <button key={value} onClick={() => updateMood(value)} className={`text-3xl p-2 rounded-full transition-all duration-200 ease-in-out ${todayLog.mood === value ? 'bg-yellow-300/80 scale-125 ring-2 ring-yellow-400' : 'hover:scale-110 hover:bg-neutral-100'}`}>
                                {emoji}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-200/80">
        <h3 className="font-bold text-neutral-800 mb-4 flex items-center gap-2 text-xl"><TargetIcon className="w-6 h-6 text-accent" />This Week's Discipline Goal</h3>
        {weeklyGoal ? (
            <div className="flex items-center justify-between bg-neutral-50 p-4 rounded-lg">
                <p className={`text-neutral-700 text-lg ${weeklyGoal.isCompleted ? 'line-through text-neutral-400' : ''}`}>
                    {weeklyGoal.text}
                </p>
                <button 
                    onClick={toggleWeeklyGoal} 
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 ${weeklyGoal.isCompleted ? 'bg-secondary text-white ring-2 ring-offset-2 ring-secondary' : 'bg-neutral-200 hover:bg-neutral-300'}`}
                    aria-label={weeklyGoal.isCompleted ? 'Mark goal as not completed' : 'Mark goal as completed'}
                >
                    <CheckIcon className="w-6 h-6"/>
                </button>
            </div>
        ) : (
            <div className="text-center py-4 px-6 bg-neutral-50 rounded-lg">
                <p className="text-neutral-700 mb-3">No weekly goal set. Let's create one for peak performance!</p>
                <button onClick={() => setView('AI')} className="bg-accent text-white font-semibold px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors shadow-sm">
                    Ask AI Coach
                </button>
            </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-200/80">
              <h3 className="font-bold text-neutral-800 mb-2 text-xl">Daily Journal</h3>
              <textarea
                  value={todayLog.journal}
                  onChange={(e) => updateJournal(e.target.value)}
                  placeholder="Reflect on your day..."
                  className="w-full h-32 p-3 border border-neutral-300 rounded-lg resize-none focus:ring-2 focus:ring-primary focus:outline-none"
              ></textarea>
              {todayLog.journal && (
                 <div className="mt-2">
                  <button onClick={handleSummarizeJournal} disabled={loadingJournalSummary} className="text-sm bg-primary/10 text-primary-dark font-semibold px-3 py-1.5 rounded-lg hover:bg-primary/20 transition-colors disabled:opacity-50">
                    {loadingJournalSummary ? "Analyzing..." : "Get AI Summary"}
                  </button>
                  {journalSummary && <p className="text-sm mt-2 p-3 bg-neutral-50 rounded-lg text-neutral-700 italic">{journalSummary}</p>}
                 </div>
              )}
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-200/80">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-bold text-neutral-800 text-xl">7-Day Trend</h3>
               <button onClick={handleGetInsight} disabled={loadingInsight} className="text-sm bg-teal-100 text-teal-700 font-semibold px-3 py-1.5 rounded-lg hover:bg-teal-200 transition-colors disabled:opacity-50">
                {loadingInsight ? "Thinking..." : "Get AI Insight"}
              </button>
            </div>
            {insight && <p className="text-sm mb-4 p-3 bg-neutral-50 rounded-lg text-neutral-700 italic">{insight}</p>}
            <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="name" tick={{fontSize: 12, fill: '#334155'}} axisLine={false} tickLine={false} />
                        <YAxis yAxisId="left" orientation="left" stroke="#4f46e5" tick={{fontSize: 12, fill: '#4f46e5'}} axisLine={false} tickLine={false} />
                        <YAxis yAxisId="right" orientation="right" stroke="#10b981" tick={{fontSize: 12, fill: '#10b981'}} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '0.5rem'}}/>
                        <Legend wrapperStyle={{fontSize: "14px"}}/>
                        <Line yAxisId="left" type="monotone" dataKey="sleep" stroke="#4f46e5" strokeWidth={2} name="Sleep (hrs)" dot={{ r: 4 }} activeDot={{ r: 6 }}/>
                        <Line yAxisId="right" type="monotone" dataKey="mood" stroke="#10b981" strokeWidth={2} name="Mood (1-5)" dot={{ r: 4 }} activeDot={{ r: 6 }}/>
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
          </div>
      </div>
    </div>
  );
};

// Use a composed chart to prevent recharts from throwing errors with multiple Y-axis
const ComposedChart = ({children, ...props}: any) => {
    return (
        <BarChart {...props}>
            {children}
        </BarChart>
    )
}

export default Dashboard;
