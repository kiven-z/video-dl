import { toast } from 'sonner';

import { pickDirectoryAPI, pickFileAPI } from '@/api/pick';

/**
 * 选择一个目录
 * @returns 选择的目录路径
 */
const directoryPicker = async () => {
  try {
    const directory = await pickDirectoryAPI();

    return directory;
  } catch (error) {
    toast.error(error instanceof Error ? error.message : 'Failed to pick directory');

    return null;
  }
};

/**
 * 选择一个文件
 * @returns 选择的文件路径
 */
const filePicker = async () => {
  try {
    const file = await pickFileAPI();

    return file;
  } catch (error) {
    toast.error(error instanceof Error ? error.message : 'Failed to pick file');

    return null;
  }
};

export { directoryPicker, filePicker };
