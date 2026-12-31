import { i18n } from '@/app/i18n';

function taskStatuses() {
  return [
    { value: 'QUEUED', label: i18n.t('task.status.QUEUED') },
    { value: 'RUNNING', label: i18n.t('task.status.RUNNING') },
    { value: 'PAUSED', label: i18n.t('task.status.PAUSED') },
    { value: 'FAILED', label: i18n.t('task.status.FAILED') },
    { value: 'SUCCEEDED', label: i18n.t('task.status.SUCCEEDED') },
  ] as const;
}

export { taskStatuses };
