import { useMemo, type FC } from 'react';
import styles from './ButtonArea.module.css';
import { useAppContext } from '../AppContext';

let fullscreen: boolean = false; // Track fullscreen state
let countUp = false;
//let countStartTime = Date.now();


const toggleFullscreen = () => {
    if (!fullscreen) {
        console.log("Entering fullscreen mode");
        document.documentElement.requestFullscreen();
    } else {
        console.log("Exiting fullscreen mode");
        document.exitFullscreen();
    }
    fullscreen = !fullscreen;
};

const refreshWindow = () => {
    window.location.reload();
};
const toggleCountUp = () => {
    countUp = !countUp;
}

const ButtonArea: FC = () => {

    const { currentDate, increment, reset } = useAppContext();

    useMemo(() => {
        if (countUp) {
            increment(0.05); // Increment by 50ms
        }
    }, [currentDate]);




    return (
        <div className={styles.buttonArea}>
            <h2>Controls</h2>
            <div className={styles.buttonAreaControls}>
                <button onClick={toggleCountUp}>{!countUp ? 'Start' : 'Stop'} Countup</button>
                <button onClick={reset}>Reset Countup</button>
                <button onClick={reset}>Set Alarm 15 Minutes</button>
                <button onClick={reset}>Set Alarm 30 Minutes</button>
                <button onClick={reset}>Set Alarm 1 Hour</button>
                <button onClick={reset}>Set Alarm 2 Hours</button>
                <button onClick={toggleFullscreen}>Toggle Fullscreen</button>
                <button onClick={refreshWindow}>Refresh Clocks</button>
            </div>
        </div>

    );
};

export default ButtonArea;