import { login, logout, getInfo } from '@/api/user'
import { resetRouter } from '@/router'

const state = {
  // undefined 表示刷新后尚未查询，null 表示已确认未登录。
  profile: undefined,
  // UserLoginVO 暂无角色字段，仅开放无需指定角色的页面。
  roles: []
}

const mutations = {
  SET_PROFILE(state, profile) {
    state.profile = profile
  }
}

const actions = {
  async login({ commit }, credentials) {
    const { data } = await login(credentials)
    commit('SET_PROFILE', data)
  },

  async getInfo({ commit, dispatch }) {
    const { data } = await getInfo()
    if (data) {
      commit('SET_PROFILE', data)
    } else {
      await dispatch('clearSession')
    }
  },

  async logout({ dispatch }) {
    await logout()
    await dispatch('clearSession')
  },

  clearSession({ state, commit, dispatch }) {
    if (state.profile) {
      resetRouter()
      commit('permission/SET_ROUTES', [], { root: true })
      dispatch('tagsView/delAllViews', null, { root: true })
    }
    commit('SET_PROFILE', null)
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
