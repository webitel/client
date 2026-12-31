import { type FlowCard, flowSchema } from '@webitel/api-services/validations';

const isPositiveInteger = (value: unknown) =>
	/^[1-9]\d*$/.test(String(value)) && Number.isSafeInteger(Number(value));

export const parseFlowFile = (text: string): FlowCard | null => {
	let data: Record<string, unknown>;
	try {
		data = JSON.parse(text);
	} catch {
		return null;
	}
	if (!data || typeof data !== 'object') return null;

	const { id, schema } = data;
	if (id !== undefined && !isPositiveInteger(id)) return null;

	const flow = {
		...data,
		schema:
			schema === undefined || typeof schema === 'string'
				? schema
				: JSON.stringify(schema, null, 4),
	};

	return flowSchema.safeParse(flow).success ? (flow as FlowCard) : null;
};
