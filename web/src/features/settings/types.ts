interface DownloadOptions {
  saveDir: string;
  noPlaylist: boolean;
  format: string;
  mergeOutputFormat: 'mp4' | 'mkv' | 'webm';
  audioCodec: 'none' | 'm4a' | 'mp3' | 'opus' | 'flac';
  includeAutoSubtitles: boolean;
  embedSubtitles: boolean;
  embedThumbnail: boolean;
  playlistItems: string;
  subtitleLangs: string;
  rateLimitKbps: number;
  cookieFile: string;
  cookiesFromBrowser: 'none' | 'chrome' | 'firefox' | 'edge';
  username: string;
  password: string;
  videoPassword: string;
}

interface Settings extends DownloadOptions {
  tempDir: string;
  outputTemplate: string;
  archiveFile: string;
  concurrentTasks: number;
  concurrentFragments: number;
  ffmpegPath: string;
  proxy: string;
}

export type { DownloadOptions, Settings };
