import React, { useState, useEffect, useRef } from 'react';
import { Message, Habit, DailyLog, WeeklyGoal } from '../types';
import { getDailyCheckIn, getGoalSettingSuggestion } from '../services/geminiService';
import { AiIcon, TargetIcon } from './icons';

interface AiAssistantProps {
  userName: string;
  habits: Habit[];
  dailyLogs: Record<string, DailyLog>;
  todayLog: DailyLog;
  addWeeklyGoal: (goalText: string) => void;
}

const AiAssistant: React.FC<AiAssistantProps> = ({ userName, habits, dailyLogs, todayLog, addWeeklyGoal }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const fetchInitialMessage = async () => {
      setIsLoading(true);
      const initialMessage = await getDailyCheckIn(userName, habits, todayLog);
      setMessages([
        { id: '1', text: initialMessage, sender: 'ai', timestamp: Date.now() },
      ]);
      setIsLoading(false);
    };
    fetchInitialMessage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  const handleSuggestGoal = async () => {
    setIsLoading(true);
    const last7DaysLogs = Object.values(dailyLogs)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 7);
    const goalSuggestion = await getGoalSettingSuggestion(last7DaysLogs, habits);

    const aiMessage: Message = {
      id: Date.now().toString(),
      text: `Based on your recent activity, here's a suggested goal for the next 7 days: "${goalSuggestion}". Would you like to set this as your weekly goal?`,
      sender: 'ai',
      timestamp: Date.now(),
      metadata: {
          isGoalSuggestion: true,
          goalText: goalSuggestion,
      }
    };
    setMessages(prev => [...prev, aiMessage]);
    setIsLoading(false);
  }

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() === '' || isLoading) return;
    
    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: Date.now(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    
    // Check if the user is responding to a goal suggestion
    const lastAiMessage = messages.slice().reverse().find(m => m.sender === 'ai');
    if (lastAiMessage?.metadata?.isGoalSuggestion && lastAiMessage.metadata.goalText) {
        const positiveResponses = ['yes', 'ok', 'sure', 'accept', 'do it', 'sounds good'];
        if (positiveResponses.some(res => input.toLowerCase().includes(res))) {
            addWeeklyGoal(lastAiMessage.metadata.goalText);
            const confirmationMessage: Message = {
                id: (Date.now() + 1).toString(),
                text: "Great! I've set that as your weekly goal. You can track it on your dashboard.",
                sender: 'ai',
                timestamp: Date.now(),
            };
            setMessages(prev => [...prev, confirmationMessage]);
        } else {
             const rejectionMessage: Message = {
                id: (Date.now() + 1).toString(),
                text: "No problem. We can set a different goal later. What else is on your mind?",
                sender: 'ai',
                timestamp: Date.now(),
            };
            setMessages(prev => [...prev, rejectionMessage]);
        }
    } else {
      // Mock generic AI response
      setTimeout(() => {
          const aiResponse: Message = {
              id: (Date.now() + 1).toString(),
              text: "That's an interesting thought. Consistency is what separates winners from wannabes. How can you apply that idea today?",
              sender: 'ai',
              timestamp: Date.now()
          };
          setMessages(prev => [...prev, aiResponse]);
      }, 1500);
    }

    setTimeout(() => setIsLoading(false), 1500);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg w-full max-w-2xl mx-auto flex flex-col h-[70vh] border border-neutral-200/80 animate-fade-in-up">
        <div className="p-4 border-b border-neutral-200 flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <AiIcon className="w-6 h-6 text-primary-dark" />
            </div>
            <div>
                <h2 className="text-lg font-bold text-neutral-800">DisciplineAI</h2>
                <p className="text-sm text-neutral-700">Your personal discipline mentor</p>
            </div>
        </div>
      <div className="flex-grow p-4 overflow-y-auto space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex items-end gap-2 animate-fade-in-up ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.sender === 'ai' && (
              <div className="w-8 h-8 bg-neutral-200 rounded-full flex items-center justify-center flex-shrink-0">
                <AiIcon className="w-5 h-5 text-neutral-700"/>
              </div>
            )}
            <div
              className={`max-w-xs md:max-w-md p-3 rounded-2xl shadow-sm ${
                msg.sender === 'user' ? 'bg-primary text-white rounded-br-none' : 'bg-neutral-100 text-neutral-800 rounded-bl-none'
              }`}
            >
              <p className="text-sm">{msg.text}</p>
            </div>
          </div>
        ))}
        {isLoading && (
            <div className="flex items-end gap-2 justify-start animate-fade-in-up">
                 <div className="w-8 h-8 bg-neutral-200 rounded-full flex items-center justify-center flex-shrink-0">
                    <AiIcon className="w-5 h-5 text-neutral-700"/>
                </div>
                <div className="max-w-xs md:max-w-md p-3 rounded-2xl bg-neutral-100 text-neutral-800 rounded-bl-none">
                    <div className="flex items-center space-x-1">
                        <span className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce delay-0"></span>
                        <span className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce delay-150"></span>
                        <span className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce delay-300"></span>
                    </div>
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 border-t border-neutral-200 bg-neutral-50/50 rounded-b-2xl">
        <div className="mb-2">
            <button onClick={handleSuggestGoal} disabled={isLoading} className="w-full flex items-center justify-center gap-2 text-sm bg-accent/10 text-accent font-semibold px-3 py-2 rounded-lg hover:bg-accent/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                <TargetIcon className="w-5 h-5" /> Suggest a Weekly Goal
            </button>
        </div>
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="How was your focus today?"
            className="flex-grow p-3 border border-neutral-300 rounded-full focus:ring-2 focus:ring-primary focus:outline-none"
            disabled={isLoading}
          />
          <button type="submit" className="bg-primary text-white p-3 rounded-full hover:bg-primary-light transition-colors disabled:bg-primary/50" disabled={isLoading}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h14M12 5l7 7-7 7" /></svg>
          </button>
        </form>
      </div>
    </div>
  );
};

export default AiAssistant;