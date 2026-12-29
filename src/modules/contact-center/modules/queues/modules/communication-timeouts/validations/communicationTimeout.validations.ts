import { queuePayloadSchema } from '@webitel/api-services/validations';
import { z } from 'zod';

export const communicationTimeoutSchema = z.object({
	type: z.object({
		id: z.union([
			z.string(),
			z.number(),
		]),
		name: z.string().optional(),
	}),
	timeout:
		queuePayloadSchema.shape.communicationTimeouts.unwrap().element.shape
			.timeout,
});
