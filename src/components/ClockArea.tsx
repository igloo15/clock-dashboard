import type { FC } from 'react';
import styles from './ClockArea.module.css';
import FlipDiscClock from './FlipDiscClock';
import SecondaryClocks from './SecondaryClocks';
import ButtonArea from './ButtonArea';
import { useAppContext } from '../AppContext';

const SENSOR_STALE_AFTER_MS = 90_000;

const ClockArea: FC = () => {
    const { count, temp, humidity, currentDate, mqttConnected, lastSensorAt, clockPrecisionMs } = useAppContext();
    const sensorActive = mqttConnected && lastSensorAt !== null && Date.now() - lastSensorAt < SENSOR_STALE_AFTER_MS;
    const timezoneOffset = -currentDate.getTimezoneOffset();
    const timezoneSign = timezoneOffset >= 0 ? '+' : '-';
    const timezoneHours = String(Math.floor(Math.abs(timezoneOffset) / 60)).padStart(2, '0');
    const timezoneMinutes = String(Math.abs(timezoneOffset) % 60).padStart(2, '0');
    const timezone = `UTC${timezoneSign}${timezoneHours}:${timezoneMinutes}`;

    const formatCount = (count: number): string => {
        const hours = Math.floor((count / 60 / 60) % 24);
        const minutes = Math.floor((count / 60) % 60);
        const seconds = Math.round(count % 60);
        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    return (
        <div className={styles.clockArea}>
            <div className={styles.heroLabel}>SYS.TIME / LOCAL NODE / {timezone}</div>
            {/* <h1>World Clocks</h1> // Removed as it's in global now */}
            <FlipDiscClock />
            <div className={styles.heroMeta}>LOCAL CLOCK {currentDate instanceof Date ? 'ACTIVE' : 'OFFLINE'}&nbsp; | &nbsp;PRECISION {clockPrecisionMs}MS&nbsp; | &nbsp;SENSOR LINK {sensorActive ? 'ACTIVE' : 'OFFLINE'}</div>
            {!mqttConnected && <div className={styles.connectionHint}>MQTT broker unavailable — check VITE_MQTT_URL and browser console</div>}
            {mqttConnected && !sensorActive && <div className={styles.connectionHint}>MQTT connected — waiting for temperature/humidity data</div>}
            <div className={styles.dashboardGrid}>
            <section className={styles.panel}>
            <h2>[ WORLD_CLOCKS ]</h2><SecondaryClocks />
            </section><section className={styles.panel}>
            <h2>[ TELEMETRY ]</h2>
            <div className={styles.telemetry}>
                <div><span>COUNTUP</span><strong>
                {formatCount(count)}
                </strong></div><div><span>TEMP</span><strong>{temp}°</strong></div><div><span>HUMIDITY</span><strong>{humidity}%</strong></div>
            </div>
            <ButtonArea />
            </section></div>
        </div>
    );
};

export default ClockArea;
