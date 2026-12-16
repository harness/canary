import { useRouterContext, useTranslation } from '@/context'
import { TypesUser } from '@/types'
import { Avatar } from '@components/avatar'
import { DropdownMenu } from '@components/dropdown-menu'
import { Layout } from '@components/layout'
import { Sidebar } from '@components/sidebar'
import { Text } from '@components/text'

interface AppSidebarUserProps {
  /** The signed-in user. Shows their name (display name, or uid if there is none), email and avatar. */
  user?: TypesUser
  /** Called when the user picks Appearance in the menu. Open your theme dialog here. */
  openThemeDialog: () => void
  /** Called when the user picks Language in the menu. Open your language dialog here. */
  openLanguageDialog: () => void
  /** Called when the user picks Logout in the menu. Sign the user out here. */
  handleLogOut: () => void
}

/**
 * The signed-in user's row at the bottom of the app sidebar. Opens a menu with Settings, Appearance, Language and Logout.
 * @whenToNotUse A user avatar or menu anywhere else, or a menu with different items. Use Avatar or DropdownMenu. This row is only for the app sidebar footer.
 */
export const AppSidebarUser = ({ user, openThemeDialog, openLanguageDialog, handleLogOut }: AppSidebarUserProps) => {
  const { Link } = useRouterContext()
  const { t } = useTranslation()

  const userName = user?.display_name || user?.uid || ''

  return (
    <Sidebar.Item
      title={userName}
      description={user?.email}
      avatarFallback={userName}
      src={user?.url}
      className="!ml-0"
      dropdownMenuContent={
        <>
          <DropdownMenu.Header className="flex items-center gap-x-cn-xs">
            <Avatar name={userName} src={user?.url} size="lg" />
            <Layout.Grid className="gap-cn-3xs">
              <Text variant="body-single-line-strong" color="foreground-1" truncate>
                {userName}
              </Text>
              <Text variant="caption-single-line-normal" color="foreground-3" truncate>
                {user?.email}
              </Text>
            </Layout.Grid>
          </DropdownMenu.Header>
          <DropdownMenu.Group>
            <Link to="/profile-settings">
              <DropdownMenu.IconItem icon="settings" title={t('component:navbar.settings', 'Settings')} />
            </Link>

            <DropdownMenu.IconItem
              icon="theme"
              onClick={openThemeDialog}
              title={t('component:navbar.appearance', 'Appearance')}
            />
            <DropdownMenu.IconItem
              icon="chat-bubble-translate"
              onClick={openLanguageDialog}
              title={t('component:navbar.language', 'Language')}
            />
          </DropdownMenu.Group>
          <DropdownMenu.Separator />
          <DropdownMenu.IconItem icon="logout" onClick={handleLogOut} title={t('component:navbar.logout', 'Logout')} />
        </>
      }
    />
  )
}
