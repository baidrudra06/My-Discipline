import React, { useState } from 'react';
import { getDietPlan } from '../services/geminiService';
import { DietIcon } from './icons';

interface Meal {
    title: string;
    content: string;
}

const parseDietPlan = (plan: string): Meal[] => {
    const mealTitles = ["Breakfast", "Lunch", "Dinner", "Snacks"];
    const meals: Meal[] = [];
    
    // Use a regex that can split the string by meal titles, keeping the delimiter
    const parts = plan.split(/(\*\*Breakfast\*\*|\*\*Lunch\*\*|\*\*Dinner\*\*|\*\*Snacks\*\*|Breakfast:|Lunch:|Dinner:|Snacks:)/g);
    
    for (let i = 1; i < parts.length; i += 2) {
        const titleRaw = parts[i];
        const content = parts[i + 1] ? parts[i + 1].trim() : '';

        // Normalize title
        const title = mealTitles.find(t => titleRaw.includes(t)) || "Meal";
        
        if (content) {
            meals.push({ title, content });
        }
    }

    if (meals.length === 0 && plan) {
        return [{ title: "Your Personalized Diet Plan", content: plan }];
    }

    return meals;
};

const DietPlanDisplay: React.FC<{ plan: string }> = ({ plan }) => {
    const meals = parseDietPlan(plan);
    const mealIcons: Record<string, string> = {
        Breakfast: "☀️",
        Lunch: "🥗",
        Dinner: "🌙",
        Snacks: "🍎",
    };

    return (
        <div className="bg-neutral-50 p-4 sm:p-6 rounded-lg border border-neutral-200/80">
            <h3 className="text-xl font-bold text-neutral-800 mb-4">Here is your sample plan:</h3>
            <div className="space-y-4">
                {meals.map((meal, index) => (
                    <div key={index} className="bg-white p-4 rounded-lg shadow-sm border border-neutral-200/60">
                        <h4 className="font-bold text-lg text-neutral-800 mb-2">{mealIcons[meal.title] || '🍴'} {meal.title}</h4>
                        <div 
                            className="prose prose-sm max-w-none text-neutral-700 whitespace-pre-wrap" 
                            dangerouslySetInnerHTML={{ __html: meal.content.replace(/\n/g, '<br />').replace(/\*(.*?)\*/g, '<em>$1</em>') }}
                        />
                    </div>
                ))}
            </div>
            <p className="text-xs text-neutral-700 mt-6 p-3 bg-yellow-100/70 border border-yellow-200/80 rounded-md italic">
                <strong>Disclaimer:</strong> This is an AI-generated sample plan. For specific health conditions or nutritional needs, please consult a healthcare professional.
            </p>
        </div>
    );
};


const DietPlanner: React.FC = () => {
    const [currentWeight, setCurrentWeight] = useState('');
    const [targetWeight, setTargetWeight] = useState('');
    const [dietPreference, setDietPreference] = useState<'veg' | 'non-veg'>('veg');
    const [dietPlan, setDietPlan] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleGeneratePlan = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentWeight || !targetWeight) {
            setError('Please enter both current and target weight.');
            return;
        }
        setError('');
        setIsLoading(true);
        setDietPlan('');

        const plan = await getDietPlan(currentWeight, targetWeight, dietPreference);
        setDietPlan(plan);
        setIsLoading(false);
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-200/80 w-full max-w-4xl mx-auto animate-fade-in-up">
            <div className="text-center mb-6">
                 <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-3">
                    <DietIcon className="w-7 h-7 text-green-600" />
                </div>
                <h2 className="text-3xl font-bold text-neutral-800">AI Diet Planner</h2>
                <p className="text-neutral-700 mt-2 max-w-2xl mx-auto">Enter your details to receive a personalized one-day sample diet plan from DisciplineAI.</p>
            </div>

            <form onSubmit={handleGeneratePlan} className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 p-6 bg-neutral-50 rounded-lg border border-neutral-200/80">
                <div>
                    <label htmlFor="current-weight" className="block text-sm font-medium text-gray-700">Current Weight (kg)</label>
                    <input
                        type="number"
                        id="current-weight"
                        value={currentWeight}
                        onChange={(e) => setCurrentWeight(e.target.value)}
                        placeholder="e.g., 80"
                        className="mt-1 w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                </div>
                <div>
                    <label htmlFor="target-weight" className="block text-sm font-medium text-gray-700">Target Weight (kg)</label>
                    <input
                        type="number"
                        id="target-weight"
                        value={targetWeight}
                        onChange={(e) => setTargetWeight(e.target.value)}
                        placeholder="e.g., 75"
                        className="mt-1 w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Dietary Preference</label>
                    <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" name="diet" value="veg" checked={dietPreference === 'veg'} onChange={() => setDietPreference('veg')} className="h-4 w-4 text-secondary focus:ring-secondary border-gray-300" />
                            Vegetarian
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" name="diet" value="non-veg" checked={dietPreference === 'non-veg'} onChange={() => setDietPreference('non-veg')} className="h-4 w-4 text-secondary focus:ring-secondary border-gray-300" />
                            Non-Vegetarian
                        </label>
                    </div>
                </div>
                 <div className="md:col-span-2">
                    <button type="submit" disabled={isLoading} className="w-full bg-secondary text-white font-semibold px-4 py-3 rounded-lg hover:bg-green-600 transition-colors disabled:bg-green-300 shadow-sm">
                        {isLoading ? 'Generating Plan...' : 'Generate Diet Plan'}
                    </button>
                    {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
                </div>
            </form>

            <div className="mt-4">
                {isLoading && (
                     <div className="text-center p-8">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                        <p className="mt-4 text-neutral-700">DisciplineAI is preparing your plan...</p>
                    </div>
                )}
                {dietPlan && <DietPlanDisplay plan={dietPlan} />}
            </div>
        </div>
    );
};

export default DietPlanner;