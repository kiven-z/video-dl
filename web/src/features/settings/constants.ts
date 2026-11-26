const FORMAT_PRESETS = [
  { value: 'bv*+ba/b', labelKey: 'settings.options.presetBest' },
  { value: 'bv*[height<=1080]+ba/b', labelKey: 'settings.options.preset1080p' },
  { value: 'bv*[height<=720]+ba/b', labelKey: 'settings.options.preset720p' },
  { value: 'ba/b', labelKey: 'settings.options.presetAudio' },
] as const;

const MERGE_OUTPUT_FORMATS = [
  { value: 'mp4', label: 'MP4' },
  { value: 'mkv', label: 'MKV' },
  { value: 'webm', label: 'WebM' },
] as const;

export { FORMAT_PRESETS, MERGE_OUTPUT_FORMATS };
