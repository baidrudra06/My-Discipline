
import React, { useState, useMemo } from 'react';
import { DailyLog, Habit } from '../types';
import { MOOD_OPTIONS, MOOD_COLORS } from '../constants';
import { MoodIcon } from './icons';
import { getMoodAnalysis } from '../services/geminiService';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const MoodTracker: React.FC<{ dailyLogs: Record<string, DailyLog>, habits: Habit[] }> = ({ dailyLogs, habits }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [aiAnalysis, setAiAnalysis] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const { monthDays, firstDayOfMonth, month, year } = useMemo(() => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDayOfMonth = new Date(year, month, 1).getDay();
        const monthDays = new Date(year, month + 1, 0).getDate();
        return { monthDays, firstDayOfMonth, month, year };
    }, [currentDate]);
    
    const { moodStats, pieData } = useMemo(() => {
        const logsInMonth = Object.values(dailyLogs).filter(log => {
            const logDate = new Date(log.date);
            return logDate.getFullYear() === year && logDate.getMonth() === month;
        });

        const moodCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        let totalMood = 0;
        
        logsInMonth.forEach(log => {
            if (log.mood) {
                moodCounts[log.mood]++;
                totalMood += log.mood;
            }
        });

        const pieData = MOOD_OPTIONS.map(opt => ({
            name: opt.emoji,
            value: moodCounts[opt.value],
        })).filter(d => d.value > 0);

        return {
            moodStats: {
                average: logsInMonth.length > 0 ? (totalMood / logsInMonth.length).toFixed(1) : 'N/A',
                loggedDays: logsInMonth.length,
            },
            pieData,
        };
    }, [dailyLogs, year, month]);

    const handleGenerateAnalysis = async () => {
        setIsLoading(true);
        setAiAnalysis('');
        const last30DaysLogs = Object.values(dailyLogs)
            .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, 30);
        const report = await getMoodAnalysis(last30DaysLogs, habits);
        setAiAnalysis(report);
        setIsLoading(false);
    };

    const formatAIReport = (report: string) => {
        return report
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\* (.*)/g, '<li class="ml-4">$1</li>')
            .replace(/(<\/li>)+/g, '</li>')
            .replace(/<li>/g, '<ul><li>')
            .replace(/<\/li> /g, '</li></ul>')
            .replace(/\n/g, '<br />');
    };

    const changeMonth = (offset: number) => {
        setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + offset, 1));
    };

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <div className="space-y-6 animate-fade-in-up">
            <div className="text-center">
                <div className="mx-auto w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mb-3">
                    <MoodIcon className="w-7 h-7 text-yellow-600" />
                </div>
                <h2 className="text-3xl font-bold text-neutral-800">Your Mood Tracker</h2>
                <p className="text-neutral-700 mt-2 max-w-2xl mx-auto">Visualize your emotional patterns and gain insights into your well-being.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-neutral-200/80">
                    <div className="flex justify-between items-center mb-4">
                        <button onClick={() => changeMonth(-1)} className="p-2 rounded-full hover:bg-neutral-100">&lt;</button>
                        <h3 className="text-xl font-bold text-neutral-800">
                            {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                        </h3>
                        <button onClick={() => changeMonth(1)} className="p-2 rounded-full hover:bg-neutral-100">&gt;</button>
                    </div>
                    <div className="grid grid-cols-7 gap-1 text-center">
                        {weekDays.map(day => <div key={day} className="font-semibold text-neutral-700 text-sm">{day}</div>)}
                        {Array.from({ length: firstDayOfMonth }).map((_, i) => <div key={`empty-${i}`} />)}
                        {Array.from({ length: monthDays }).map((_, day) => {
                            const date = new Date(year, month, day + 1);
                            const dateString = date.toISOString().split('T')[0];
                            const log = dailyLogs[dateString];
                            const mood = log?.mood;
                            const moodInfo = mood ? MOOD_OPTIONS.find(m => m.value === mood) : null;
                            const moodColor = mood ? MOOD_COLORS[mood] : null;

                            return (
                                <div key={day} className={`h-16 flex flex-col items-center justify-center rounded-lg border ${moodColor ? `${moodColor.bg} ${moodColor.text}` : 'bg-neutral-50 border-neutral-200/80'}`}>
                                    <span className="text-sm font-medium">{day + 1}</span>
                                    {moodInfo && <span className="text-2xl">{moodInfo.emoji}</span>}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-200/80">
                        <h3 className="font-bold text-neutral-800 mb-4 text-xl">Monthly Stats</h3>
                        <div className="space-y-2 text-neutral-700">
                            <div className="flex justify-between"><span>Average Mood:</span> <span className="font-semibold">{moodStats.average}</span></div>
                            <div className="flex justify-between"><span>Days Logged:</span> <span className="font-semibold">{moodStats.loggedDays}/{monthDays}</span></div>
                        </div>
                        <div className="h-40 mt-4">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={50} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                                        {pieData.map((entry, index) => {
                                            const moodOption = MOOD_OPTIONS.find(opt => opt.emoji === entry.name);
                                            const colorClass = moodOption ? `var(--color-mood-${moodOption.value})` : '#8884d8';
                                            return <Cell key={`cell-${index}`} fill={Object.values(MOOD_COLORS)[(moodOption?.value || 1) - 1].bg.replace('bg-', 'var(--tw-color-')} />
                                        })}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-200/80">
                <h3 className="text-xl font-bold text-neutral-800 mb-4">AI Mood Analysis</h3>
                {!aiAnalysis && !isLoading && (
                    <div className="text-center py-4">
                        <p className="text-neutral-700 mb-4">Let DisciplineAI analyze your mood patterns and provide personalized insights.</p>
                        <button onClick={handleGenerateAnalysis} className="bg-primary text-white font-semibold px-5 py-2.5 rounded-lg hover:bg-primary-light transition-colors shadow-sm">
                            Analyze My Mood
                        </button>
                    </div>
                )}
                {isLoading && (
                    <div className="flex justify-center items-center py-8">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
                        <p className="ml-3 text-neutral-700">Thinking about your trends...</p>
                    </div>
                )}
                {aiAnalysis && (
                    <div className="prose prose-sm max-w-none text-neutral-700 p-4 bg-neutral-50 rounded-lg">
                        <div dangerouslySetInnerHTML={{ __html: formatAIReport(aiAnalysis) }} />
                    </div>
                )}
            </div>
        </div>
    );
};

export default MoodTracker;
