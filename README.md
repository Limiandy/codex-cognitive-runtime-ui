# Codex Cognitive Runtime UI

这是从 `Limiandy/AppDock-template` 扁平化得到的 Vue 3 单体前端项目。项目保留 Vite、TypeScript、Ant Design
Vue、Pinia、主题编辑器、图标预览和 SuperTable 示例能力；原模板中的 pnpm
workspace、主应用/子应用目录、qiankun 微前端注册和子应用管理脚本已移除。

## 项目结构

```text
.
├── src/                       # 单体应用源码
│   ├── common/                # 原 common 公共库，已合并为内部源码
│   ├── components/            # 应用组件
│   ├── hooks/                 # 组合式逻辑
│   ├── layout/                # 布局
│   ├── router/                # 路由
│   ├── store/                 # Pinia 状态
│   └── views/                 # 页面
├── scripts/                   # 本地辅助脚本
├── docker/supabase/           # 本地 Supabase 环境
├── vite.config.ts
└── package.json
```

## 环境要求

- Node.js 20+
- pnpm 9+

## 常用命令

```bash
pnpm install
pnpm dev
pnpm build
pnpm preview
pnpm run check
pnpm run fix
```

## 本地 Supabase

项目保留原模板的轻量 Docker Supabase 环境，用于 SuperTable 的分页、查询和 CRUD 调试。

```bash
pnpm supabase:start
pnpm supabase:status
pnpm supabase:stop
pnpm supabase:reset
```

首次启动会生成 `docker/supabase/.env.local`，该文件只用于本机调试，不要提交。

默认地址：

```text
Supabase URL: http://localhost:54321
Postgres:     localhost:55432
Storage bucket: super-table-files
```

## 迁移说明

- 根目录现在就是唯一 Vite 应用，不再需要 `main-app`。
- `common` 已合并到 `src/common`，业务代码通过 `@/common` 引用。
- 已移除 `application/*`、`pnpm-workspace.yaml`、qiankun 注册和子应用生成/选择/删除脚本。
- 构建产物统一输出到 `dist/`。
