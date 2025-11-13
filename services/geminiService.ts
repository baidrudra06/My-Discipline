
import { GoogleGenAI } from "@google/genai";
import { DailyLog, Habit } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY is not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const generateContentWithGuard = async (prompt: string) => {
    if(!API_KEY) return "AI features are disabled. Please set your API_KEY.";
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        return "An error occurred while communicating with the AI. Please check your API key and try again.";
    }
}

export const getDailyCheckIn = async (userName: string, habits: Habit[], log: DailyLog | undefined) => {
  const completedHabits = log ? habits.filter(h => log.habits[h.id] === 'completed').map(h => h.name) : [];
  const missedHabits = log ? habits.filter(h => log.habits[h.id] === 'missed').map(h => h.name) : [];

  const prompt = `You are DisciplineAI, a calm, encouraging, and accountability-driven mentor.
  Your user's name is ${userName}.
  Today's progress:
  - Completed Habits: ${completedHabits.join(', ') || 'None'}
  - Missed Habits: ${missedHabits.join(', ') || 'None'}
  - Sleep: ${log?.sleep || 'Not logged'} hours
  - Mood: ${log?.mood || 'Not logged'} out of 5

  Start a conversation with the user.
  1. Greet them by name and ask how their day was or how their focus was.
  2. Briefly summarize their progress for today based on the data.
  3. Offer encouragement.
  4. Provide one specific, actionable suggestion for tomorrow.
  Keep your response concise, supportive, and under 70 words.`;

  return generateContentWithGuard(prompt);
};


export const getProgressInsight = async (logs: DailyLog[], habits: Habit[]) => {
    const dataSummary = logs.map(log => ({
        date: log.date,
        completed_habits: habits.filter(h => log.habits[h.id] === 'completed').length,
        sleep: log.sleep,
        mood: log.mood,
    }));

    const prompt = `You are DisciplineAI. Analyze the user's progress from the last ${logs.length} days.
    Data: ${JSON.stringify(dataSummary)}
    
    Identify one key trend or correlation (e.g., "I noticed when your sleep drops, habit completion tends to follow").
    Provide a short, actionable insight based on this trend.
    Keep the tone encouraging and the entire response under 60 words.`;

    return generateContentWithGuard(prompt);
}

export const summarizeJournal = async (journalEntry: string) => {
    const prompt = `You are DisciplineAI. The user has shared their journal entry.
    Entry: "${journalEntry}"

    Read the entry and provide a one or two-sentence summary that reflects the main sentiment or theme (e.g., "It sounds like you felt productive but also a bit overwhelmed.").
    End with a supportive closing remark.
    Keep the entire response under 50 words.`;
    
    return generateContentWithGuard(prompt);
}

export const getGoalSettingSuggestion = async (logs: DailyLog[], habits: Habit[]) => {
    const recentLogs = logs.slice(-7);
    const summary = recentLogs.map(log => ({
        completedHabits: habits.filter(h => log.habits[h.id] === 'completed').map(h => h.name),
        missedHabits: habits.filter(h => log.habits[h.id] === 'missed').map(h => h.name),
        sleep: log.sleep,
        mood: log.mood,
    }));

    const prompt = `You are DisciplineAI, an accountability-driven mentor.
    The user wants to set a new discipline goal for the next 7 days.
    Analyze their recent data: ${JSON.stringify(summary)}

    Based on this data, suggest ONE specific, measurable, and challenging (but achievable) goal. Focus on an area for improvement.
    Phrase it as a direct action. For example: "Read 10 pages every day" or "Avoid social media before 9 AM".

    IMPORTANT: Your response must ONLY be the goal description itself, without any conversational text.
    Example of a perfect response:
    Meditate for 15 minutes daily.`;

    return generateContentWithGuard(prompt);
}

export const getMonthlyDisciplineReport = async (logs: DailyLog[], habits: Habit[]) => {
    const dataSummary = logs.map(log => ({
        date: log.date,
        completed_habits_count: habits.filter(h => log.habits[h.id] === 'completed').length,
        total_habits: habits.length,
        sleep: log.sleep,
        mood: log.mood,
    }));

    const prompt = `You are DisciplineAI, a calm, encouraging, and insightful mentor.
    Analyze the user's progress from the last ${logs.length} days.
    Data: ${JSON.stringify(dataSummary)}
    
    Your task is to generate a "Monthly Discipline Report".
    1.  Start with a positive and encouraging opening sentence summarizing the user's effort over the period.
    2.  Identify 2-3 key trends or correlations from the data. For example, "I noticed that on days you get more than 8 hours of sleep, your habit completion rate increases by an average of 20%." or "Your mood seems to be consistently higher on weekends."
    3.  Based on these trends, provide 2-3 actionable coaching tips to help them improve their discipline and consistency for the next month.
    4.  Keep the tone supportive and motivational. Use markdown for formatting, like using bullet points (* Tip) for the tips and bolding (**text**) for emphasis.
    
    Keep the entire response concise and easy to read.`;

    return generateContentWithGuard(prompt);
}

export const getMoodAnalysis = async (logs: DailyLog[], habits: Habit[]) => {
    const dataSummary = logs.map(log => ({
        date: log.date,
        mood: log.mood,
        sleep: log.sleep,
        completed_habits_count: habits.filter(h => log.habits[h.id] === 'completed').length,
    }));

    const prompt = `You are DisciplineAI, an insightful and empathetic mindset coach.
    Analyze the user's mood data from the last ${logs.length} days.
    Data: ${JSON.stringify(dataSummary)}
    
    Your task is to provide a brief mood analysis report.
    1.  Start with an overall observation of the mood trend for the period (e.g., "Overall, it seems like you've had a positive month...").
    2.  Identify one or two interesting correlations. For instance, "I noticed your mood tends to be higher on days when you complete more than 5 habits," or "There seems to be a strong link between getting over 7 hours of sleep and a better mood the next day."
    3.  Provide one actionable, encouraging tip based on your analysis to help the user improve their well-being.
    4.  Use markdown for formatting (**bold** text, bullet points * like this).
    
    Keep the entire response concise, supportive, and under 100 words.`;

    return generateContentWithGuard(prompt);
};

export const getDietPlan = async (currentWeight: string, targetWeight: string, dietPreference: 'veg' | 'non-veg') => {
    const prompt = `You are DisciplineAI, a knowledgeable nutrition and fitness coach.
The user wants a personalized diet plan.
User's details:
- Current Weight: ${currentWeight} kg
- Target Weight: ${targetWeight} kg
- Dietary Preference: ${dietPreference}

Generate a sample one-day diet plan to help them achieve their weight loss goal.
The plan should be healthy, balanced, and realistic.
Structure the response with headings for Breakfast, Lunch, Dinner, and Snacks. Use markdown for formatting.
For each meal, suggest 1-2 options and include approximate portion sizes or calorie counts.
Keep the tone encouraging and professional.`;

    return generateContentWithGuard(prompt);
};
