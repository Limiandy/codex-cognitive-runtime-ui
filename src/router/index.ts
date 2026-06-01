import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import type { App } from 'vue'
import { asyncRoutes, constantRoutes, DEFAULT_ROUTE_PATH } from '@/router/BaseAppRoutes.ts'
import BasicLayout from '@/layout/BasicLayout.vue'

export type RouteWithoutChildren = Omit<RouteRecordRaw, 'children'> & {
  children?: RouteWithoutChildren[]
  meta?: Record<string, any>
}

export const routes: RouteWithoutChildren[] = [
  {
    path: '/',
    name: 'ROOT',
    component: BasicLayout,
    redirect: DEFAULT_ROUTE_PATH,
    meta: {},
    children: asyncRoutes,
  },
  ...constantRoutes,
]

const router = createRouter({
  history: createWebHistory(),
  routes: routes as RouteRecordRaw[],
  strict: true,
  scrollBehavior: () => ({ left: 0, top: 0 }),
})

export function setupRouter(app: App<Element>) {
  app.use(router)
}

export default router
