interface DownloadOptions {
  /** yt-dlp format selector, for example `bv*+ba/b`. */
  format: string;
  mergeOutputFormat: 'mp4' | 'mkv' | 'webm';
  audioCodec: 'none' | 'm4a' | 'mp3' | 'opus' | 'flac';
  /** Comma-separated language patterns, for example `zh.*,en.*`. Empty means no subtitles. */
  subtitleLangs: string;
  includeAutoSubtitles: boolean;
  embedSubtitles: boolean;
  embedThumbnail: boolean;
  embedMetadata: boolean;
  embedChapters: boolean;
  noPlaylist: boolean;
  playlistStart: number | null;
  playlistEnd: number | null;
  /** Item indexes such as `1,3,5-10`. Empty means the whole range. */
  playlistItems: string;
  writeDescription: boolean;
  writeAllThumbnails: boolean;
  extractAudio: boolean;
  /** `0`–`9` or a bitrate such as `192K`. Empty keeps the source quality. */
  audioQuality: string;
  subtitlesFormat: 'srt' | 'vtt' | 'ass';
  /** Comma-separated sort keys, for example `res,ext`. */
  formatSort: string;
  checkFormats: boolean;
}

interface Settings {
  saveDir: string;
  tempDir: string;
  /** yt-dlp output template, for example `%(title)s.%(ext)s`. */
  outputTemplate: string;
  archiveFile: string;
  options: DownloadOptions;
  concurrentTasks: number;
  concurrentFragments: number;
  /** KiB/s. 0 means unlimited. */
  rateLimitKbps: number;
  retries: number;
  ffmpegPath: string;
  proxy: string;
  cookieFile: string;
  cookiesFromBrowser: 'none' | 'chrome' | 'firefox' | 'edge';
  /** Raw yt-dlp CLI args appended after structured options. */
  extraArgs: string;
  windowsFilenames: boolean;
  /** Seconds. Null means the yt-dlp default. */
  socketTimeout: number | null;
  fragmentRetries: number | null;
  skipUnavailableFragments: boolean;
  username: string;
  password: string;
  videoPassword: string;
  useNetrc: boolean;
}

export type { DownloadOptions, Settings };
