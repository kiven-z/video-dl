import { z } from 'zod';

const downloadSchema = z.object({
  url: z.string().trim().min(1),
  saveDir: z.string(),
  format: z.string(),
  mergeOutputFormat: z.string(),
  audioCodec: z.string(),
  embedThumbnail: z.boolean(),
  rateLimitKbps: z.number().int().min(0),
  cookieFile: z.string(),
  cookiesFromBrowser: z.string(),
  username: z.string(),
  password: z.string(),
  videoPassword: z.string(),
});

export { downloadSchema };
