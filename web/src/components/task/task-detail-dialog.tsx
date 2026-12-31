import type { ReactNode } from 'react';

import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { Dialog } from '@/components/dialog';
import NoData from '@/components/empty/no-data';
import Loading from '@/components/loading';
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@/components/ui/code-block';
import { taskQuery } from '@/features/task/queries';
import { formatBytes } from '@/lib/file';

interface TaskDetailDialogProps {
  open: boolean;
  taskId: string;
  onOpenChange: (open: boolean) => void;
}

export function TaskDetailDialog({ open, taskId, onOpenChange }: TaskDetailDialogProps) {
  const { t } = useTranslation();

  const detailQuery = useQuery({
    ...taskQuery.detail(taskId),
    enabled: open,
  });
  const detail = detailQuery.data;

  if (detailQuery.isFetching) {
    return (
      <TaskDetailCard open={open} onOpenChange={onOpenChange}>
        <Loading />
      </TaskDetailCard>
    );
  }

  if (detailQuery.isError) {
    return (
      <TaskDetailCard open={open} onOpenChange={onOpenChange}>
        <div>{t('error.withMessage', { message: detailQuery.error.message })}</div>
      </TaskDetailCard>
    );
  }

  if (!detail) {
    return (
      <TaskDetailCard open={open} onOpenChange={onOpenChange}>
        <NoData />
      </TaskDetailCard>
    );
  }

  // optionsJson 非法时兜底为原始字符串，避免解析异常导致弹窗崩溃
  const optionsText = JSON.stringify(JSON.parse(detail.optionsJson || ''), null, 2);

  return (
    <TaskDetailCard open={open} onOpenChange={onOpenChange}>
      <ul className="flex min-w-0 flex-col gap-2 wrap-anywhere">
        <li>
          {t('task.detail.id')}：{detail.id}
        </li>
        <li>
          {t('task.detail.title')}：{detail.title || '-'}
        </li>
        <li>
          {t('task.detail.url')}：{detail.url || '-'}
        </li>
        <li>
          {t('task.detail.filename')}：{detail.filename || '-'}
        </li>
        <li>
          {t('task.detail.status')}：{t(`task.status.${detail.status}`)}
        </li>
        <li>
          {t('task.detail.downloaded')}：{detail.downloadedBytes != null ? formatBytes(detail.downloadedBytes) : '-'} /
          {detail.totalBytes != null ? formatBytes(detail.totalBytes) : '-'}
        </li>
        <li>
          {t('task.detail.batchId')}：{detail.batchId || '-'}
        </li>
        <li>
          {t('task.detail.remark')}：{detail.remark || '-'}
        </li>
        <li>
          {t('task.detail.error')}：{detail.error || '-'}
        </li>
        <li>
          {t('task.detail.createdAt')}：{detail.createdAt}
        </li>
        <li>
          {t('task.detail.updatedAt')}：{detail.updatedAt}
        </li>

        <li className="min-w-0">
          <CodeBlock>
            <CodeBlockHeader>
              <CodeBlockTitle>{t('task.detail.options')}</CodeBlockTitle>
              <CodeBlockActions>
                <CodeBlockCopyButton value={optionsText} />
              </CodeBlockActions>
            </CodeBlockHeader>

            <CodeBlockContent lineNumbers>{optionsText}</CodeBlockContent>
          </CodeBlock>
        </li>
      </ul>
    </TaskDetailCard>
  );
}

interface TaskDetailCardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children?: ReactNode;
}

function TaskDetailCard({ open, onOpenChange, children }: TaskDetailCardProps) {
  const { t } = useTranslation();

  return (
    <Dialog hideFooter open={open} size="cover" title={t('task.detail.dialogTitle')} onOpenChange={onOpenChange}>
      {children}
    </Dialog>
  );
}
