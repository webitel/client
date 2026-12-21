import { QueueMembersAPI } from '@webitel/api-services/api';
import type { ApiRequestOptions } from '@webitel/api-services/api/types';
import type { EngineMemberCommunication } from '@webitel/api-services/gen/models';
import { createTableStore } from '@webitel/ui-datalist';

import { QueueMembersNamespace } from '../namespace';
import { communicationsHeaders } from './_internals/communicationsHeaders';

export const getMemberCommunicationsList = (
	{ parentId, queueId, ...params }: Record<string, unknown>,
	/* [Claude] the abort signal of the store, so a closed popup cancels its request (WTEL-11161) */
	options?: ApiRequestOptions,
) =>
	QueueMembersAPI.getCommunications(
		{
			...params,
			parentId: queueId as string,
			memberId: parentId as string,
		},
		options,
	);

export const useQueueMemberCommunicationsDatalistStore =
	createTableStore<EngineMemberCommunication>(
		`${QueueMembersNamespace}/communications/datalist`,
		{
			apiModule: {
				getList: getMemberCommunicationsList,
			},
			headers: communicationsHeaders,
			disablePersistence: true,
			isAppendDataList: true,
		},
	);
