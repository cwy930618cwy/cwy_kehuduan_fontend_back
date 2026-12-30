import request from '@/utils/request'

const base = '/admin/football/'

// 基础资料和比赛共用后台登录会话
export const getCatalog = () => request.get(base + 'catalog')
export const saveRecord = (kind, data) => request.post(base + kind, data)
export const getMatches = params => request.get(base + 'matches', { params })
export const getMatch = id => request.get(base + 'matches/' + id)
export const getPrevious = params => request.get(base + 'previous', { params })
