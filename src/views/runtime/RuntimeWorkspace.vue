<template>
  <main class="runtime-page">
    <section class="page-title">
      <div>
        <p class="eyebrow">{{ page.domain }}</p>
        <h1>{{ page.title }}</h1>
      </div>
      <a-space wrap>
        <a-button
          v-for="action in page.actions"
          :key="action"
          :type="action === page.primaryAction ? 'primary' : 'default'"
        >
          {{ action }}
        </a-button>
      </a-space>
    </section>

    <section class="panel-grid">
      <a-card v-for="item in page.stats" :key="item.label" size="small">
        <a-statistic :title="item.label" :value="item.value" :suffix="item.suffix" />
      </a-card>
    </section>

    <section class="workspace-grid">
      <a-card :title="page.tableTitle">
        <a-table :columns="columns" :data-source="page.rows" :pagination="false" size="middle" row-key="id">
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'status'">
              <a-tag :color="record.color">{{ record.status }}</a-tag>
            </template>
          </template>
        </a-table>
      </a-card>

      <a-card title="操作边界">
        <a-list :data-source="page.boundaries" size="small">
          <template #renderItem="{ item }">
            <a-list-item>
              <a-list-item-meta :title="item.title" :description="item.detail" />
            </a-list-item>
          </template>
        </a-list>
      </a-card>
    </section>

    <a-card title="关联命令">
      <a-descriptions :column="{ xs: 1, md: 2 }" size="small" bordered>
        <a-descriptions-item v-for="item in page.commands" :key="item.label" :label="item.label">
          <code>{{ item.command }}</code>
        </a-descriptions-item>
      </a-descriptions>
    </a-card>
  </main>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const columns = [
  { title: '对象', dataIndex: 'name', key: 'name' },
  { title: '状态', dataIndex: 'status', key: 'status', width: 110 },
  { title: '范围', dataIndex: 'scope', key: 'scope', width: 140 },
  { title: '更新时间', dataIndex: 'updatedAt', key: 'updatedAt', width: 150 },
]

