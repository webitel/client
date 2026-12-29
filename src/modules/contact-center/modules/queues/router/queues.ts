import { PermissionsTab } from '@webitel/ui-datalist/permissions';
import { AdminSections, WtObject } from '@webitel/ui-sdk/enums';
import type { RouteRecordRaw } from 'vue-router';

import { RouteNames } from '../../../../../app/router/_internals/RouteNames.enum';
import QueuesRoutesName from './_internals/QueuesRoutesName.enum';

const Queues = () => import('../components/the-queues.vue');
const OpenedQueue = () => import('../components/opened-queue.vue');

const Agents = () =>
	import('../modules/agents/components/opened-queue-agents.vue');
const Buckets = () =>
	import('../modules/buckets/components/opened-queue-buckets.vue');
const Hooks = () =>
	import('../modules/hooks/components/opened-queue-hooks.vue');
const Logs = () => import('../modules/logs/components/opened-queue-logs.vue');
const Resources = () =>
	import('../modules/res-groups/components/opened-queue-resources.vue');
const Skills = () =>
	import('../modules/skills/components/opened-queue-skills.vue');
const CommunicationTimeouts = () =>
	import(
		'../modules/communication-timeouts/components/opened-queue-communication-timeouts.vue'
	);
const General = () => import('../components/opened-queue-general.vue');
const Params = () => import('../components/opened-queue-params.vue');
const Processing = () => import('../components/opened-queue-processing.vue');
const Amd = () => import('../components/opened-queue-amd.vue');
const Variables = () => import('../components/opened-queue-variables.vue');

const Members = () =>
	import('../modules/members/components/the-queue-members.vue');
const OpenedMember = () =>
	import('../modules/members/components/opened-queue-member.vue');
const MembersGeneral = () =>
	import('../modules/members/components/opened-queue-member-general.vue');
const MembersVariables = () =>
	import('../modules/members/components/opened-queue-member-variables.vue');

const QueuesRoutes: RouteRecordRaw[] = [
	{
		path: '/contact-center/queues',
		name: RouteNames.Queues,
		component: Queues,
		meta: {
			WtObject: WtObject.Queue,
			UiSection: AdminSections.Queues,
		},
	},
	{
		path: '/contact-center/queues/:id',
		name: `${RouteNames.Queues}-card`,
		redirect: {
			name: QueuesRoutesName.GENERAL,
		},
		component: OpenedQueue,
		meta: {
			WtObject: WtObject.Queue,
			UiSection: AdminSections.Queues,
		},
		children: [
			{
				path: 'general',
				name: QueuesRoutesName.GENERAL,
				component: General,
			},
			{
				path: 'parameters',
				name: QueuesRoutesName.PARAMETERS,
				component: Params,
			},
			{
				path: 'communication-timeouts',
				name: QueuesRoutesName.COMMUNICATION_TIMEOUTS,
				component: CommunicationTimeouts,
			},
			{
				path: 'processing',
				name: QueuesRoutesName.PROCESSING,
				component: Processing,
			},
			{
				path: 'agents',
				name: QueuesRoutesName.AGENTS,
				component: Agents,
			},
			{
				path: 'skills/:skillId?',
				name: QueuesRoutesName.SKILLS,
				component: Skills,
			},
			{
				path: 'amd',
				name: QueuesRoutesName.AMD,
				component: Amd,
			},
			{
				path: 'resources/:resourceId?',
				name: QueuesRoutesName.RESOURCES,
				component: Resources,
			},
			{
				path: 'buckets/:bucketId?',
				name: QueuesRoutesName.BUCKETS,
				component: Buckets,
			},
			{
				path: 'hooks/:hookId?',
				name: QueuesRoutesName.HOOKS,
				component: Hooks,
			},
			{
				path: 'variables',
				name: QueuesRoutesName.VARIABLES,
				component: Variables,
			},
			{
				path: 'permissions/:permissionId?',
				name: QueuesRoutesName.PERMISSIONS,
				component: PermissionsTab,
			},
			{
				path: 'logs',
				name: QueuesRoutesName.LOGS,
				component: Logs,
			},
		],
	},
	{
		path: '/contact-center/queues/:queueId/members',
		name: RouteNames.Members,
		component: Members,
		meta: {
			WtObject: WtObject.Queue,
			UiSection: AdminSections.Queues,
		},
	},
	{
		path: '/contact-center/queues/:queueId/members/:id',
		name: `${RouteNames.Members}-card`,
		redirect: {
			name: QueuesRoutesName.MEMBERS_GENERAL,
		},
		component: OpenedMember,
		meta: {
			WtObject: WtObject.Queue,
			UiSection: AdminSections.Queues,
		},
		children: [
			{
				path: 'general',
				name: QueuesRoutesName.MEMBERS_GENERAL,
				component: MembersGeneral,
			},
			{
				path: 'variables',
				name: QueuesRoutesName.MEMBERS_VARIABLES,
				component: MembersVariables,
			},
		],
	},
];
export default QueuesRoutes;
