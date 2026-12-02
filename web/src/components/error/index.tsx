import type { ReactNode } from 'react';

import { CircleAlertIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../ui/empty';

interface ErrorStateProps {
  title?: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

function ErrorState({ title, description, icon = <CircleAlertIcon />, action, className }: ErrorStateProps) {
  const { t } = useTranslation();

  return (
    <Empty className={className} role="alert">
      <EmptyHeader>
        <EmptyMedia className="bg-destructive/10 text-destructive" variant="icon">
          {icon}
        </EmptyMedia>
        <EmptyTitle>{title ?? t('action.loadFailed')}</EmptyTitle>
        <EmptyDescription>{description ?? t('error.500.description')}</EmptyDescription>
      </EmptyHeader>
      {action != null ? <EmptyContent className="flex-row justify-center gap-2">{action}</EmptyContent> : null}
    </Empty>
  );
}

export default ErrorState;
