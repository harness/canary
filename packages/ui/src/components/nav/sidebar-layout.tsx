import { Layout } from '../layout'
import { Sidebar } from '../sidebar'
import Header from './header'

export const SidebarLayout = ({
  sidebar,
  chat,
  mainContent
}: {
  sidebar: React.ReactNode
  chat: React.ReactNode
  mainContent: React.ReactNode
}) => {
  return (
    <Layout.Flex className="w-full" direction="column">
      <Header />
      <Layout.Grid columns="var(--cn-sidebar-container-full-width) 1fr">
        {sidebar}

        <Sidebar.Rail animate className="top-[var(--cn-header-height)]" />

        <Sidebar.Inset className="cn-content-full-height mr-cn-2xs grid grid-cols-[auto_1fr] rounded-t-cn-3 border border-l-0 bg-cn-1">
          <div className="overflow-y-auto overflow-x-hidden">{chat}</div>
          <div className="overflow-y-auto overflow-x-hidden">{mainContent}</div>
        </Sidebar.Inset>
      </Layout.Grid>
    </Layout.Flex>
  )
}
