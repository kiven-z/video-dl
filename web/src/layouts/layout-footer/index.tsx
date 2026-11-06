import { APP_CONFIG } from '@/config/app-config';

export function LayoutFooter() {
  return (
    <footer className="flex w-full items-center justify-center py-3">
      <p className="text-sm text-muted-foreground">{APP_CONFIG.name}</p>
    </footer>
  );
}
