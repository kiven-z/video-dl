import { Settings } from './types';

const FORMAT_PRESETS = [
  { id: 'best', format: 'bv*+ba/b' },
  { id: '1080p', format: 'bv*[height<=1080]+ba/b' },
  { id: '720p', format: 'bv*[height<=720]+ba/b' },
  { id: 'audio', format: 'ba/b' },
] as const;

const COOKIES_FROM_BROWSER_OPTIONS = [
  { value: 'none', label: 'none' },
  { value: 'chrome', label: 'Chrome' },
  { value: 'firefox', label: 'Firefox' },
  { value: 'edge', label: 'Edge' },
] as const;

const MERGE_OUTPUT_FORMATS = [
  { value: 'mp4', label: 'MP4' },
  { value: 'mkv', label: 'MKV' },
  { value: 'webm', label: 'WebM' },
] as const;

const AUDIO_CODECS = ['none', 'm4a', 'mp3', 'opus', 'flac'] as const;

const EMPTY_SETTINGS: Settings = {
  saveDir: '',
  tempDir: '',
  outputTemplate: '',
  archiveFile: '',
  options: {
    format: '',
    mergeOutputFormat: 'mp4',
    audioCodec: 'none',
    subtitleLangs: '',
    includeAutoSubtitles: false,
    embedSubtitles: false,
    embedThumbnail: false,
    embedMetadata: false,
    embedChapters: false,
  },
  concurrentTasks: 0,
  concurrentFragments: 0,
  rateLimitKbps: 0,
  retries: 0,
  ffmpegPath: '',
  proxy: '',
  cookieFile: '',
  cookiesFromBrowser: 'none',
  extraArgs: '',
};

export { AUDIO_CODECS, COOKIES_FROM_BROWSER_OPTIONS, EMPTY_SETTINGS, FORMAT_PRESETS, MERGE_OUTPUT_FORMATS };
