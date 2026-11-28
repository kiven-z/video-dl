const FORMAT_PRESETS = [
  { value: 'bv*+ba/b', label: 'BV+音频' },
  { value: 'bv*[height<=1080]+ba/b', label: '1080P+音频' },
  { value: 'bv*[height<=720]+ba/b', label: '720P+音频' },
  { value: 'ba/b', label: '纯音频' },
] as const;

const MERGE_OUTPUT_FORMATS = [
  { value: 'mp4', label: 'MP4' },
  { value: 'mkv', label: 'MKV' },
  { value: 'webm', label: 'WebM' },
] as const;

const AUDIO_CODECS = [
  { value: '', label: '不转换' },
  { value: 'm4a', label: 'm4a' },
  { value: 'mp3', label: 'mp3' },
  { value: 'opus', label: 'opus' },
  { value: 'flac', label: 'flac' },
] as const;

export { AUDIO_CODECS, FORMAT_PRESETS, MERGE_OUTPUT_FORMATS };
