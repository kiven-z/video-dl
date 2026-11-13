interface FfmpegDetection {
  path: string;
  version: string;
}

interface Settings {
  // ---------- 单次下载可覆盖字段 ----------
  saveDir: string;
  format: string;
  mergeOutputFormat: 'mp4' | 'mkv' | 'webm';
  audioCodec: '' | 'm4a' | 'mp3' | 'opus' | 'flac';
  includeAutoSubtitles: boolean;
  embedSubtitles: boolean;
  embedThumbnail: boolean;
  subtitleLangs: string;
  rateLimitKbps: number;
  cookieFile: string;
  cookiesFromBrowser: undefined | 'chrome' | 'firefox' | 'edge';
  username: string;
  password: string;
  videoPassword: string;

  // ---------- 全部站点共用字段 ----------
  tempDir: string;
  outputTemplate: string;
  archiveFile: string;
  concurrentTasks: number;
  concurrentFragments: number;
  ffmpegPath: string;
  denoPath: string;
  nodePath: string;
  bunPath: string;
  quickjsPath: string;
  proxy: string;
}

export type { FfmpegDetection, Settings };
