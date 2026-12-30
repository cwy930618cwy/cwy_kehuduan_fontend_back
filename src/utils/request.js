import axios from 'axios'
import { Message } from 'element-ui'

// 通过同源代理请求，浏览器自动保存并发送后端的 HttpOnly 会话 Cookie。
const service = axios.create({
  baseURL: process.env.VUE_APP_BASE_API,
  timeout: 10000
})

service.interceptors.response.use(
  ({ data: result, config }) => {
    // 只有模板的演示接口仍使用 Mock 的成功码。
    const isDemo = config.url.includes('/vue-element-admin/')
    if (result && result.code === (isDemo ? 20000 : 1)) {
      return result
    }

    if (config.allowAnonymous && result && result.code === 0) {
      return { ...result, data: null }
    }

    const message = (result && (result.msg || result.message)) || '接口返回异常，请检查接口地址'
    if (isDemo) Message.error(message)
    throw new Error(message)
  },
  error => {
    const status = error.response && error.response.status
    const result = error.response && error.response.data
    const fallback = status ? `接口请求失败（HTTP ${status}），请检查后端服务` : '无法连接后端，请检查服务和代理地址'
    const message = (result && result.msg) || fallback
    if (error.config && error.config.url.includes('/vue-element-admin/')) Message.error(message)
    // 保留 HTTP 状态，管理页面需要区分会话失效和权限不足。
    const failure = new Error(message)
    failure.status = status
    return Promise.reject(failure)
  }
)

export default service
