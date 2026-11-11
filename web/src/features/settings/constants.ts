const FORMAT_PRESETS = [
  { id: 'best', format: 'bv*+ba/b' },
  { id: '1080p', format: 'bv*[height<=1080]+ba/b' },
  { id: '720p', format: 'bv*[height<=720]+ba/b' },
  { id: 'audio', format: 'ba/b' },
] as const;

const MERGE_OUTPUT_FORMATS = [
  { value: 'mp4', label: 'MP4' },
  { value: 'mkv', label: 'MKV' },
  { value: 'webm', label: 'WebM' },
] as const;

export { FORMAT_PRESETS, MERGE_OUTPUT_FORMATS };
