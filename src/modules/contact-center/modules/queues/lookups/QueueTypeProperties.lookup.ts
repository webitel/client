import { QueueType } from '@webitel/ui-sdk/enums';

const baseLocale = 'objects.ccenter.queues';

export interface QueueTypeProperty {
	/**
	 * i18n key for the type's display name. The create-queue popup reads its
	 * blurb from the same key suffixed with `Description`.
	 */
	locale: string;
	subpath: string;
	/** ids of the form controls this type shows — see useQueueTypeControls */
	controls: string[];
}

const QueueTypeProperties: Readonly<Record<number, QueueTypeProperty>> =
	Object.freeze({
		[QueueType.OFFLINE_QUEUE]: {
			locale: baseLocale.concat('.offlineQueue'),
			subpath: 'offline-queue',
			controls: [
				// general specific
				'strategy',
				'team',
				'doSchema',
				'afterSchema',
				'grantee',
				// params specific
				'originateTimeout',
				'waitBetweenRetries',
				'maxAttempts',
				'recordings',
				'perNumbers',
				'minOnlineAgents',
				'stickyAgent',
				'maxMemberLimit',

				// processing specific
				'taskProcessing.enabled',
				'taskProcessing.formSchema',
				'taskProcessing.sec',
				'taskProcessing.autosave',
				'taskProcessing.renewalSec',
				'taskProcessing.prolongationOptions.enabled',
				'taskProcessing.prolongationOptions.renewalSec',
				'taskProcessing.prolongationOptions.repeatsNumber',
				'taskProcessing.prolongationOptions.prolongationTimeSec',
				'taskProcessing.prolongationOptions.isTimeoutRetry',
			],
		},
		[QueueType.INBOUND_QUEUE]: {
			locale: baseLocale.concat('.inboundQueue'),
			subpath: 'inbound-queue',
			controls: [
				// general specific
				'team',
				'ringtone',
				'agentRingtone',
				'grantee',

				// params specific
				'maxWaitTime',
				'maxWaitingSize',
				'discardAbandonedAfter',
				'allowGreetingAgent',
				'stickyAgent',
				'stickyAgentSec',
				'stickyIgnoreStatus',
				'ignoreCalendar',
				'autoAnswerTone',
				'minOnlineAgents',
				'manualDistribution',
				'maxMemberLimit',

				// processing specific
				'taskProcessing.enabled',
				'taskProcessing.formSchema',
				'taskProcessing.sec',
				'taskProcessing.autosave',
				'taskProcessing.renewalSec',
				'taskProcessing.prolongationOptions.enabled',
				'taskProcessing.prolongationOptions.renewalSec',
				'taskProcessing.prolongationOptions.repeatsNumber',
				'taskProcessing.prolongationOptions.prolongationTimeSec',
			],
		},
		[QueueType.OUTBOUND_IVR_QUEUE]: {
			locale: baseLocale.concat('.outboundIVRQueue'),
			subpath: 'outbound-ivr-queue',
			controls: [
				// general specific
				'strategy',
				'schema',
				'doSchema',
				'afterSchema',
				'grantee',

				// params specific
				'originateTimeout',
				'maxAttempts',
				'waitBetweenRetries',
				'minDuration',
				'maxCalls',
				'waitBetweenRetriesDesc',
				'strictCircuit',
				'recordings',
				'perNumbers',
				'resourceStrategy',
				'maxMemberLimit',
			],
		},
		[QueueType.PREVIEW_DIALER]: {
			locale: baseLocale.concat('.previewDialer'),
			subpath: 'preview-dialer',
			controls: [
				// general specific
				'strategy',
				'team',
				'doSchema',
				'afterSchema',
				'grantee',
				'agentRingtone',

				// params specific
				'originateTimeout',
				'maxAttempts',
				'waitBetweenRetries',
				'maxCalls',
				'maxMemberLimit',
				'waitBetweenRetriesDesc',
				'strictCircuit',
				'recordings',
				'perNumbers',
				'allowGreetingAgent',
				'endless',
				'stickyAgent',
				'minOnlineAgents',
				'resourceStrategy',

				// processing specific
				'taskProcessing.enabled',
				'taskProcessing.formSchema',
				'taskProcessing.sec',
				'taskProcessing.autosave',
				'taskProcessing.renewalSec',
				'taskProcessing.prolongationOptions.enabled',
				'taskProcessing.prolongationOptions.renewalSec',
				'taskProcessing.prolongationOptions.repeatsNumber',
				'taskProcessing.prolongationOptions.prolongationTimeSec',
				'taskProcessing.prolongationOptions.isTimeoutRetry',
			],
		},
		[QueueType.PROGRESSIVE_DIALER]: {
			locale: baseLocale.concat('.progressiveDialer'),
			subpath: 'progressive-dialer',
			controls: [
				// general specific
				'strategy',
				'team',
				'doSchema',
				'afterSchema',
				'ringtone',
				'agentRingtone',
				'grantee',

				// params specific
				'originateTimeout',
				'maxAttempts',
				'waitBetweenRetries',
				'maxCalls',
				'waitBetweenRetriesDesc',
				'strictCircuit',
				'recordings',
				'perNumbers',
				'allowGreetingAgent',
				'endless',
				'stickyAgent',
				'autoAnswerTone',
				'minOnlineAgents',
				'resourceStrategy',
				'maxMemberLimit',
				'progressiveCount',

				// processing specific
				'taskProcessing.enabled',
				'taskProcessing.formSchema',
				'taskProcessing.sec',
				'taskProcessing.autosave',
				'taskProcessing.renewalSec',
				'taskProcessing.prolongationOptions.enabled',
				'taskProcessing.prolongationOptions.renewalSec',
				'taskProcessing.prolongationOptions.repeatsNumber',
				'taskProcessing.prolongationOptions.prolongationTimeSec',
				'taskProcessing.prolongationOptions.isTimeoutRetry',
			],
		},
		[QueueType.PREDICTIVE_DIALER]: {
			locale: baseLocale.concat('.predictiveDialer'),
			subpath: 'predictive-dialer',
			controls: [
				// general specific
				'strategy',
				'team',
				'ringtone',
				'agentRingtone',
				'doSchema',
				'afterSchema',
				'grantee',

				// params specific
				'originateTimeout',
				'maxWaitTime',
				'waitBetweenRetries',
				'statisticTime',
				'maxAttempts',
				'minAttempts',
				'maxAgentLose',
				'maxAgentLine',
				'maxAbandonedRate',
				'targetAbandonedRate',
				'loadFactor',
				'abandonRateAdjustment',
				'playbackSilence',
				'maxCalls',
				'dialingRate',
				'waitBetweenRetriesDesc',
				'strictCircuit',
				'retryAbandoned',
				'recordings',
				'perNumbers',
				'allowGreetingAgent',
				'endless',
				'stickyAgent',
				'stickyAgentSec',
				'autoAnswerTone',
				'minOnlineAgents',
				'resourceStrategy',
				'maxMemberLimit',
				'progressiveCount',

				// processing specific
				'taskProcessing.enabled',
				'taskProcessing.formSchema',
				'taskProcessing.sec',
				'taskProcessing.autosave',
				'taskProcessing.renewalSec',
				'taskProcessing.prolongationOptions.enabled',
				'taskProcessing.prolongationOptions.renewalSec',
				'taskProcessing.prolongationOptions.repeatsNumber',
				'taskProcessing.prolongationOptions.prolongationTimeSec',
				'taskProcessing.prolongationOptions.isTimeoutRetry',
			],
		},
		[QueueType.CHAT_INBOUND_QUEUE]: {
			locale: baseLocale.concat('.chatInboundQueue'),
			subpath: 'chat-inbound-queue',
			controls: [
				// general specific
				'team',
				// params specific
				'maxWaitTime',
				'maxWaitingSize',
				'maxIdleAgent',
				'maxIdleClient',
				'maxIdleDialog',
				'stickyAgent',
				'stickyAgentSec',
				'stickyIgnoreStatus',
				'ignoreCalendar',
				'minOnlineAgents',
				'manualDistribution',
				'lastMessageTimeout',
				'maxMemberLimit',

				// processing specific
				'taskProcessing.enabled',
				'taskProcessing.formSchema',
				'taskProcessing.sec',
				'taskProcessing.autosave',
				'taskProcessing.renewalSec',
				'taskProcessing.prolongationOptions.enabled',
				'taskProcessing.prolongationOptions.renewalSec',
				'taskProcessing.prolongationOptions.repeatsNumber',
				'taskProcessing.prolongationOptions.prolongationTimeSec',
			],
		},
		// staging only https://webitel.atlassian.net/browse/WS-2
		...(import.meta.env.VITE_STAGING_ENV === 'true'
			? {
					[QueueType.IM_CHAT_QUEUE]: {
						locale: baseLocale.concat('.imChatQueue'),
						subpath: 'im-chat-queue',
						controls: [
							// general specific
							'strategy',
							'team',
							// params specific
							'maxWaitTime',
							'maxWaitingSize',
							'maxIdleAgent',
							'maxIdleClient',
							'maxIdleDialog',
							'stickyAgent',
							'stickyAgentSec',
							'stickyIgnoreStatus',
							'ignoreCalendar',
							'minOnlineAgents',
							'manualDistribution',
							'lastMessageTimeout',
							'maxMemberLimit',

							// processing specific
							'taskProcessing.enabled',
							'taskProcessing.formSchema',
							'taskProcessing.sec',
							'taskProcessing.autosave',
							'taskProcessing.renewalSec',
							'taskProcessing.prolongationOptions.enabled',
							'taskProcessing.prolongationOptions.renewalSec',
							'taskProcessing.prolongationOptions.repeatsNumber',
							'taskProcessing.prolongationOptions.prolongationTimeSec',
						],
					},
				}
			: {}),
		[QueueType.INBOUND_JOB_QUEUE]: {
			locale: baseLocale.concat('.inboundJobQueue'),
			subpath: 'inbound-job-queue',
			controls: [
				// general specific
				'strategy',
				'team',
				'doSchema',
				'afterSchema',
				// params specific
				'maxAttempts',
				'maxCalls',
				'waitBetweenRetries',
				'waitBetweenRetriesDesc',
				'stickyAgent',
				'minOnlineAgents',
				'maxMemberLimit',

				// processing specific
				'taskProcessing.enabled',
				'taskProcessing.formSchema',
				'taskProcessing.sec',
				'taskProcessing.autosave',
				'taskProcessing.renewalSec',
				'taskProcessing.prolongationOptions.enabled',
				'taskProcessing.prolongationOptions.renewalSec',
				'taskProcessing.prolongationOptions.repeatsNumber',
				'taskProcessing.prolongationOptions.prolongationTimeSec',
				'taskProcessing.prolongationOptions.isTimeoutRetry',
			],
		},
		[QueueType.OUTBOUND_JOB_QUEUE]: {
			locale: baseLocale.concat('.outboundJobQueue'),
			subpath: 'outbound-job-queue',
			controls: [
				// general specific
				'strategy',
				'schema',
				'doSchema',
				'afterSchema',
				// params specific
				'originateTimeout',
				'maxAttempts',
				'waitBetweenRetries',
				'maxCalls',
				'waitBetweenRetriesDesc',
				'strictCircuit',
				'perNumbers',
				'maxMemberLimit',
			],
		},
	});

export default QueueTypeProperties;
