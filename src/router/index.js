import Vue from 'vue'
import Router from 'vue-router'
import Layout from '@/layout'

Vue.use(Router)

const matches = () => import('@/views/football/Matches')
const catalog = () => import('@/views/football/Catalog.vue')
const planned = () => import('@/views/football/Planned')
const home = '/football/matches'

// 每个入口共用后台布局，侧栏直接展示该页面。
function menu(path, name, title, icon, component, props = {}) {
  return {
    path: '/football/' + path,
    component: Layout,
    children: [{
      path: '',
      name,
      component,
      props,
      meta: { title, icon, noCache: true, affix: component === matches }
    }]
  }
}

export const constantRoutes = [
  {
    path: '/redirect',
    component: Layout,
    hidden: true,
    children: [
      { path: '/redirect/:path(.*)', component: () => import('@/views/redirect/index') }
    ]
  },
  { path: '/login', component: () => import('@/views/login/index'), hidden: true },
  { path: '/', redirect: home, hidden: true },
  { path: '/football', redirect: home, hidden: true },
  { path: '/dashboard', redirect: home, hidden: true },
  { path: '/football/people', redirect: '/football/teams', hidden: true },

  menu('matches', 'FootballMatches', '比赛管理', 'list', matches),
  menu('competitions', 'FootballCompetitions', '赛事管理', 'star', catalog, { sectionKey: 'competitions' }),
  menu('teams', 'FootballTeams', '球队管理', 'peoples', catalog, { sectionKey: 'teams' }),
  menu('players', 'FootballPlayers', '球员管理', 'user', catalog, { sectionKey: 'players' }),
  menu('images', 'FootballImages', '图片素材管理（后期）', 'el-icon-picture-outline', planned),
  menu('player-years', 'FootballPlayerYears', '球员年度属性管理（后期）', 'chart', planned)
]

// 旧模板链接统一回到比赛管理。
export const asyncRoutes = [
  { path: '*', redirect: home, hidden: true }
]

const createRouter = () => new Router({
  scrollBehavior: () => ({ y: 0 }),
  routes: constantRoutes
})

const router = createRouter()

export function resetRouter() {
  router.matcher = createRouter().matcher
}

export default router
