import {
	filledLookupSchema,
	type flexibleLookupSchema,
	queueCommunicationTimeoutSchema,
} from '@webitel/api-services/validations';
import { z } from 'zod';

export const communicationTimeoutSchema = z.object({
	type: filledLookupSchema,
	timeout: queueCommunicationTimeoutSchema.shape.timeout,
});

export type CommunicationTypeLookup = z.infer<typeof flexibleLookupSchema>;

export type CommunicationTimeoutDraft = Partial<
	z.infer<typeof communicationTimeoutSchema>
>;
