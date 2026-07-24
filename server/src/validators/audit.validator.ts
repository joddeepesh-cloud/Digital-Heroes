import { z } from 'zod';

export const auditRequestSchema = z.object({
  url: z
    .string({
      required_error: 'URL is required',
      invalid_type_error: 'URL must be a string',
    })
    .trim()
    .min(1, 'URL cannot be empty')
    .refine((val) => {
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch (e) {
        return false;
      }
    }, {
      message: 'Invalid URL. URL must start with http:// or https:// and be a valid web address.',
    }),
});

export type AuditRequestInput = z.infer<typeof auditRequestSchema>;
export function validateAuditRequest(data: unknown) {
  return auditRequestSchema.safeParse(data);
}
