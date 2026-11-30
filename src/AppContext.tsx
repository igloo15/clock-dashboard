/* eslint-disable react-refresh/only-export-components */
// AppContext.tsx
import React, { createContext, useState, useContext, useEffect, useCallback, type ReactNode } from 'react';
import { connectMqtt, disconnectMqtt } from './mqttService';

// 1. Define the shape of your context value
interface AppContextType {
    temp: number;
    humidity: number;
    count: number;
    increment: (val: number) => void;
    reset: () => void;
    currentDate: Date;
}

// 2. Create the Context object
// Provide a default value that matches AppContextType.
// This default value is used when a component consumes the context
// without a matching Provider above it in the tree.
const AppContext = createContext<AppContextType | undefined>(undefined);

// 3. Create the Provider component
interface AppProviderProps {
    children: ReactNode; // ReactNode type for children prop
}


export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
    const [count, setCount] = useState(0);
    const [temp, setTemp] = useState(25);
    const [humidity, setHumidity] = useState(50);
    const [currentDate, setCurrentDate] = useState(new Date());

    // MQTT connect on mount
    useEffect(() => {
        const brokerUrl = import.meta.env.VITE_MQTT_URL ?? 'ws://mqtt.igloo15:4503';
        const topics = {
            temp: import.meta.env.VITE_MQTT_TEMP_TOPIC ?? 'office/temp',
            humidity: import.meta.env.VITE_MQTT_HUMIDITY_TOPIC ?? 'office/humidity',
        };
        connectMqtt(brokerUrl, topics, (data) => {
            if (typeof data.temp === 'number' && Number.isFinite(data.temp)) setTemp(data.temp);
            if (typeof data.humidity === 'number' && Number.isFinite(data.humidity)) setHumidity(data.humidity);
        });
        return () => disconnectMqtt();
    }, []);

    const increment = useCallback((val = 1) => setCount(prevCount => prevCount + val), []);
    const reset = useCallback(() => setCount(0), []);
    // The value that will be provided to consuming components
    const contextValue: AppContextType = {
        temp, // Example static value, replace with actual logic if needed
        humidity, // Example static value, replace with actual logic if needed
        count,
        increment,
        reset,
        currentDate,
    };

    useEffect(() => {
        let version: string | undefined;
        let requestInFlight = false;

        const checkVersion = async () => {
            if (requestInFlight) return;
            requestInFlight = true;
            try {
                const response = await fetch('/version.json', { cache: 'no-cache' });
                if (!response.ok) return;
                const data: unknown = await response.json();
                if (!data || typeof data !== 'object' || !('version' in data) || typeof data.version !== 'string') return;
                if (version && data.version !== version) window.location.reload();
                version = data.version;
            } catch (error) {
                console.error('Failed to check application version:', error);
            } finally {
                requestInFlight = false;
            }
        };

        void checkVersion();
        const intervalId = window.setInterval(() => void checkVersion(), 5000);
        return () => window.clearInterval(intervalId);
    }, []);

    useEffect(() => {
        const intervalId = setInterval(() => {
            setCurrentDate(new Date());
        }, 50);
        return () => clearInterval(intervalId);
    }, []);

    return (
        <AppContext.Provider value={contextValue}>
            {children}
        </AppContext.Provider>
    );
};

// 4. Create a custom Hook for easy consumption (optional but recommended)
export const useAppContext = () => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};