const pages: Record<string, any> = {
  doctor: {
    domain: 'System',
    title: 'Doctor 检查',
    actions: ['运行检查', '隐私报告', '模型烟测'],
    primaryAction: '运行检查',
    tableTitle: '检查项',
    stats: [
      { label: 'Fatal', value: 0, suffix: '项' },
      { label: 'Warn', value: 0, suffix: '项' },
      { label: 'Info', value: 0, suffix: '项' },
    ],
    rows: [
      row('plugin-root', '插件根目录', '未运行', 'local', 'gray'),
      row('sqlite-ledger', 'SQLite Ledger', '未运行', '~/.codex-cognitive-runtime', 'gray'),
      row('mcp-server', 'MCP Server', '未运行', 'local', 'gray'),
    ],
    boundaries: [
      boundary('只读默认', 'Doctor 检查不应修改 Ledger 业务数据。'),
      boundary('模型烟测', '仅在用户明确触发时调用本地 codex exec。'),
    ],
    commands: [
      cmd('基础检查', './scripts/codex-cognitive-runtime doctor'),
      cmd('隐私报告', './scripts/codex-cognitive-runtime doctor --privacy'),
    ],
  },
  memoryLedger: memoryPage('Ledger 记忆', '所有 reviewed memory 的主数据视图', [
    row('mem-active', 'active memories', '正常', 'global/project/session', 'green'),
    row('mem-quarantined', 'quarantined memories', '待审', 'review queue', 'gold'),
    row('mem-rejected', 'rejected memories', '归档', 'ledger', 'red'),
  ]),
  memoryQueue: memoryPage('审核队列', '候选记忆准入与人工处理', [
    row('candidate', 'candidate memory', '待处理', 'candidate', 'blue'),
    row('quarantine', 'quarantined memory', '需确认', 'quarantined', 'gold'),
    row('superseded', 'superseded memory', '已合并', 'ledger', 'gray'),
  ]),
  memoryRecall: memoryPage('召回调试', '按 query、cwd、session 观察召回结果', [
    row('search', 'search context', '可用', 'query', 'green'),
    row('recall-event', 'recall events', '可追踪', 'session/turn', 'blue'),
    row('feedback', 'recall feedback', '可调整', 'memory id', 'purple'),
  ]),
  runtimeSkills: skillPage('Runtime Skill 注入记录', '临时任务策略生成与反馈归因', [
    row('injection', 'runtime skill injection', '可审计', 'session/turn', 'blue'),
    row('feedback', 'runtime skill feedback', '可记录', 'target dimension', 'green'),
    row('audit', 'runtime skill audit', '可汇总', 'ledger', 'purple'),
  ]),
  seedSkills: skillPage('Seed Skills', '冷启动技能基础与信任状态', [
    row('trusted', 'trusted seed skill', '可用', 'seed', 'green'),
    row('disabled', 'disabled seed skill', '停用', 'seed', 'gray'),
    row('suppressed', 'suppressed seed skill', '抑制', 'seed', 'red'),
  ]),
  dynamicSkills: skillPage('Dynamic Skills', '成功工作流沉淀的 durable skill 候选', [
    row('candidate', 'dynamic skill candidate', '待提升', 'candidate', 'gold'),
    row('active', 'active durable skill', '可用', 'durable', 'green'),
    row('deprecated', 'deprecated skill', '归档', 'durable', 'gray'),
  ]),
  workflowStatus: workflowPage('运行状态', '观察 inspect、edit、verify、stop 的当前状态', [
    row('active-workflow', 'active workflow', '跟踪中', 'session/turn', 'blue'),
    row('pending-step', 'pending required step', '等待', 'workflow', 'gold'),
    row('completed-step', 'completed steps', '已记录', 'workflow', 'green'),
  ]),
  workflowViolations: workflowPage('违规事件', '缺少检查、缺少验证、误报完成等风险', [
    row('missing-inspect', 'missing inspection', '打开', 'workflow', 'red'),
    row('missing-verify', 'changed without verification', '打开', 'workflow', 'red'),
    row('false-success', 'claimed success after failure', '打开', 'workflow', 'volcano'),
  ]),
  verificationRecipes: workflowPage('验证配方', '从成功工作流中学习可复用验证命令', [
    row('pytest', 'pytest / unittest recipe', '可推荐', 'project', 'green'),
    row('frontend-check', 'pnpm check recipe', '可推荐', 'project', 'green'),
    row('failed-reuse', 'failed recipe reuse', '降权', 'project', 'gold'),
  ]),
  traceList: tracePage('Trace 列表', '从 prompt 到 outcome 的全链路记录', [
    row('trace-open', 'open trace', '进行中', 'session/turn', 'blue'),
    row('trace-complete', 'completed trace', '完成', 'session/turn', 'green'),
    row('trace-failed', 'failed trace', '失败', 'session/turn', 'red'),
  ]),
  traceAudit: tracePage('Trace 审计', '孤儿反馈、失败 trace、陈旧 trace 健康检查', [
    row('stale-open', 'stale open trace', '需处理', 'trace', 'gold'),
    row('orphan-feedback', 'orphan feedback', '需关联', 'trace', 'purple'),
    row('failed-flow', 'failed flow', '需排查', 'trace', 'red'),
  ]),
  governancePolicies: governancePage('治理策略', '动态 policy 与周期治理报告', [
    row('admission-policy', 'admission policy', '启用', 'governance', 'green'),
    row('recall-policy', 'recall suppression policy', '启用', 'governance', 'blue'),
    row('periodic-report', 'periodic governance report', '可生成', 'governance', 'purple'),
  ]),
  privacy: governancePage('隐私边界', '事件脱敏、严格隐私、MCP 权限开关', [
    row('raw-events', 'raw event storage', '默认关闭', 'env', 'green'),
    row('strict-privacy', 'strict privacy', '可开启', 'env', 'blue'),
    row('mcp-write', 'MCP write tools', '默认关闭', 'env', 'gold'),
  ]),
  pluginConfig: governancePage('插件配置', '安装状态、hooks、MCP、Codex config', [
    row('hooks', 'Codex hooks', '需检查', 'config', 'blue'),
    row('mcp', 'MCP server', '需检查', 'config', 'blue'),
    row('marketplace', 'plugin marketplace', '需检查', 'config', 'blue'),
  ]),
}

const route = useRoute()
const page = computed(() => pages[String(route.meta.pageKey)] ?? pages.doctor)

function row(id: string, name: string, status: string, scope: string, color: string) {
  return { id, name, status, scope, color, updatedAt: '待接入' }
}

