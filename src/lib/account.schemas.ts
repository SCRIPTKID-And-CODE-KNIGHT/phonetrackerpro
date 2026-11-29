import { z } from 'zod';

export const profileSchema = z.object({
  display_name: z.string().trim().min(1, 'Enter your display name.').max(100),
  avatar_url: z.union([z.literal(''), z.url().max(2048).refine(value => value.startsWith('https://'), 'Use an HTTPS image URL.')]),
  timezone: z.string().max(100).refine(value => { try { Intl.DateTimeFormat('en', { timeZone: value }); return true; } catch { return false; } }, 'Enter a valid timezone, such as UTC.'),
});
export const deviceSchema = z.object({
  name: z.string().trim().min(1).max(100),
  phone: z.string().trim().regex(/^\+[1-9]\d{6,14}$/, 'Use an international phone number, such as +12025550123.'),
  consent: z.literal(true, { error: 'Authorization is required.' }),
});
