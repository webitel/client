import { z } from 'zod';

export const communicationTimeoutSchema = z.object({
	type: z.object({
		id: z.union([
			z.string(),
			z.number(),
		]),
		name: z.string().optional(),
	}),
	timeout: z.number().int().min(1).max(3600),
});
