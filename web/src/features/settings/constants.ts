const FORMAT_PRESETS = ['bv*+ba/b', 'bv*[height<=1080]+ba/b', 'bv*[height<=720]+ba/b', 'ba/b'] as const;

const MERGE_OUTPUT_FORMATS = [
  { value: 'mp4', label: 'MP4' },
  { value: 'mkv', label: 'MKV' },
  { value: 'webm', label: 'WebM' },
] as const;

export { FORMAT_PRESETS, MERGE_OUTPUT_FORMATS };
