import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import Settings3Line from '~icons/ri/settings-3-line';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar';
import { usePreferences } from '@/config/preferences-provider';
import { usePreferencesDrawer } from '@/layouts/_shared/preferences-drawer';
import { LayoutSidebarNavMain } from '@/layouts/layout-sidebar/components/nav-main.tsx';
import { useLayoutPreferencesStore } from '@/store/preferences/layout-preferences';

export function LayoutSidebar() {
  const { t } = useTranslation();
  const { setOpen: setPreferencesOpen } = usePreferencesDrawer();
  const { preferences } = usePreferences();
  const layout = useLayoutPreferencesStore((state) => state.layout);

  return (
    <Sidebar
      collapsible={layout === 'offcanvas' ? 'offcanvas' : 'icon'}
      dir={preferences.direction}
      side={preferences.direction === 'rtl' ? 'right' : 'left'}
      variant="inset"
    >
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              size="lg"
              tooltip={{ children: t('app.name'), side: preferences.direction === 'rtl' ? 'left' : 'right' }}
            >
              <Link to="/">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <span
                    aria-hidden
                    className="size-4 bg-current mask-[url(/logo.svg)] mask-alpha mask-contain mask-center mask-no-repeat"
                  />
                </div>
                <div className="grid flex-1 text-start text-sm leading-tight">
                  <span className="truncate font-medium">{t('app.name')}</span>
                  <span className="truncate text-xs">{t('app.description')}</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <LayoutSidebarNavMain />
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip={{
                children: t('panel.systemSettings'),
                side: preferences.direction === 'rtl' ? 'left' : 'right',
              }}
              onClick={() => setPreferencesOpen(true)}
            >
              <Settings3Line />
              <span>{t('panel.systemSettings')}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail aria-label={t('nav.sidebarToggle')} />
    </Sidebar>
  );
}
