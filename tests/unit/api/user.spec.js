import request from '@/utils/request'
import { register, login, getInfo, logout } from '@/api/user'

jest.mock('element-ui', () => ({ Message: { error: jest.fn() }}))

describe('Spring Boot 用户接口', () => {
  const credentials = { username: '小明', password: ' x ' }
  const profile = { id: 5, username: '小明', createTime: '2026-01-01T08:00:00' }
  const originalAdapter = request.defaults.adapter

  function reply(result) {
    const adapter = jest.fn(config => Promise.resolve({ data: result, config, status: 200 }))
    request.defaults.adapter = adapter
    return adapter
  }

  afterEach(() => {
    request.defaults.adapter = originalAdapter
  })

  it('注册和登录提交 JSON，保留密码空格', async() => {
    const send = reply({ code: 1, data: null })
    await register(credentials)
    expect(send.mock.calls[0][0]).toMatchObject({
      method: 'post', url: expect.stringMatching(/\/user\/user\/register$/), data: JSON.stringify(credentials)
    })
    const signIn = reply({ code: 1, data: profile })
    await expect(login(credentials)).resolves.toMatchObject({ data: profile })
    expect(signIn.mock.calls[0][0]).toMatchObject({
      method: 'post', url: expect.stringMatching(/\/user\/user\/login$/), data: JSON.stringify(credentials)
    })
  })

  it('查询和退出依赖浏览器会话，不传用户编号或 Token', async() => {
    const send = reply({ code: 1, data: profile })
    await getInfo()
    await logout()
    const [me, signOut] = send.mock.calls.map(call => call[0])
    expect(me).toMatchObject({ method: 'get', url: expect.stringMatching(/\/user\/user\/me$/) })
    expect(signOut).toMatchObject({ method: 'post', url: expect.stringMatching(/\/user\/user\/logout$/) })
    for (const config of [me, signOut]) {
      expect(config.headers['X-Token']).toBeUndefined()
      expect(config.params).toBeUndefined()
      expect(config.data).toBeUndefined()
    }
  })

  it('未登录查询返回空资料，登录失败展示后端 msg', async() => {
    reply({ code: 0, msg: '请先登录', data: null })
    await expect(getInfo()).resolves.toMatchObject({ data: null })
    reply({ code: 0, msg: '账号或密码错误', data: null })
    await expect(login(credentials)).rejects.toThrow('账号或密码错误')
  })

  it('只有模板演示接口接受 20000', async() => {
    reply({ code: 20000, data: { token: 'demo' }})
    await expect(login(credentials)).rejects.toThrow()
    await expect(request.get('/vue-element-admin/article/list')).resolves.toMatchObject({ code: 20000 })
  })
})
