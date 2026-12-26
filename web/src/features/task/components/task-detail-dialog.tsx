import { useQuery } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { taskQuery } from '../queries';

import { Dialog } from '@/components/dialog';
import NoData from '@/components/empty/no-data.tsx';
import Loading from '@/components/loading';
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@/components/ui/code-block';
import { formatBytes } from '@/lib/file';

interface TaskDetailDialogProps {
  open: boolean;
  taskId: string | null;
  onOpenChange: (open: boolean) => void;
}

export default function TaskDetailDialog(props: TaskDetailDialogProps) {
  const { t } = useTranslation();

  const { open, taskId, onOpenChange } = props;
  const detailQuery = useQuery(taskQuery.detail(taskId));
  const detail = detailQuery.data;

  if (detailQuery.isFetching) {
    return (
      <TaskDetailCard open={open} taskId={taskId} onOpenChange={onOpenChange}>
        <Loading />
      </TaskDetailCard>
    );
  }

  if (detailQuery.isError) {
    return (
      <TaskDetailCard open={open} taskId={taskId} onOpenChange={onOpenChange}>
        <div>{t('error.withMessage', { message: detailQuery.error.message })}</div>
      </TaskDetailCard>
    );
  }

  if (!detail) {
    return (
      <TaskDetailCard open={open} taskId={taskId} onOpenChange={onOpenChange}>
        <NoData />
      </TaskDetailCard>
    );
  }

  // optionsJson 非法时兜底为原始字符串，避免解析异常导致弹窗崩溃
  const optionsText = JSON.stringify(JSON.parse(detail.optionsJson || ''), null, 2);

  return (
    <TaskDetailCard open={open} taskId={taskId} onOpenChange={onOpenChange}>
      <ul className="flex min-w-0 flex-col gap-2 wrap-anywhere">
        <li>ID：{detail.id}</li>
        <li>标题：{detail.title || '-'}</li>
        <li>URL：{detail.url || '-'}</li>
        <li>文件名：{detail.filename || '-'}</li>
        <li>状态：{detail.status || '-'}</li>
        <li>
          已下载：{detail.downloadedBytes != null ? formatBytes(detail.downloadedBytes) : '-'} /
          {detail.totalBytes != null ? formatBytes(detail.totalBytes) : '-'}
        </li>
        <li>批次号：{detail.batchId || '-'}</li>
        <li>备注：{detail.remark || '-'}</li>
        <li>错误信息：{detail.error || '-'}</li>
        <li>创建时间：{detail.createdAt}</li>
        <li>更新时间：{detail.updatedAt}</li>

        <li className="min-w-0">
          <CodeBlock>
            <CodeBlockHeader>
              <CodeBlockTitle>下载参数</CodeBlockTitle>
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

interface TaskDetailCardProps extends TaskDetailDialogProps {
  children?: ReactNode;
}

function TaskDetailCard(props: TaskDetailCardProps) {
  const { open, onOpenChange } = props;

  return (
    <Dialog hideFooter open={open} size="cover" title="任务详情" onOpenChange={onOpenChange}>
      {props.children}
    </Dialog>
  );
}
