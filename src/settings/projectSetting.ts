const setting = {
  //导航模式 vertical 左侧菜单模式 horizontal 顶部菜单模式 horizontal-mix 顶部混合
  navMode: 'horizontal-mix',
  //导航风格 dark 暗色侧边栏 light 白色侧边栏 header-dark 暗色顶栏
  navTheme: 'dark',
  // 是否处于移动端模式
  isMobile: false,
  //透明度设置
  opacitySetting: {
    //头部透明度
    headerOpacity: false,
    //侧栏透明度
    sidebarOpacity: false,
    //容器透明度
    containerOpacity: false,
  },
  //背景皮肤
  backgroundSkin: {
    //是否启用
    enabled: false,
    //背景图片URL
    imageUrl: '',
  },
  //顶部
  headerSetting: {
    //背景色
    bgColor: '#fff',
    //固定顶部
    fixed: true,
    //显示重载按钮
    isReload: true,
  },
  //页脚
  showFooter: true,
  //多标签
  multiTabsSetting: {
    //背景色
    bgColor: '#fff',
    //是否显示
    show: true,
    //固定多标签
    fixed: true,
  },
  //菜单
  menuSetting: {
    //最小宽度
    minMenuWidth: 64,
    //菜单宽度
    menuWidth: 200,
    //固定菜单
    fixed: true,
    //分割菜单
    mixMenu: true,
    //触发移动端侧边栏的宽度
    mobileWidth: 800,
    // 折叠菜单
    collapsed: false,
    //显示折叠触发器
    showTrigger: false,
  },
  //面包屑
  crumbsSetting: {
    //是否显示
    show: true,
    //显示图标
    showIcon: false,
  },
  //布局设置
  layoutSetting: {
    //内容区域最大宽度 ('full' | 'content')
    contentWidth: 'full',
    //内容区域内边距
    contentPadding: 16,
    //组件圆角大小
    borderRadius: 8,
    //启用布局间隙（左侧菜单、顶栏、内容区之间的间距）
    enableGap: true,
    //布局间隙大小
    gapSize: 16,
  },
  //菜单权限模式 FIXED 前端固定路由  BACK 动态获取
  permissionMode: 'FIXED',
  //是否开启路由动画
  isPageAnimate: true,
  //路由动画类型
  pageAnimateType: 'fade-transform',
}
export default setting


