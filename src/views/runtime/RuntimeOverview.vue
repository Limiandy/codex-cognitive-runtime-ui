<template>
  <main class="runtime-page">
    <section class="page-title">
      <div>
        <p class="eyebrow">Codex Cognitive Runtime</p>
        <h1>运行总览</h1>
      </div>
      <a-space>
        <a-button>
          <template #icon><SvgIcon name="solar:refresh-outline" /></template>
          刷新
        </a-button>
        <a-button type="primary">
          <template #icon><SvgIcon name="solar:stethoscope-outline" /></template>
          Doctor
        </a-button>
      </a-space>
    </section>

    <section class="metric-grid">
      <a-card v-for="item in metrics" :key="item.label" size="small">
        <a-statistic :title="item.label" :value="item.value" :suffix="item.suffix" />
        <p class="metric-note">{{ item.note }}</p>
      </a-card>
    </section>

    <section class="content-grid">
      <a-card title="Runtime 链路" class="flow-card">
        <div class="runtime-flow">
          <div v-for="step in runtimeFlow" :key="step.title" class="flow-step">
            <SvgIcon :name="step.icon" />
            <div>
              <strong>{{ step.title }}</strong>
              <span>{{ step.state }}</span>
            </div>
          </div>
        </div>
      </a-card>

      <a-card title="今日风险">
        <a-list :data-source="risks" size="small">
          <template #renderItem="{ item }">
            <a-list-item>
              <a-list-item-meta :title="item.title" :description="item.description" />
              <a-tag :color="item.color">{{ item.level }}</a-tag>
            </a-list-item>
          </template>
        </a-list>
      </a-card>
    </section>

    <section class="content-grid">
      <a-card title="最近活动">
        <a-timeline>
          <a-timeline-item v-for="item in activities" :key="item.time" :color="item.color">
            <span class="timeline-time">{{ item.time }}</span>
            {{ item.text }}
          </a-timeline-item>
        </a-timeline>
      </a-card>

      <a-card title="核心命令">
        <a-descriptions :column="1" size="small" bordered>
          <a-descriptions-item v-for="item in commands" :key="item.label" :label="item.label">
            <code>{{ item.command }}</code>
          </a-descriptions-item>
        </a-descriptions>
      </a-card>
    </section>
  </main>
</template>

<script setup lang="ts">
import { SvgIcon } from '@/common'

const metrics = [
  { label: 'Active Memories', value: 0, suffix: '条', note: 'Ledger 当前有效记忆' },
  { label: 'Runtime Skills', value: 0, suffix: '次', note: '本地注入记录' },
  { label: 'Open Violations', value: 0, suffix: '个', note: '未关闭工作流风险' },
  { label: 'Trace Health', value: 100, suffix: '%', note: 'Trace 表健康度' },
]

const runtimeFlow = [
  { title: 'Hook Event', state: 'UserPromptSubmit / PostToolUse / Stop', icon: 'solar:login-2-outline' },
  { title: 'Memory Review', state: '候选提取、审查、入 Ledger', icon: 'solar:clipboard-check-outline' },
  { title: 'Runtime Skill', state: '按任务生成临时策略', icon: 'solar:bolt-outline' },
  { title: 'Workflow Guard', state: '检查 inspect / edit / verify', icon: 'solar:shield-check-outline' },
  { title: 'Trace Monitor', state: '串联全流程事件', icon: 'solar:route-outline' },
]

const risks = [
  { title: '原始事件存储', description: '默认关闭', level: '正常', color: 'green' },
  { title: 'Runtime Observer', description: '默认开启', level: '关注', color: 'blue' },
  { title: 'MCP 写权限', description: '需显式环境变量开启', level: '受控', color: 'gold' },
]

const activities = [
  { time: '09:00', text: 'SessionStart 注入本地记忆上下文', color: 'green' },
  { time: '09:12', text: 'Runtime Skill 完成一次任务策略生成', color: 'blue' },
  { time: '09:24', text: 'Workflow Guard 记录验证证据', color: 'gray' },
]

const commands = [
  { label: '状态', command: './scripts/codex-cognitive-runtime status' },
  { label: '运行态', command: './scripts/codex-cognitive-runtime runtime-status --pretty' },
  { label: '健康检查', command: './scripts/codex-cognitive-runtime doctor --privacy' },
  { label: 'Trace', command: './scripts/codex-cognitive-runtime traces list' },
]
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

.eyebrow,
.metric-note,
.timeline-time {
  color: var(--ant-color-text-tertiary);
}

.eyebrow {
  margin: 0 0 4px;
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.metric-note {
  margin: 8px 0 0;
}

.content-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}

.runtime-flow {
  display: grid;
  gap: 12px;
}

.flow-step {
  display: grid;
  grid-template-columns: 32px minmax(0, 1fr);
  align-items: center;
  gap: 12px;
  min-height: 48px;
  padding: 10px 12px;
  border: 1px solid var(--ant-color-border-secondary);
  border-radius: 8px;

  span {
    display: block;
    color: var(--ant-color-text-secondary);
  }
}

.timeline-time {
  margin-right: 8px;
}

code {
  color: var(--ant-color-primary);
  white-space: normal;
}

@media (max-width: 1100px) {
  .metric-grid,
  .content-grid {
    grid-template-columns: 1fr;
  }
}
</style>
