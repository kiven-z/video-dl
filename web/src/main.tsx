import React from 'react';
import ReactDOM from 'react-dom/client';

import App from './App.tsx';

import { applyHydratedUiPreferences } from '@/core/preferences/apply';
import '@/styles/globals.css';

async function bootstrap() {
  await applyHydratedUiPreferences();

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

void bootstrap();
