
import { z } from 'zod';

export const resolutionReportSchema = z.object({
  outcome: z.enum([
    'RESOLVED',
    'PARTIALLY_RESOLVED',
    'UNABLE_TO_RESOLVE',
  ]),

  summary: z.string().trim().min(10).max(2000),

  peopleAssisted: z.number().int().min(0).max(10000),

  additionalNotes: z.string().trim().max(3000).optional(),
});

export type ResolutionReportRequest = z.infer<
  typeof resolutionReportSchema
>;
