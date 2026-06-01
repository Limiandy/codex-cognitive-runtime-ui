import type { RouteRecordRaw } from 'vue-router'

export const DEFAULT_ROUTE_PATH = '/dashboard/overview'

export const asyncRoutes: RouteRecordRaw[] = [
  {
    path: '/dashboard',
    name: 'Dashboard',
    redirect: DEFAULT_ROUTE_PATH,
    meta: {
      title: '工作台',
      icon: 'solar:widget-5-outline',
    },
    children: [
      {
        path: 'overview',
        name: 'RuntimeOverview',
        component: () => import('@/views/runtime/RuntimeOverview.vue'),
        meta: { title: '运行总览', icon: 'solar:chart-2-outline' },
      },
      {
        path: 'doctor',
        name: 'Doctor',
        component: () => import('@/views/runtime/RuntimeWorkspace.vue'),
        meta: { title: 'Doctor 检查', icon: 'solar:stethoscope-outline', pageKey: 'doctor' },
      },
    ],
  },
  {
    path: '/memory',
    name: 'Memory',
    redirect: '/memory/ledger',
    meta: {
      title: '记忆系统',
      icon: 'solar:database-outline',
    },
    children: [
      {
        path: 'ledger',
        name: 'MemoryLedger',
        component: () => import('@/views/runtime/RuntimeWorkspace.vue'),
        meta: { title: 'Ledger 记忆', icon: 'solar:clipboard-list-outline', pageKey: 'memoryLedger' },
      },
      {
        path: 'queue',
        name: 'MemoryQueue',
        component: () => import('@/views/runtime/RuntimeWorkspace.vue'),
        meta: { title: '审核队列', icon: 'solar:inbox-outline', pageKey: 'memoryQueue' },
      },
      {
        path: 'recall',
        name: 'MemoryRecall',
        component: () => import('@/views/runtime/RuntimeWorkspace.vue'),
        meta: { title: '召回调试', icon: 'solar:magnifer-outline', pageKey: 'memoryRecall' },
      },
    ],
  },
  {
    path: '/skills',
    name: 'Skills',
    redirect: '/skills/runtime',
    meta: {
      title: 'Runtime Skill',
      icon: 'solar:magic-stick-3-outline',
    },
    children: [
      {
        path: 'runtime',
        name: 'RuntimeSkills',
        component: () => import('@/views/runtime/RuntimeWorkspace.vue'),
        meta: { title: '注入记录', icon: 'solar:bolt-outline', pageKey: 'runtimeSkills' },
      },
      {
        path: 'seed',
        name: 'SeedSkills',
        component: () => import('@/views/runtime/RuntimeWorkspace.vue'),
        meta: { title: 'Seed Skills', icon: 'solar:archive-outline', pageKey: 'seedSkills' },
      },
      {
        path: 'dynamic',
        name: 'DynamicSkills',
        component: () => import('@/views/runtime/RuntimeWorkspace.vue'),
        meta: { title: 'Dynamic Skills', icon: 'solar:stars-outline', pageKey: 'dynamicSkills' },
      },
    ],
  },
  {
    path: '/workflow',
    name: 'Workflow',
    redirect: '/workflow/status',
    meta: {
      title: '工作流守卫',
      icon: 'solar:shield-check-outline',
    },
    children: [
      {
        path: 'status',
        name: 'WorkflowStatus',
        component: () => import('@/views/runtime/RuntimeWorkspace.vue'),
        meta: { title: '运行状态', icon: 'solar:pulse-outline', pageKey: 'workflowStatus' },
      },
      {
        path: 'violations',
        name: 'WorkflowViolations',
        component: () => import('@/views/runtime/RuntimeWorkspace.vue'),
        meta: { title: '违规事件', icon: 'solar:danger-triangle-outline', pageKey: 'workflowViolations' },
      },
      {
        path: 'recipes',
        name: 'VerificationRecipes',
        component: () => import('@/views/runtime/RuntimeWorkspace.vue'),
        meta: { title: '验证配方', icon: 'solar:checklist-outline', pageKey: 'verificationRecipes' },
      },
    ],
  },
  {
    path: '/traces',
    name: 'Traces',
    redirect: '/traces/list',
    meta: {
      title: 'Runtime Trace',
      icon: 'solar:route-outline',
    },
    children: [
      {
        path: 'list',
        name: 'TraceList',
        component: () => import('@/views/runtime/RuntimeWorkspace.vue'),
        meta: { title: 'Trace 列表', icon: 'solar:list-check-outline', pageKey: 'traceList' },
      },
      {
        path: 'audit',
        name: 'TraceAudit',
        component: () => import('@/views/runtime/RuntimeWorkspace.vue'),
        meta: { title: 'Trace 审计', icon: 'solar:radar-outline', pageKey: 'traceAudit' },
      },
    ],
  },
  {
    path: '/governance',
    name: 'Governance',
    redirect: '/governance/policies',
    meta: {
      title: '治理与安全',
      icon: 'solar:settings-minimalistic-outline',
    },
    children: [
      {
        path: 'policies',
        name: 'GovernancePolicies',
        component: () => import('@/views/runtime/RuntimeWorkspace.vue'),
        meta: { title: '治理策略', icon: 'solar:tuning-square-outline', pageKey: 'governancePolicies' },
      },
      {
        path: 'privacy',
        name: 'Privacy',
        component: () => import('@/views/runtime/RuntimeWorkspace.vue'),
        meta: { title: '隐私边界', icon: 'solar:lock-keyhole-outline', pageKey: 'privacy' },
      },
      {
        path: 'plugin',
        name: 'PluginConfig',
        component: () => import('@/views/runtime/RuntimeWorkspace.vue'),
        meta: { title: '插件配置', icon: 'solar:plug-circle-outline', pageKey: 'pluginConfig' },
      },
    ],
  },
  {
    path: '/tools',
    name: 'Tools',
    redirect: '/tools/theme-editor',
    meta: {
      title: '开发工具',
      icon: 'solar:code-square-outline',
    },
    children: [
      {
        path: 'theme-editor',
        name: 'ThemeEditor',
        component: () => import('@/views/ThemeEditor/ThemeEditor.vue'),
        meta: { title: '主题编辑器', icon: 'solar:palette-outline' },
      },
      {
        path: 'icons',
        name: 'Icons',
        component: () => import('@/views/IconsRender.vue'),
        meta: { title: '图标库', icon: 'solar:album-outline' },
      },
    ],
  },
]

export const constantRoutes: RouteRecordRaw[] = [
  {
    path: '/:catchAll(.*)',
    name: 'NotFound',
    component: () => import('@/views/exceptions/NotFound.vue'),
  },
]
