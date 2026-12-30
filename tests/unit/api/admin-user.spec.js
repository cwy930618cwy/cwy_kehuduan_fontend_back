import request from '@/utils/request'
import { getUserPage, getUserById, addUser, updateUser, deleteUser } from '@/api/admin-user'

jest.mock('element-ui', () => ({ Message: { error: jest.fn() }}))

describe('管理端用户接口', () => {
  const adapter = request.defaults.adapter
  const user = { id: 8, username: ' 小明 ', password: ' secret ' }

  beforeEach(() => {
    request.defaults.adapter = jest.fn(config => Promise.resolve({
      config, status: 200, data: { code: 1, data: null }
    }))
  })

  afterEach(() => {
    request.defaults.adapter = adapter
  })

  it('分页使用去掉首尾空格的账号和 Java 分页参数', async() => {
    await getUserPage({ username: user.username, page: 2, pageSize: 20 })
    expect(request.defaults.adapter.mock.calls[0][0]).toMatchObject({
      method: 'get', url: expect.stringMatching(/\/admin\/user\/page$/),
      params: { username: '小明', page: 2, pageSize: 20 }
    })
  })

  it('新增只提交账号和原样的初始密码', async() => {
    await addUser(user)
    const config = request.defaults.adapter.mock.calls[0][0]
    expect(config).toMatchObject({ method: 'post', url: expect.stringMatching(/\/admin\/user$/) })
    expect(JSON.parse(config.data)).toEqual({ username: '小明', password: ' secret ' })
  })

  it('详情编号在路径里，编辑时不提交密码', async() => {
    await getUserById(user.id)
    await updateUser(user)
    const [detail, edit] = request.defaults.adapter.mock.calls.map(call => call[0])
    expect(detail).toMatchObject({ method: 'get', url: expect.stringMatching(/\/admin\/user\/8$/) })
    expect(edit).toMatchObject({ method: 'put', url: expect.stringMatching(/\/admin\/user$/) })
    expect(JSON.parse(edit.data)).toEqual({ id: 8, username: '小明' })
  })

  it('删除通过查询参数传编号', async() => {
    await deleteUser(user.id)
    const config = request.defaults.adapter.mock.calls[0][0]
    expect(config).toMatchObject({ method: 'delete', url: expect.stringMatching(/\/admin\/user$/), params: { id: 8 }})
    expect(config.data).toBeUndefined()
  })

  it('保留业务错误和权限拦截器返回的状态码及提示', async() => {
    request.defaults.adapter = config => Promise.resolve({ config, status: 200, data: { code: 0, msg: '账号已存在' }})
    await expect(addUser(user)).rejects.toThrow('账号已存在')
    for (const [status, msg] of [[401, '请先登录'], [403, '当前账号没有管理权限']]) {
      request.defaults.adapter = config => Promise.reject({ config, response: { status, data: { code: 0, msg }}})
      await expect(getUserById(user.id)).rejects.toMatchObject({ status, message: msg })
    }
  })
})
