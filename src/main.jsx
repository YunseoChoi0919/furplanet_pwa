import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import '@fontsource/jua';
import './style.css';
import './theme.css';

createRoot(document.querySelector('#app')).render(<StrictMode><App /></StrictMode>);

// 설치해서 쓸 수 있게 서비스 워커 등록 (개발 서버에서는 끔)
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');
