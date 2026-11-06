interface SettingsDraft {
  saveDir: string;
  tempDir: string;
  archiveFile: string;
  filenameTemplate: string;
  concurrentTasks: number;
  concurrentFragments: number;
  rateLimitKbps: number;
  defaultFormat: 'best' | '1080p' | 'm4a' | 'mp3';
  defaultSubtitle: 'none' | 'zh' | 'en' | 'all';
  ffmpegPath: string;
  cookieFile: string;
  browser: 'none' | 'chrome' | 'firefox' | 'edge';
  proxy: string;
}

interface PickedPath {
  path: string | null;
}

const DEFAULT_SETTINGS: SettingsDraft = {
  saveDir: '',
  tempDir: '',
  archiveFile: '',
  filenameTemplate: '{uploader} - {title}',
  concurrentTasks: 2,
  concurrentFragments: 4,
  rateLimitKbps: 0,
  defaultFormat: 'best',
  defaultSubtitle: 'none',
  ffmpegPath: '',
  cookieFile: '',
  browser: 'none',
  proxy: '',
};

export { DEFAULT_SETTINGS };
export type { PickedPath, SettingsDraft };
