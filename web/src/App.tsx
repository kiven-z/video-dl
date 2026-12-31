import { QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';
import { RouterProvider } from 'react-router-dom';

import { i18n } from '@/app/i18n';
import { queryClient } from '@/app/tan-query';
import { DialogProvider } from '@/components/dialog';
import { DirectionProvider } from '@/components/ui/direction';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { PreferencesProvider, usePreferences } from '@/config/preferences-provider';
import { router } from '@/router';

function AppProviders() {
  const { preferences } = usePreferences();

  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <DirectionProvider dir={preferences.direction}>
          <TooltipProvider>
            <DialogProvider>
              <RouterProvider future={{ v7_startTransition: true }} router={router} />
              <Toaster position="top-right" />
            </DialogProvider>
          </TooltipProvider>
        </DirectionProvider>
      </QueryClientProvider>
    </I18nextProvider>
  );
}

function App() {
  return (
    <PreferencesProvider>
      <AppProviders />
    </PreferencesProvider>
  );
}

export default App;
