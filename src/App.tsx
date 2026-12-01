
import styles from './App.module.css';
import ClockArea from './components/ClockArea';
import { useAppContext } from './AppContext';




function App() {


  // Empty dependency array means this effect runs only once on mount

  return (
    <>
      <DashboardHeader />
      <div className={styles.contentWrapper}>
        <ClockArea />
      </div>
    </>

  );
}

function DashboardHeader() {
  const { mqttConnected } = useAppContext();
  return <header className={styles.topbar}>
    <div className={styles.brand}>// clock_dashboard</div>
    <nav className={styles.nav}><span>01 CLOCKS</span><span>02 TELEMETRY</span><span>03 CONTROLS</span></nav>
    <div className={`${styles.status} ${mqttConnected ? styles.online : styles.offline}`}><span /> {mqttConnected ? 'SYSTEM NOMINAL' : 'SYSTEM OFFLINE'}</div>
  </header>;
}

export default App;
