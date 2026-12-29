import {
	filledLookupSchema,
	type flexibleLookupSchema,
	queuePayloadSchema,
} from '@webitel/api-services/validations';
import { z } from 'zod';

export const communicationTimeoutSchema = z.object({
	type: filledLookupSchema,
	timeout:
		queuePayloadSchema.shape.communicationTimeouts.unwrap().element.shape
			.timeout,
});

export type CommunicationTypeLookup = z.infer<typeof flexibleLookupSchema>;

export type CommunicationTimeoutDraft = Partial<
	z.infer<typeof communicationTimeoutSchema>
>;
