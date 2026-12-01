/* eslint-disable react-refresh/only-export-components */
// AppContext.tsx
import React, { createContext, useState, useContext, useEffect, useCallback, type ReactNode } from 'react';
import { connectMqtt, disconnectMqtt } from './mqttService';
import type { RuntimeConfig } from './runtimeConfig';

// 1. Define the shape of your context value
interface AppContextType {
    temp: number;
    humidity: number;
    count: number;
    increment: (val: number) => void;
    reset: () => void;
    currentDate: Date;
    mqttConnected: boolean;
    lastSensorAt: number | null;
    clockPrecisionMs: number;
}

// 2. Create the Context object
// Provide a default value that matches AppContextType.
// This default value is used when a component consumes the context
// without a matching Provider above it in the tree.
const AppContext = createContext<AppContextType | undefined>(undefined);

// 3. Create the Provider component
interface AppProviderProps {
    children: ReactNode; // ReactNode type for children prop
    config: RuntimeConfig;
}


export const AppProvider: React.FC<AppProviderProps> = ({ children, config }) => {
    const [count, setCount] = useState(0);
    const [temp, setTemp] = useState(25);
    const [humidity, setHumidity] = useState(50);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [mqttConnected, setMqttConnected] = useState(false);
    const [lastSensorAt, setLastSensorAt] = useState<number | null>(null);
    const [clockPrecisionMs, setClockPrecisionMs] = useState(0);

    // MQTT connect on mount
    useEffect(() => {
        const topics = {
            temp: config.mqttTempTopic,
            humidity: config.mqttHumidityTopic,
        };
        connectMqtt(config.mqttUrl, topics, (data) => {
            let receivedSensorData = false;
            if (typeof data.temp === 'number' && Number.isFinite(data.temp)) { setTemp(data.temp); receivedSensorData = true; }
            if (typeof data.humidity === 'number' && Number.isFinite(data.humidity)) { setHumidity(data.humidity); receivedSensorData = true; }
            if (receivedSensorData) {
                setLastSensorAt(Date.now());
                console.info('[MQTT] Sensor data received');
            }
        }, (connected) => {
            setMqttConnected(connected);
            console.info(`[MQTT] Application status: ${connected ? 'connected' : 'offline'}`);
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
        mqttConnected,
        lastSensorAt,
        clockPrecisionMs,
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
    }, [config]);

    useEffect(() => {
        let previous = performance.now();
        const intervalId = setInterval(() => {
            const now = performance.now();
            setClockPrecisionMs(Math.round(now - previous));
            previous = now;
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
