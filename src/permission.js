import router from './router'
import store from './store'
import { Message } from 'element-ui'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import getPageTitle from '@/utils/get-page-title'

NProgress.configure({ showSpinner: false })

router.beforeEach(async(to, from, next) => {
  NProgress.start()
  document.title = getPageTitle(to.meta.title)

  if (to.path === '/auth-redirect') return next()

  const isLogin = to.path === '/login'
  const previous = store.getters.profile
  // 首次打开和站内切换页面都向服务器确认会话。刚登录或刚退出时已有结果。
  if (previous === undefined || (previous && from.path !== '/login')) {
    try {
      await store.dispatch('user/getInfo')
      if (previous && !store.getters.profile) Message.warning('登录已过期，请重新登录')
    } catch (error) {
      await store.dispatch('user/clearSession')
      Message.error(error.message)
    }
  }

  if (!store.getters.profile) {
    if (isLogin) return next()
    return next({ path: '/login', query: { redirect: to.fullPath }, replace: true })
  }

  if (isLogin) return next({ path: '/', replace: true })

  if (!store.state.permission.addRoutes.length) {
    const routes = await store.dispatch('permission/generateRoutes', store.getters.roles)
    router.addRoutes(routes)
    // 直接刷新动态页面时，用刚添加的路由重新匹配地址。
    if (!to.matched.length) return next({ ...to, replace: true })
  }
  next()
})

router.afterEach(() => {
  NProgress.done()
})
