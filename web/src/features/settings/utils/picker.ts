import { t } from 'i18next';
import { toast } from 'sonner';

import { pickDirectory, pickFile } from '../api';

type PathKind = 'directory' | 'file';

async function pickPath(kind: PathKind): Promise<string | undefined> {
  try {
    const path = kind === 'directory' ? await pickDirectory() : await pickFile();

    if (!path) {
      toast.info(t('action.selectCancelled'));

      return;
    }

    return path;
  } catch (error) {
    toast.error(error instanceof Error ? error.message : t('action.selectFailed'));
  }
}

export { pickPath };
