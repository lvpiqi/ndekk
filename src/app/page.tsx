'use client';

import { useState } from 'react';
import { Layout, Menu, theme } from 'antd';
import {
  DashboardOutlined,
  UnorderedListOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import Dashboard from '@/components/Dashboard';
import TaskList from '@/components/TaskList';
import ClientList from '@/components/ClientList';

const { Header, Content, Sider } = Layout;

type PageKey = 'dashboard' | 'tasks' | 'clients';

export default function Home() {
  const [selectedPage, setSelectedPage] = useState<PageKey>('dashboard');
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const menuItems = [
    {
      key: 'dashboard',
      icon: <DashboardOutlined />,
      label: '仪表板',
    },
    {
      key: 'tasks',
      icon: <UnorderedListOutlined />,
      label: '任务管理',
    },
    {
      key: 'clients',
      icon: <TeamOutlined />,
      label: '客户端管理',
    },
  ];

  const renderContent = () => {
    switch (selectedPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'tasks':
        return <TaskList />;
      case 'clients':
        return <ClientList />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center', color: 'white' }}>
        <div style={{ fontSize: '20px', fontWeight: 'bold' }}>任务管理系统</div>
      </Header>
      <Layout>
        <Sider
          width={200}
          style={{ background: colorBgContainer }}
          breakpoint="lg"
          collapsedWidth="0"
        >
          <Menu
            mode="inline"
            selectedKeys={[selectedPage]}
            style={{ height: '100%', borderRight: 0 }}
            items={menuItems}
            onClick={({ key }) => setSelectedPage(key as PageKey)}
          />
        </Sider>
        <Layout style={{ padding: '24px' }}>
          <Content
            style={{
              padding: 24,
              margin: 0,
              minHeight: 280,
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
            }}
          >
            {renderContent()}
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );
}


