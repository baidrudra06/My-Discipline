import React from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import CircularProgress from './CircularProgress';
import { FootstepsIcon } from './icons';

const StepsTracker: React.FC = () => {
    const [isGoogleFitConnected, setIsGoogleFitConnected] = useLocalStorage('isGoogleFitConnected', false);
    const [dailySteps, setDailySteps] = useLocalStorage('dailySteps', 0);
    const stepGoal = 10000;

    const handleConnect = () => {
        // In a real app, this would trigger the Google Fit OAuth flow.
        // For this demo, we'll simulate a successful connection.
        setIsGoogleFitConnected(true);
        // Set some mock data
        setDailySteps(Math.floor(Math.random() * 8000) + 1000); // Random steps between 1000-9000
    };

    const handleDisconnect = () => {
        setIsGoogleFitConnected(false);
        setDailySteps(0);
    };

    const progressPercentage = (dailySteps / stepGoal) * 100;

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-200/80 flex flex-col items-center justify-center">
            <div className="flex items-center gap-2 mb-4">
                <FootstepsIcon className="w-6 h-6 text-green-500" />
                <h3 className="font-bold text-neutral-800 text-xl">Daily Steps</h3>
            </div>
            
            {isGoogleFitConnected ? (
                <>
                    <div className="relative">
                        <CircularProgress progress={progressPercentage} color="green" />
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-4xl font-bold text-green-600">{dailySteps.toLocaleString()}</span>
                            <span className="text-lg text-neutral-400">/ {stepGoal.toLocaleString()}</span>
                        </div>
                    </div>
                    <div className="text-center mt-4">
                        <p className="text-sm text-neutral-500">Synced from Google Fit</p>
                        <button onClick={handleDisconnect} className="text-xs text-red-500 hover:underline mt-1">Disconnect</button>
                    </div>
                </>
            ) : (
                <div className="text-center py-8 flex flex-col justify-center items-center h-full">
                    <p className="text-neutral-700 mb-4">Connect to Google Fit to automatically track your steps.</p>
                    <button 
                        onClick={handleConnect}
                        className="bg-neutral-800 text-white font-semibold px-4 py-2 rounded-lg hover:bg-neutral-900 transition-colors shadow-sm flex items-center gap-2 mx-auto"
                    >
                        <img src="https://www.gstatic.com/images/branding/product/1x/gfit_24dp.png" alt="Google Fit" className="w-5 h-5 bg-white rounded-full"/>
                        Connect Google Fit
                    </button>
                </div>
            )}
        </div>
    );
};

export default StepsTracker;
