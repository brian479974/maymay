import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { importFromOldSite } from './migrate-from-muse';
import './styles.css';
import './theme-sage.css';
import './hairstyle.css';

// 舊網址 muse.toai.tw 轉過來時，先把收藏等資料補進來，App 才讀得到
importFromOldSite();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
