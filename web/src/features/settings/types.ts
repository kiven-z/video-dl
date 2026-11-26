interface Settings {
  // ---------- 单次下载可覆盖字段 ----------
  saveDir: string;
  format: string;
  mergeOutputFormat: string;
  audioCodec: string;
  embedThumbnail: boolean;
  rateLimitKbps: number;
  cookieFile: string;
  cookiesFromBrowser: string;
  username: string;
  password: string;
  videoPassword: string;

  // ---------- 全部站点共用字段 ----------
  includeAutoSubtitles: boolean;
  embedSubtitles: boolean;
  subtitleLangs: string;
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

export type { Settings };
