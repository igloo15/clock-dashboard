import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { AppProvider } from './AppContext';
import { loadRuntimeConfig } from './runtimeConfig';

const root = createRoot(document.getElementById('root')!);
loadRuntimeConfig().then((config) => root.render(<AppProvider config={config}><App /></AppProvider>));


