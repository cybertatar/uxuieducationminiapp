import { createRoot } from 'react-dom/client';
import { App } from './App';
import { installChunkReloadHandler } from './lazy';
import { initTelegram } from './tg';
import './styles.css';

installChunkReloadHandler();
initTelegram();
createRoot(document.getElementById('root')!).render(<App />);
