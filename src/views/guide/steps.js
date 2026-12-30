const steps = [
  {
    element: '#hamburger-container',
    popover: {
      title: '侧边栏',
      description: '点击此处展开或收起左侧菜单。',
      position: 'bottom'
    }
  },
  {
    element: '#breadcrumb-container',
    popover: {
      title: '当前位置',
      description: '查看当前页面的位置，点击上级名称即可返回。',
      position: 'bottom'
    }
  },
  {
    element: '#header-search',
    popover: {
      title: '搜索菜单',
      description: '输入菜单名称，快速打开页面。',
      position: 'left'
    }
  },
  {
    element: '#screenfull',
    popover: {
      title: '全屏显示',
      description: '点击此处进入或退出全屏。',
      position: 'left'
    }
  },
  {
    element: '#size-select',
    popover: {
      title: '组件尺寸',
      description: '调整按钮、输入框等组件的大小。',
      position: 'left'
    }
  },
  {
    element: '#tags-view-container',
    popover: {
      title: '标签栏',
      description: '在已打开的页面之间切换，右键点击标签可刷新或关闭页面。',
      position: 'bottom'
    },
    padding: 0
  }
]

export default steps
