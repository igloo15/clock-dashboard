import { useEffect, useState, type FC } from 'react';
import styles from './ButtonArea.module.css';
import { useAppContext } from '../AppContext';

const refreshWindow = () => {
    window.location.reload();
};

const FULLSCREEN_INTENT_KEY = 'clock-dashboard-fullscreen-intent';

const ButtonArea: FC = () => {

    const { count, increment, reset } = useAppContext();
    const [countUp, setCountUp] = useState(false);
    const [alarmAt, setAlarmAt] = useState<number | null>(null);
    const [fullscreen, setFullscreen] = useState(() => Boolean(document.fullscreenElement));
    const [fullscreenPending, setFullscreenPending] = useState(() => {
        return window.localStorage.getItem(FULLSCREEN_INTENT_KEY) === 'true' && !document.fullscreenElement;
    });

    useEffect(() => {
        if (!countUp) return;
        const intervalId = window.setInterval(() => increment(0.05), 50);
        return () => window.clearInterval(intervalId);
    }, [countUp, increment]);

    useEffect(() => {
        if (alarmAt !== null && count >= alarmAt) {
            window.alert('Alarm reached');
            setAlarmAt(null);
        }
    }, [alarmAt, count]);

    useEffect(() => {
        const onFullscreenChange = () => {
            const active = Boolean(document.fullscreenElement);
            setFullscreen(active);
            if (active) setFullscreenPending(false);
        };
        document.addEventListener('fullscreenchange', onFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
    }, []);

    const toggleFullscreen = async () => {
        try {
            if (document.fullscreenElement) {
                await document.exitFullscreen();
                window.localStorage.setItem(FULLSCREEN_INTENT_KEY, 'false');
            } else {
                await document.documentElement.requestFullscreen();
                window.localStorage.setItem(FULLSCREEN_INTENT_KEY, 'true');
                setFullscreenPending(false);
            }
        } catch (error) {
            console.error('Fullscreen request failed:', error);
        }
    };

    const setAlarm = (minutes: number) => {
        setAlarmAt(count + minutes * 60);
        setCountUp(true);
    };

    const clearCount = () => {
        setAlarmAt(null);
        reset();
    };


    return (
        <div className={styles.buttonArea}>
            <h2>Controls</h2>
            <div className={styles.buttonAreaControls}>
                <button
                    className={countUp ? styles.active : undefined}
                    aria-pressed={countUp}
                    onClick={() => setCountUp(value => !value)}
                >
                    {!countUp ? 'Start' : 'Stop'} Countup
                </button>
                <button onClick={clearCount}>Reset Countup</button>
                <button onClick={() => setAlarm(15)}>Set Alarm 15 Minutes</button>
                <button onClick={() => setAlarm(30)}>Set Alarm 30 Minutes</button>
                <button onClick={() => setAlarm(60)}>Set Alarm 1 Hour</button>
                <button onClick={() => setAlarm(120)}>Set Alarm 2 Hours</button>
                <button onClick={toggleFullscreen}>{fullscreen ? 'Exit' : fullscreenPending ? 'Restore' : 'Enter'} Fullscreen</button>
                <button onClick={refreshWindow}>Refresh Clocks</button>
            </div>
        </div>

    );
};

export default ButtonArea;
