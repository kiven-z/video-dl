import type { ReactNode } from 'react';

import { InboxIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../ui/empty';

interface NoDataProps {
  title?: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

function NoData({ title, description, icon = <InboxIcon />, action, className }: NoDataProps) {
  const { t } = useTranslation();

  return (
    <Empty className={className}>
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <EmptyTitle>{title ?? t('empty.title')}</EmptyTitle>
        <EmptyDescription>{description ?? t('empty.description')}</EmptyDescription>
      </EmptyHeader>
      {action != null ? <EmptyContent className="flex-row justify-center gap-2">{action}</EmptyContent> : null}
    </Empty>
  );
}

export default NoData;
