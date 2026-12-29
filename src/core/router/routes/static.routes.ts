/**
 * 核心静态路由配置，供应用基础页面使用。
 */
export const staticRoutes = [
  { path: '/login', name: 'login', component: () => import('@/features/user/views/UserLogin.vue'), meta: { title: 'Login' } },
  {
    path: '/',
    component: () => import('@/layouts/default/AdminLayout.vue'),
    children: [
      { path: '', redirect: '/dashboard' },
      { path: '/redirect/:path(.*)', name: 'Redirect', component: () => import('@/features/redirect/index.vue'), meta: { title: 'Redirect', hideInMenu: true } },
      {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('@/features/dashboard/views/Dashboard.vue'),
        meta: { title: 'Dashboard', keepAlive: true, requiresAuth: true }
      },
      { path: '/demo/result-success', name: 'ResultSuccess', component: () => import('@/features/demo/views/ResultSuccess.vue'), meta: { title: 'Result Success', requiresAuth: true } },
      { path: '/demo/result-fail', name: 'ResultFail', component: () => import('@/features/demo/views/ResultFail.vue'), meta: { title: 'Result Fail', requiresAuth: true } },
      { path: '/demo/result-info', name: 'ResultInfo', component: () => import('@/features/demo/views/ResultInfo.vue'), meta: { title: 'Result Info', requiresAuth: true } },
      { path: '/demo/about', name: 'AboutDemo', component: () => import('@/features/demo/views/AboutDemo.vue'), meta: { title: 'About', requiresAuth: true } },
      {
        path: '/examples',
        name: 'Examples',
        component: () => import('@/features/examples/views/Index.vue'),
        redirect: '/examples/overview',
        meta: { title: '示例', requiresAuth: true },
        children: [
          {
            path: 'overview',
            name: 'ExampleOverview',
            component: () => import('@/features/examples/views/Overview.vue'),
            meta: { title: '示例-概览', requiresAuth: true }
          },
          {
            path: 'reports',
            name: 'ExampleReports',
            component: () => import('@/features/examples/views/ReportsIndex.vue'),
            redirect: '/examples/reports/summary',
            meta: { title: '示例-报表', requiresAuth: true },
            children: [
              {
                path: 'summary',
                name: 'ExampleReportsSummary',
                component: () => import('@/features/examples/views/Reports.vue'),
                meta: { title: '报表-概览', requiresAuth: true }
              },
              {
                path: 'monthly',
                name: 'ExampleReportsMonthly',
                component: () => import('@/features/examples/views/ReportsMonthly.vue'),
                meta: { title: '报表-月度', requiresAuth: true }
              }
            ]
          }
        ]
      }
    ]
  }
]
