'use client';

import { useState, useEffect } from 'react';
import { Table, Tag, message } from 'antd';
import dayjs from 'dayjs';
import { supabase, Client } from '@/lib/supabase';

export default function ClientList() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchClients = async () => {
    try {
      const response = await fetch('/api/clients');
      const { data } = await response.json();
      setClients(data || []);
    } catch (error: any) {
      message.error('获取客户端列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();

    // 定时刷新
    const interval = setInterval(fetchClients, 5000);

    // 订阅实时更新
    const subscription = supabase
      .channel('clients_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'clients' }, () => {
        fetchClients();
      })
      .subscribe();

    return () => {
      clearInterval(interval);
      subscription.unsubscribe();
    };
  }, []);

  const getStatusTag = (status: string) => {
    const statusConfig: any = {
      online: { color: 'success', text: '在线' },
      offline: { color: 'default', text: '离线' },
      busy: { color: 'processing', text: '忙碌' },
    };
    const config = statusConfig[status] || statusConfig.offline;
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const columns = [
    {
      title: '客户端ID',
      dataIndex: 'id',
      key: 'id',
      ellipsis: true,
    },
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '最后心跳',
      dataIndex: 'last_heartbeat',
      key: 'last_heartbeat',
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
    },
  ];

  return (
    <div>
      <h1 style={{ marginBottom: 16 }}>客户端管理</h1>
      <Table
        columns={columns}
        dataSource={clients}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10 }}
      />
    </div>
  );
}


