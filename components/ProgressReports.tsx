import React, { useMemo, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DailyLog, Habit } from '../types';
import { ReportsIcon } from './icons';
import { getMonthlyDisciplineReport } from '../services/geminiService';

const ProgressReports: React.FC<{ dailyLogs: Record<string, DailyLog>, habits: Habit[] }> = ({ dailyLogs, habits }) => {
    const [aiReport, setAiReport] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const chartData = useMemo(() => {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29); // include today
        
        const dates = Array.from({ length: 30 }).map((_, i) => {
            const date = new Date(thirtyDaysAgo);
            date.setDate(date.getDate() + i);
            return date.toISOString().split('T')[0];
        });

        return dates.map(dateStr => {
            const log = dailyLogs[dateStr];
            const completed = log ? Object.values(log.habits).filter(s => s === 'completed').length : 0;
            const completionRate = habits.length > 0 ? (completed / habits.length) * 100 : 0;
            
            return {
                name: new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                sleep: log?.sleep || 0,
                mood: log?.mood || 0,
                habitCompletion: parseFloat(completionRate.toFixed(1)),
            };
        });
    }, [dailyLogs, habits]);

    const handleGenerateReport = async () => {
        setIsLoading(true);
        setAiReport('');
        const logs = Object.values(dailyLogs).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 30);
        const report = await getMonthlyDisciplineReport(logs, habits);
        setAiReport(report);
        setIsLoading(false);
    };
    
    // A simple function to format the AI response for display
    const formatAIReport = (report: string) => {
        return report
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\* (.*)/g, '<li class="ml-4">$1</li>')
            .replace(/(<\/li>)+/g, '</li>')
            .replace(/<li>/g, '<ul><li>')
            .replace(/<\/li> /g, '</li></ul>')
            .replace(/\n/g, '<br />');
    };

    return (
        <div className="space-y-6 animate-fade-in-up">
            <div className="text-center">
                <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                    <ReportsIcon className="w-7 h-7 text-blue-600" />
                </div>
                <h2 className="text-3xl font-bold text-neutral-800">Your Progress Report</h2>
                <p className="text-neutral-700 mt-2 max-w-2xl mx-auto">Visualize your trends and get personalized insights from your AI coach.</p>
            </div>
            
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-200/80">
                <h3 className="text-xl font-bold text-neutral-800 mb-4">AI Discipline Report (30-Day Analysis)</h3>
                {!aiReport && !isLoading && (
                    <div className="text-center py-4">
                        <p className="text-neutral-700 mb-4">Let DisciplineAI analyze your last 30 days of data to find patterns and provide actionable tips.</p>
                        <button onClick={handleGenerateReport} className="bg-primary text-white font-semibold px-5 py-2.5 rounded-lg hover:bg-primary-light transition-colors shadow-sm">
                            Generate My Report
                        </button>
                    </div>
                )}
                {isLoading && (
                    <div className="flex justify-center items-center py-8">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
                        <p className="ml-3 text-neutral-700">Analyzing your progress...</p>
                    </div>
                )}
                {aiReport && (
                    <div className="prose prose-sm max-w-none text-neutral-700 p-4 bg-neutral-50 rounded-lg">
                        <div dangerouslySetInnerHTML={{ __html: formatAIReport(aiReport) }} />
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-200/80">
                    <h3 className="font-bold text-neutral-800 mb-4 text-xl">30-Day Sleep Trend</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="name" tick={{fontSize: 12, fill: '#334155'}} axisLine={false} tickLine={false} />
                                <YAxis unit="h" domain={[0, 12]} tick={{fontSize: 12, fill: '#334155'}} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '0.5rem'}}/>
                                <Legend wrapperStyle={{fontSize: "14px"}}/>
                                <Line type="monotone" dataKey="sleep" stroke="#4f46e5" strokeWidth={2} name="Sleep (hrs)" dot={{ r: 3 }} activeDot={{ r: 5 }}/>
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-200/80">
                    <h3 className="font-bold text-neutral-800 mb-4 text-xl">30-Day Mood Average</h3>
                    <div className="h-64">
                         <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="name" tick={{fontSize: 12, fill: '#334155'}} axisLine={false} tickLine={false} />
                                <YAxis domain={[1, 5]} tick={{fontSize: 12, fill: '#334155'}} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '0.5rem'}}/>
                                <Legend wrapperStyle={{fontSize: "14px"}}/>
                                <Line type="monotone" dataKey="mood" stroke="#10b981" strokeWidth={2} name="Mood (1-5)" dot={{ r: 3 }} activeDot={{ r: 5 }}/>
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
             <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-200/80">
                <h3 className="font-bold text-neutral-800 mb-4 text-xl">30-Day Habit Completion Rate</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis dataKey="name" tick={{fontSize: 12, fill: '#334155'}} axisLine={false} tickLine={false} />
                            <YAxis unit="%" domain={[0, 100]} tick={{fontSize: 12, fill: '#334155'}} axisLine={false} tickLine={false}/>
                            <Tooltip cursor={{fill: 'rgba(139, 92, 246, 0.1)'}} contentStyle={{backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '0.5rem'}}/>
                             <Legend wrapperStyle={{fontSize: "14px"}}/>
                            <Bar dataKey="habitCompletion" fill="#8b5cf6" name="Completion %" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default ProgressReports;
