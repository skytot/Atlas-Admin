import type { App } from 'vue'
import {
  create,
  NConfigProvider,
  NMessageProvider,
  NDialogProvider,
  NNotificationProvider,
  NLoadingBarProvider,
  // layout & navigation
  NLayout,
  NLayoutHeader,
  NLayoutContent,
  NLayoutFooter,
  NLayoutSider,
  NMenu,
  NBreadcrumb,
  NBreadcrumbItem,
  // basics often used in layout/header
  NIcon,
  NDropdown,
  NSpace,
  NAvatar,
  NTooltip,
  NButton,
  NSwitch,
  NBadge,
  NForm,
  NFormItem,
  NInput,
  NCard,
  NResult,
  NDivider,
  NTabs,
  NTabPane,
  NSelect,
  NDrawer,
  NDrawerContent,
  NBackTop,
  NSlider,
  NCheckbox,
  NText,
} from 'naive-ui'

const naive = create({
  components: [
    // providers
    NConfigProvider,
    NMessageProvider,
    NDialogProvider,
    NNotificationProvider,
    NLoadingBarProvider,
    // layout & nav
    NLayout,
    NLayoutHeader,
    NLayoutContent,
    NLayoutFooter,
    NLayoutSider,
    NMenu,
    NBreadcrumb,
    NBreadcrumbItem,
    // header bits
    NIcon,
    NDropdown,
    NSpace,
    NAvatar,
    NTooltip,
    NButton,
    NSwitch,
    NBadge,
    NForm,
    NFormItem,
    NInput,
    NCard,
    NResult,
    NDivider,
    NTabs,
    NTabPane,
    NSelect,
    NDrawer,
    NDrawerContent,
    NBackTop,
    // form components
    NSlider,
    NCheckbox,
    NText,
  ],
})

export function setupNaive(app: App<Element>): void {
  app.use(naive)
}


