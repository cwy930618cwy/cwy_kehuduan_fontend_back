// 资料表格与录入表单使用相同的字段定义。
export const sections = {
  competitions: {
    label: '赛事',
    fields: [
      ['name', '赛事名称', 'text', 80],
      ['type', '赛事类型', ['杯赛', '联赛']]
    ]
  },
  seasons: {
    label: '届次 / 赛季',
    fields: [
      ['competitionId', '所属赛事', 'competition'],
      ['name', '届次全称', 'text', 120],
      ['startYear', '开始年份', 'year'],
      ['endYear', '结束年份', 'year']
    ]
  },
  teams: {
    label: '球队',
    fields: [
      ['name', '球队名称', 'text', 100],
      ['type', '球队类型', ['国家队', '俱乐部']],
      ['country', '国家或地区', 'text', 80],
      ['logo', '队徽地址', 'text', 512, true]
    ]
  },
  players: {
    label: '球员',
    fields: [
      ['name', '中文名', 'text', 100],
      ['originalName', '原文名', 'text', 160, true],
      ['nationality', '国籍', 'text', 80, true],
      ['birthDate', '出生日期', 'date', null, true],
      ['avatar', '默认头像地址', 'text', 512, true],
      ['bio', '球员介绍', 'textarea', 3000, true]
    ]
  }
}

export function emptyCatalog() {
  return { competitions: [], seasons: [], teams: [], players: [], formations: [] }
}

export function byId(items, id) {
  return items.find(item => item.id === id) || {}
}

export function score(match) {
  return match.homeScore == null || match.awayScore == null ? '待补' : match.homeScore + ' – ' + match.awayScore
}
