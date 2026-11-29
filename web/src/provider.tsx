import { QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';

import { queryClient } from './app/tan-query';

import { i18n } from '@/app/i18n';
import { DialogProvider } from '@/components/dialog';
import { DirectionProvider } from '@/components/ui/direction';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useDirectionPreferencesStore } from '@/store/preferences/direction-preferences';
import { PropsWithChildren } from '@/type/type';

export function Provider({ children }: PropsWithChildren) {
  const direction = useDirectionPreferencesStore((state) => state.direction);

  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <DirectionProvider dir={direction === 'rtl' ? 'rtl' : 'ltr'}>
          <TooltipProvider>
            <DialogProvider>{children}</DialogProvider>
          </TooltipProvider>
        </DirectionProvider>
      </QueryClientProvider>
    </I18nextProvider>
  );
}
