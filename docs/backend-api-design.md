# Codex Cognitive Runtime 后台服务与接口设计

## 定位

UI 项目不直接读写 `~/.codex-cognitive-runtime/ledger.sqlite3`，也不直接执行 CLI。实际落地应在 `codex-cognitive-runtime`
项目中增加一个本地后台服务，作为 UI、CLI、MCP、Ledger 之间的受控边界。

服务默认只监听 `127.0.0.1`，不暴露公网；所有写入、删除、治理应用、wipe 等动作必须进入确认流程。

## 服务边界

后台服务复用 `codex_cognitive_runtime.service.MemoryService`，不要复制一套业务逻辑。

```text
UI
  -> Local HTTP API / SSE
      -> MemoryService
          -> Ledger
          -> CognitiveRuntime
          -> RuntimeMonitor
          -> Governance
          -> Doctor
```

## 建议进程

建议在 `codex-cognitive-runtime` 中新增：

```text
src/codex_cognitive_runtime/api_server.py
src/codex_cognitive_runtime/api_schema.py
scripts/codex-cognitive-runtime-api
```

首选实现方式：

- Python 标准库 `http.server` 或轻量 ASGI 服务。
- 初期优先 REST JSON，不引入数据库外的新持久化。
- Trace 和运行事件可增加 SSE：`GET /api/events/stream`。

## 通用响应

成功：

```json
{
  "ok": true,
  "data": {},
  "meta": {
    "request_id": "req_xxx",
    "generated_at": "2026-06-01T00:00:00Z"
  }
}
```

失败：

```json
{
  "ok": false,
  "error": {
    "code": "confirmation_required",
    "message": "This action requires explicit confirmation.",
    "details": {}
  }
}
```

## 接口分组

### System

| Method | Path                  | 说明                                |
| ------ | --------------------- | ----------------------------------- |
| GET    | `/api/status`         | 轻量状态，对应 `status`             |
| GET    | `/api/runtime-status` | 工作流运行态，对应 `runtime-status` |
| POST   | `/api/doctor/run`     | 运行 doctor                         |
| GET    | `/api/privacy`        | 隐私状态和存储策略                  |

### Memory

| Method | Path                                | 说明                                                            |
| ------ | ----------------------------------- | --------------------------------------------------------------- |
| GET    | `/api/memories`                     | 查询记忆，支持 `status/type/scope/project_key/session_id/limit` |
| GET    | `/api/memories/:id`                 | 记忆详情                                                        |
| POST   | `/api/memories/search`              | 召回调试，对应 `search`                                         |
| POST   | `/api/memories/ingest`              | 提交文本进入记忆审查                                            |
| POST   | `/api/memories/:id/promote`         | 提升记忆                                                        |
| POST   | `/api/memories/:id/reject`          | 拒绝记忆                                                        |
| POST   | `/api/memories/:id/delete`          | 软删除记忆                                                      |
| POST   | `/api/memories/:id/recall-feedback` | 召回反馈                                                        |

写操作请求体统一包含：

```json
{
  "note": "review note",
  "confirm": true
}
```

### Runtime Skill

| Method | Path                                | 说明                         |
| ------ | ----------------------------------- | ---------------------------- |
| GET    | `/api/runtime-skills`               | Runtime Skill 注入记录       |
| GET    | `/api/runtime-skills/:id`           | 注入详情                     |
| POST   | `/api/runtime-skills/:id/feedback`  | Runtime Skill 反馈           |
| GET    | `/api/runtime-skills/audit`         | 注入与反馈审计               |
| GET    | `/api/seed-skills`                  | Seed Skill 列表              |
| POST   | `/api/seed-skills/:id/trust-state`  | disable / restore / suppress |
| GET    | `/api/dynamic-skills`               | Dynamic Skill 列表           |
| POST   | `/api/dynamic-skills/:id/promote`   | 提升为 active durable skill  |
| POST   | `/api/dynamic-skills/:id/reject`    | 拒绝候选                     |
| POST   | `/api/dynamic-skills/:id/deprecate` | 废弃                         |

### Workflow Guard

| Method | Path                        | 说明                         |
| ------ | --------------------------- | ---------------------------- |
| GET    | `/api/workflows/status`     | 当前 active workflow         |
| GET    | `/api/workflows/violations` | 打开的违规事件               |
| GET    | `/api/workflows/recipes`    | learned verification recipes |
| POST   | `/api/workflows/prune`      | 清理运行记录                 |

### Trace

| Method | Path                      | 说明               |
| ------ | ------------------------- | ------------------ |
| GET    | `/api/traces`             | Trace 列表         |
| GET    | `/api/traces/:id`         | Trace 详情         |
| GET    | `/api/traces/:id/events`  | Trace 事件         |
| GET    | `/api/traces/:id/summary` | Trace 生命周期摘要 |
| GET    | `/api/traces/audit`       | Trace 健康审计     |
| POST   | `/api/traces/prune`       | 清理 Trace         |
| GET    | `/api/events/stream`      | SSE 实时事件流     |

### Governance

| Method | Path                       | 说明                       |
| ------ | -------------------------- | -------------------------- |
| POST   | `/api/governance/run`      | 运行治理，可 dry-run       |
| POST   | `/api/governance/periodic` | 周期治理                   |
| GET    | `/api/governance/policies` | 动态治理策略               |
| POST   | `/api/consolidation/run`   | 记忆合并                   |
| POST   | `/api/export`              | 导出数据                   |
| POST   | `/api/prune-events`        | 清理 processed events      |
| POST   | `/api/prune-runtime`       | 清理 runtime audit records |
| POST   | `/api/wipe`                | 清空 Ledger，必须二次确认  |

## 权限模型

前端操作按风险分级：

| 等级   | 操作                               | 前端处理               |
| ------ | ---------------------------------- | ---------------------- |
| read   | status/search/list/show/audit      | 直接执行               |
| write  | ingest/feedback/expire             | 操作确认               |
| review | promote/reject/dynamic promote     | 明确确认并记录 note    |
| admin  | delete/prune/wipe/apply governance | 二次确认，展示影响范围 |

后台仍然需要独立校验，不信任前端。

## UI 菜单映射

| 菜单              | 接口组                    |
| ----------------- | ------------------------- |
| 工作台 / 运行总览 | System + Trace + Workflow |
| 记忆系统          | Memory                    |
| Runtime Skill     | Runtime Skill             |
| 工作流守卫        | Workflow Guard            |
| Runtime Trace     | Trace                     |
| 治理与安全        | Governance + Privacy      |
| 开发工具          | 本地 UI 工具，不依赖后台  |

## 不确定项

- 后台是否允许跨进程长期运行，还是随 UI dev server 启停。
- 是否需要 WebSocket；当前建议 SSE 足够覆盖 trace/event 实时刷新。
- 是否要求认证。若只监听 `127.0.0.1`，初期可用一次性 local token；若暴露局域网，必须增加认证与 CORS 白名单。
