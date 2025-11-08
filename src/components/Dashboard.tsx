'use client';

import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Progress, message } from 'antd';
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  SyncOutlined,
  CloseCircleOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { supabase } from '@/lib/supabase';

interface Stats {
  total: number;
  pending: number;
  running: number;
  completed: number;
  failed: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    total: 0,
    pending: 0,
    running: 0,
    completed: 0,
    failed: 0,
  });
  const [onlineClients, setOnlineClients] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      // 获取任务统计
      const response = await fetch('/api/tasks/stats');
      const { data } = await response.json();
      if (data) {
        setStats(data);
      }

      // 获取在线客户端数量
      const clientsResponse = await fetch('/api/clients/stats/online');
      const clientsData = await clientsResponse.json();
      if (clientsData.data) {
        setOnlineClients(clientsData.data.count);
      }
    } catch (error: any) {
      message.error('获取统计数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();

    // 定时刷新
    const interval = setInterval(fetchStats, 5000);

    // 订阅实时更新
    const tasksSubscription = supabase
      .channel('tasks_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => {
        fetchStats();
      })
      .subscribe();

    const clientsSubscription = supabase
      .channel('clients_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'clients' }, () => {
        fetchStats();
      })
      .subscribe();

    return () => {
      clearInterval(interval);
      tasksSubscription.unsubscribe();
      clientsSubscription.unsubscribe();
    };
  }, []);

  const successRate = stats.total > 0 
    ? ((stats.completed / stats.total) * 100).toFixed(1) 
    : '0.0';
  
  const failureRate = stats.total > 0 
    ? ((stats.failed / stats.total) * 100).toFixed(1) 
    : '0.0';

  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>仪表板</h1>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={8}>
          <Card loading={loading}>
            <Statistic
              title="总任务数"
              value={stats.total}
              prefix={<UnorderedListOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card loading={loading}>
            <Statistic
              title="待处理"
              value={stats.pending}
              valueStyle={{ color: '#faad14' }}
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card loading={loading}>
            <Statistic
              title="运行中"
              value={stats.running}
              valueStyle={{ color: '#1890ff' }}
              prefix={<SyncOutlined spin />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card loading={loading}>
            <Statistic
              title="已完成"
              value={stats.completed}
              valueStyle={{ color: '#52c41a' }}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card loading={loading}>
            <Statistic
              title="失败"
              value={stats.failed}
              valueStyle={{ color: '#ff4d4f' }}
              prefix={<CloseCircleOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card loading={loading}>
            <Statistic
              title="在线客户端"
              value={onlineClients}
              valueStyle={{ color: '#52c41a' }}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card title="任务成功率" loading={loading}>
            <Progress
              type="dashboard"
              percent={parseFloat(successRate)}
              format={(percent) => `${percent}%`}
              strokeColor={{
                '0%': '#52c41a',
                '100%': '#73d13d',
              }}
            />
            <div style={{ textAlign: 'center', marginTop: 16 }}>
              {stats.completed} / {stats.total} 成功
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="任务失败率" loading={loading}>
            <Progress
              type="dashboard"
              percent={parseFloat(failureRate)}
              format={(percent) => `${percent}%`}
              strokeColor={{
                '0%': '#ff4d4f',
                '100%': '#ff7875',
              }}
            />
            <div style={{ textAlign: 'center', marginTop: 16 }}>
              {stats.failed} / {stats.total} 失败
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

function UnorderedListOutlined() {
  return <span>📋</span>;
}


