import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';

import App from './App.tsx';
import { queryClient } from './app/tan-query';

import { i18n } from '@/app/i18n';
import { DialogProvider } from '@/components/dialog';
import { DirectionProvider } from '@/components/ui/direction';
import { TooltipProvider } from '@/components/ui/tooltip';
import { applyHydratedUiPreferences } from '@/core/preferences/apply';
import { useDirectionPreferencesStore } from '@/store/preferences/direction-preferences';
import '@/styles/globals.css';

async function bootstrap() {
  await applyHydratedUiPreferences();

  const direction = useDirectionPreferencesStore.getState().direction;

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <I18nextProvider i18n={i18n}>
        <QueryClientProvider client={queryClient}>
          <DirectionProvider dir={direction === 'rtl' ? 'rtl' : 'ltr'}>
            <TooltipProvider>
              <DialogProvider>
                <App />
              </DialogProvider>
            </TooltipProvider>
          </DirectionProvider>
        </QueryClientProvider>
      </I18nextProvider>
    </React.StrictMode>
  );
}

void bootstrap();
