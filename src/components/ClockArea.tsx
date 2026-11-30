import type { FC } from 'react';
import styles from './ClockArea.module.css';
import FlipDiscClock from './FlipDiscClock';
import SecondaryClocks from './SecondaryClocks';
import { useAppContext } from '../AppContext';

const ClockArea: FC = () => {
    const { count, temp, humidity } = useAppContext();

    const formatCount = (count: number): string => {
        const hours = Math.floor((count / 60 / 60) % 24);
        const minutes = Math.floor((count / 60) % 60);
        const seconds = Math.round(count % 60);
        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    return (
        <div className={styles.clockArea}>
            {/* H1 is global, moved to global.css or could be here */}
            {/* <h1>World Clocks</h1> // Removed as it's in global now */}
            <FlipDiscClock />
            <SecondaryClocks />
            <div style={{ marginTop: '20px', fontSize: '1.5em', textAlign: 'center' }}>
                {formatCount(count)}
            </div>
            <div className={styles.tempHumidity}>
                <div className={styles.tempHumidityValue}>
                    <h3>Temp</h3>
                    {temp}°
                </div>
                <div className={styles.tempHumidityValue}>
                    <h3>Humidity</h3>
                    {humidity}%
                </div>
            </div>
        </div>
    );
};

export default ClockArea;