function boundary(title: string, detail: string) {
  return { title, detail }
}

function cmd(label: string, command: string) {
  return { label, command }
}

function memoryPage(title: string, tableTitle: string, rows: any[]) {
  return basePage(
    'Memory',
    title,
    tableTitle,
    rows,
    ['刷新', '搜索', '导出'],
    [
      cmd('搜索', './scripts/codex-cognitive-runtime search "<query>"'),
      cmd('队列', './scripts/codex-cognitive-runtime queue --status quarantined'),
      cmd('导出', './scripts/codex-cognitive-runtime export --output ~/codex-cognitive-runtime-export.json'),
    ],
  )
}

function skillPage(title: string, tableTitle: string, rows: any[]) {
  return basePage(
    'Runtime Skill',
    title,
    tableTitle,
    rows,
    ['刷新', '反馈', '审计'],
    [
      cmd('注入记录', './scripts/codex-cognitive-runtime runtime-skills list'),
      cmd('Seed', './scripts/codex-cognitive-runtime seed-skills list'),
      cmd('Dynamic', './scripts/codex-cognitive-runtime dynamic-skills list --status candidate'),
    ],
  )
}

function workflowPage(title: string, tableTitle: string, rows: any[]) {
  return basePage(
    'Workflow Guard',
    title,
    tableTitle,
    rows,
    ['刷新', '查看详情', '关闭事件'],
    [
      cmd('运行态', './scripts/codex-cognitive-runtime runtime-status --pretty'),
      cmd('清理运行记录', './scripts/codex-cognitive-runtime prune-runtime'),
    ],
  )
}

function tracePage(title: string, tableTitle: string, rows: any[]) {
  return basePage(
    'Runtime Trace',
    title,
    tableTitle,
    rows,
    ['刷新', '查看 Trace', '审计'],
    [
      cmd('列表', './scripts/codex-cognitive-runtime traces list'),
      cmd('摘要', './scripts/codex-cognitive-runtime traces summary <trace_id>'),
      cmd('审计', './scripts/codex-cognitive-runtime traces audit'),
    ],
  )
}

function governancePage(title: string, tableTitle: string, rows: any[]) {
  return basePage(
    'Governance',
    title,
    tableTitle,
    rows,
    ['刷新', '生成报告', '应用策略'],
    [
      cmd('治理', './scripts/codex-cognitive-runtime govern'),
      cmd('周期治理', './scripts/codex-cognitive-runtime govern-periodic'),
      cmd('插件状态', './scripts/codex-cognitive-runtime plugin status'),
    ],
  )
}

function basePage(domain: string, title: string, tableTitle: string, rows: any[], actions: string[], commands: any[]) {
  return {
    domain,
    title,
    actions,
    primaryAction: actions[0],
    tableTitle,
    stats: [
      { label: 'Total', value: rows.length, suffix: '类' },
      {
        label: 'Active',
        value: rows.filter((item) => ['正常', '可用', '启用', '完成'].includes(item.status)).length,
        suffix: '类',
      },
      {
        label: 'Attention',
        value: rows.filter((item) => ['待审', '需处理', '打开', '需确认'].includes(item.status)).length,
        suffix: '类',
      },
    ],
    rows,
    boundaries: [
      boundary('本地 Ledger 为准', '所有业务状态以本机 SQLite Ledger 为数据源。'),
      boundary('写操作显式确认', 'promote、reject、delete、wipe、apply 等操作进入确认流程。'),
      boundary('隐私优先', '默认展示脱敏摘要，严格隐私模式只展示 hash 和计数。'),
    ],
    commands,
  }
}
</script>

<style scoped lang="less">
.runtime-page {
  min-height: 100%;
  padding: 24px;
  background: var(--ant-color-bg-layout);
}

.page-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;

  h1 {
    margin: 0;
    font-size: 24px;
    line-height: 32px;
  }
}

.eyebrow {
  margin: 0 0 4px;
  color: var(--ant-color-text-tertiary);
}

.panel-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.workspace-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(320px, 0.8fr);
  gap: 16px;
  margin-bottom: 16px;
}

code {
  color: var(--ant-color-primary);
  white-space: normal;
}

@media (max-width: 1100px) {
  .panel-grid,
  .workspace-grid {
    grid-template-columns: 1fr;
  }
}
</style>
