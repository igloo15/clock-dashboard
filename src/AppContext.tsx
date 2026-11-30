// AppContext.tsx
import React, { createContext, useState, useContext, useEffect, type ReactNode } from 'react';
import { connectMqtt, disconnectMqtt } from './mqttService';

// 1. Define the shape of your context value
interface AppContextType {
    temp: number;
    setTemp: (temp: number) => void; // Optional setter for temp
    humidity: number;
    setHumidity: (humidity: number) => void; // Optional setter for humidity
    count: number;
    increment: (val: number) => void;
    setValue: (val: number) => void;
    reset: () => void;
    message: string;
    setMessage: (msg: string) => void;
    currentDate: Date;
    setDate: (date: Date) => void;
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
    const [message, setMessage] = useState("Hello from AppContext!");
    const [currentDate, setCurrentDate] = useState(new Date());

    let version = '0.0.0';
    let index = 0;

    // MQTT connect on mount
    useEffect(() => {
        const brokerUrl = 'ws://mqtt.igloo15:4503'; // Change to your broker's WebSocket URL
        const topics = { temp: 'office/temp', humidity: 'office/humidity' };
        connectMqtt(brokerUrl, topics, (data) => {
            if (typeof data.temp === 'number') setTemp(data.temp);
            if (typeof data.humidity === 'number') setHumidity(data.humidity);
        });
        return () => disconnectMqtt();
    }, []);

    const increment = (val = 1) => setCount(prevCount => prevCount + val);
    const setValue = (val: number) => setCount(val);
    const reset = () => setCount(0);
    // The value that will be provided to consuming components
    const contextValue: AppContextType = {
        temp, // Example static value, replace with actual logic if needed
        setTemp,
        humidity, // Example static value, replace with actual logic if needed
        setHumidity,
        count,
        increment,
        setValue,
        reset,
        message,
        setMessage,
        currentDate,
        setDate: setCurrentDate
    };

    useEffect(() => {
        // Update the date every 50ms for smooth millisecond flip
        const intervalId = setInterval(() => {
            contextValue.setDate(new Date());// Trigger a re-render with the updated appState
            index++;
            if (index % 100 === 0) {
                index = 0; // Reset count every 5 seconds (100 * 50ms)
                fetch('./version.json').then(response => {
                    if (!response.ok) {
                        console.error('Failed to fetch version.json');
                        return;
                    }
                    const contentType = response.headers.get('content-type');

                    if (contentType && contentType.includes('application/json')) {
                        return response.json();
                    }
                    console.error('Response to fetch is not json');
                    return;

                }).then(data => {
                    if (data && data.version) {
                        if (version === '0.0.0') {
                            version = data.version; // Set initial version
                        } else if (data.version !== version) {
                            fetch(window.location.href, {
                                cache: 'no-cache',
                                headers: {
                                    'Cache-Control': 'no-cache'
                                }
                            }).then(() => {
                                window.location.reload();
                            });

                        }
                    }
                });
            }


        }, 50);

        // Cleanup function to clear the interval when the component unmounts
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