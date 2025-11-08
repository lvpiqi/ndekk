'use client';

import { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Tag,
  Space,
  message,
  Popconfirm,
  Drawer,
  Descriptions,
  Timeline,
} from 'antd';
import { PlusOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { supabase, Task, TaskLog } from '@/lib/supabase';

const { TextArea } = Input;

export default function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isDetailVisible, setIsDetailVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [taskLogs, setTaskLogs] = useState<TaskLog[]>([]);
  const [form] = Form.useForm();

  const fetchTasks = async () => {
    try {
      const response = await fetch('/api/tasks?limit=100');
      const { data } = await response.json();
      setTasks(data || []);
    } catch (error: any) {
      message.error('获取任务列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();

    // 订阅实时更新
    const subscription = supabase
      .channel('tasks_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => {
        fetchTasks();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleCreate = async (values: any) => {
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      if (response.ok) {
        message.success('任务创建成功');
        setIsModalVisible(false);
        form.resetFields();
        fetchTasks();
      } else {
        message.error('任务创建失败');
      }
    } catch (error: any) {
      message.error('任务创建失败');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        message.success('任务删除成功');
        fetchTasks();
      } else {
        message.error('任务删除失败');
      }
    } catch (error: any) {
      message.error('任务删除失败');
    }
  };

  const handleViewDetail = async (task: Task) => {
    setSelectedTask(task);
    setIsDetailVisible(true);

    // 获取任务日志
    try {
      const response = await fetch(`/api/tasks/${task.id}/logs`);
      const { data } = await response.json();
      setTaskLogs(data || []);
    } catch (error) {
      message.error('获取任务日志失败');
    }
  };

  const getStatusTag = (status: string) => {
    const statusConfig: any = {
      pending: { color: 'default', text: '待处理' },
      running: { color: 'processing', text: '运行中' },
      completed: { color: 'success', text: '已完成' },
      failed: { color: 'error', text: '失败' },
    };
    const config = statusConfig[status] || statusConfig.pending;
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const columns = [
    {
      title: '任务名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      width: 80,
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: any, record: Task) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          <Popconfirm
            title="确定删除此任务吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h1>任务管理</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setIsModalVisible(true)}
        >
          创建任务
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={tasks}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title="创建任务"
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          form.resetFields();
        }}
        onOk={() => form.submit()}
        width={800}
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item
            name="name"
            label="任务名称"
            rules={[{ required: true, message: '请输入任务名称' }]}
          >
            <Input placeholder="输入任务名称" />
          </Form.Item>

          <Form.Item name="description" label="任务描述">
            <TextArea rows={3} placeholder="输入任务描述（可选）" />
          </Form.Item>

          <Form.Item
            name="script"
            label="执行脚本"
            rules={[{ required: true, message: '请输入执行脚本' }]}
          >
            <TextArea
              rows={10}
              placeholder="输入 Playwright 脚本代码"
              style={{ fontFamily: 'monospace' }}
            />
          </Form.Item>

          <Form.Item name="priority" label="优先级" initialValue={0}>
            <InputNumber
              min={0}
              max={100}
              style={{ width: '100%' }}
              placeholder="数字越大优先级越高"
            />
          </Form.Item>
        </Form>
      </Modal>

      <Drawer
        title="任务详情"
        width={720}
        open={isDetailVisible}
        onClose={() => setIsDetailVisible(false)}
      >
        {selectedTask && (
          <>
            <Descriptions column={1} bordered>
              <Descriptions.Item label="任务ID">{selectedTask.id}</Descriptions.Item>
              <Descriptions.Item label="任务名称">{selectedTask.name}</Descriptions.Item>
              <Descriptions.Item label="描述">{selectedTask.description}</Descriptions.Item>
              <Descriptions.Item label="状态">
                {getStatusTag(selectedTask.status)}
              </Descriptions.Item>
              <Descriptions.Item label="优先级">{selectedTask.priority}</Descriptions.Item>
              <Descriptions.Item label="客户端ID">
                {selectedTask.client_id || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">
                {dayjs(selectedTask.created_at).format('YYYY-MM-DD HH:mm:ss')}
              </Descriptions.Item>
              <Descriptions.Item label="开始时间">
                {selectedTask.started_at
                  ? dayjs(selectedTask.started_at).format('YYYY-MM-DD HH:mm:ss')
                  : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="完成时间">
                {selectedTask.completed_at
                  ? dayjs(selectedTask.completed_at).format('YYYY-MM-DD HH:mm:ss')
                  : '-'}
              </Descriptions.Item>
            </Descriptions>

            <h3 style={{ marginTop: 24, marginBottom: 16 }}>执行脚本</h3>
            <pre style={{
              background: '#f5f5f5',
              padding: 16,
              borderRadius: 4,
              overflow: 'auto',
              maxHeight: 300,
            }}>
              <code>{selectedTask.script}</code>
            </pre>

            {selectedTask.result && (
              <>
                <h3 style={{ marginTop: 24, marginBottom: 16 }}>执行结果</h3>
                <pre style={{
                  background: '#f6ffed',
                  padding: 16,
                  borderRadius: 4,
                  overflow: 'auto',
                  maxHeight: 200,
                }}>
                  <code>{JSON.stringify(selectedTask.result, null, 2)}</code>
                </pre>
              </>
            )}

            {selectedTask.error && (
              <>
                <h3 style={{ marginTop: 24, marginBottom: 16 }}>错误信息</h3>
                <pre style={{
                  background: '#fff2f0',
                  padding: 16,
                  borderRadius: 4,
                  overflow: 'auto',
                  color: '#ff4d4f',
                }}>
                  <code>{selectedTask.error}</code>
                </pre>
              </>
            )}

            {taskLogs.length > 0 && (
              <>
                <h3 style={{ marginTop: 24, marginBottom: 16 }}>执行日志</h3>
                <Timeline
                  items={taskLogs.map((log) => ({
                    color: log.level === 'error' ? 'red' : log.level === 'warning' ? 'orange' : 'blue',
                    children: (
                      <div>
                        <div>{log.message}</div>
                        <div style={{ fontSize: 12, color: '#999' }}>
                          {dayjs(log.created_at).format('HH:mm:ss')}
                        </div>
                      </div>
                    ),
                  }))}
                />
              </>
            )}
          </>
        )}
      </Drawer>
    </div>
  );
}


