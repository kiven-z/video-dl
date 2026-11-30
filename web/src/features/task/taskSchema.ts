import z from 'zod';

import { taskStatuses } from './constants';

const taskSchema = z.object({
  url: z.string(),
  status: z.array(z.enum(taskStatuses.map((status) => status.value))).optional(),
  title: z.string(),
  filename: z.string(),
});

export { taskSchema };
