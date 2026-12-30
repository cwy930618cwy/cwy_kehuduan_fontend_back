import request from '@/utils/request'

const userPath = '/admin/user'

export function getUserPage({ username, page, pageSize }) {
  return request.get(userPath + '/page', {
    params: { username: username.trim(), page, pageSize }
  })
}

export function getUserById(id) {
  return request.get(userPath + '/' + id)
}

export function addUser({ username, password }) {
  return request.post(userPath, { username: username.trim(), password })
}

export function updateUser({ id, username }) {
  return request.put(userPath, { id, username: username.trim() })
}

export function deleteUser(id) {
  return request.delete(userPath, { params: { id }})
}
