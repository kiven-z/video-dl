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

const SUBTITLE_FORMATS = [
  { value: 'srt', label: 'SRT' },
  { value: 'vtt', label: 'VTT' },
  { value: 'ass', label: 'ASS' },
] as const;

export { AUDIO_CODECS, COOKIES_FROM_BROWSER_OPTIONS, FORMAT_PRESETS, MERGE_OUTPUT_FORMATS, SUBTITLE_FORMATS };
