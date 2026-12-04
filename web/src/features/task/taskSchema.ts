import z from 'zod';

import { taskStatuses } from './constants';

const taskSchema = z.object({
  url: z.string().optional(),
  status: z.array(z.enum(taskStatuses.map((status) => status.value))).optional(),
  title: z.string().optional(),
  filename: z.string().optional(),
  pageIndex: z.number().optional(),
  pageSize: z.number().optional(),
});

export { taskSchema };
