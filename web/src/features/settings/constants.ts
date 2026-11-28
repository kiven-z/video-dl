import { i18n } from '@/app/i18n';

function formatPresets() {
  return [
    { value: 'bv*+ba/b', label: i18n.t('settings.format.presets.best') },
    { value: 'bv*[height<=1080]+ba/b', label: i18n.t('settings.format.presets.height1080') },
    { value: 'bv*[height<=720]+ba/b', label: i18n.t('settings.format.presets.height720') },
    { value: 'ba/b', label: i18n.t('settings.format.presets.audioOnly') },
  ] as const;
}

const MERGE_OUTPUT_FORMATS = [
  { value: 'mp4', label: 'MP4' },
  { value: 'mkv', label: 'MKV' },
  { value: 'webm', label: 'WebM' },
] as const;

function audioCodecs() {
  return [
    { value: '', label: i18n.t('settings.format.noConversion') },
    { value: 'm4a', label: 'm4a' },
    { value: 'mp3', label: 'mp3' },
    { value: 'opus', label: 'opus' },
    { value: 'flac', label: 'flac' },
  ] as const;
}

function cookiesFromBrowsers() {
  return [
    { value: '', label: i18n.t('settings.access.none') },
    { value: 'brave', label: 'Brave' },
    { value: 'chrome', label: 'Chrome' },
    { value: 'chromium', label: 'Chromium' },
    { value: 'edge', label: 'Edge' },
    { value: 'firefox', label: 'Firefox' },
    { value: 'opera', label: 'Opera' },
    { value: 'safari', label: 'Safari' },
    { value: 'vivaldi', label: 'Vivaldi' },
    { value: 'whale', label: 'Whale' },
  ] as const;
}

export { audioCodecs, cookiesFromBrowsers, formatPresets, MERGE_OUTPUT_FORMATS };
