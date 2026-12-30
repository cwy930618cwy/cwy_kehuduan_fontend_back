import request from '@/utils/request'

// 对应 UserController 的 @RequestMapping 和各方法的路径。
const userPath = '/user/user'

export function register(data) {
  return request.post(userPath + '/register', data)
}

export function login(data) {
  return request.post(userPath + '/login', data)
}

export function getInfo() {
  // 首次访问时没有会话是正常情况。
  return request.get(userPath + '/me', { allowAnonymous: true })
}

export function logout() {
  return request.post(userPath + '/logout')
}
