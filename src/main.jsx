// src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './i18n/index';
import './index.css';
import ErrorBoundary from '@/components/Shared/ErrorBoundary';
import { installChunkReloadHandler } from '@/utils/chunkReload';

// After a new deploy, an open tab may ask for page files that no longer
// exist — reload once to pick up the new version instead of crashing.
installChunkReloadHandler();

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
