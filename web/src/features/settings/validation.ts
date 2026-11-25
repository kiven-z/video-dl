import { TFunction } from 'i18next';
import { z } from 'zod';

function createSettingsSchema(t: TFunction<'translation', undefined>) {
  return z.object({
    saveDir: z.string().min(1, t('settings.validation.saveDirRequired')),
    format: z.string().min(1, t('settings.validation.formatRequired')),
    mergeOutputFormat: z.string().min(1, t('settings.validation.mergeOutputFormatRequired')),
    audioCodec: z.string(),
    includeAutoSubtitles: z.boolean(),
    embedSubtitles: z.boolean(),
    embedThumbnail: z.boolean(),
    subtitleLangs: z.string(),
    rateLimitKbps: z.number().int().nonnegative(t('settings.validation.rateLimitNonnegative')),
    cookieFile: z.string(),
    cookiesFromBrowser: z.string(),
    username: z.string(),
    password: z.string(),
    videoPassword: z.string(),

    tempDir: z.string(),
    outputTemplate: z
      .string()
      .min(1, t('settings.validation.outputTemplateRequired'))
      .refine((value) => value.includes('%(ext)s'), {
        message: t('settings.validation.outputTemplateExt'),
      }),
    archiveFile: z.string(),
    concurrentTasks: z.number().int().min(1, t('settings.validation.concurrentTasksMin')),
    concurrentFragments: z.number().int().min(1, t('settings.validation.concurrentFragmentsMin')),
    ffmpegPath: z.string().min(1, t('settings.validation.ffmpegPathRequired')),
    denoPath: z.string(),
    nodePath: z.string(),
    bunPath: z.string(),
    quickjsPath: z.string(),
    proxy: z.string(),
  });
}

type SettingsFormValues = z.infer<ReturnType<typeof createSettingsSchema>>;

export { createSettingsSchema };
export type { SettingsFormValues };
