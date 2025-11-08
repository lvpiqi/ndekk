import { createClient } from '@supabase/supabase-js';

// 客户端 Supabase 实例
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// 服务端 Supabase 实例（需要 service role key）
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// 数据库类型定义
export interface Task {
  id: string;
  name: string;
  description: string;
  script: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  priority: number;
  client_id: string | null;
  result: any | null;
  error: string | null;
  created_at: string;
  updated_at: string;
  started_at: string | null;
  completed_at: string | null;
}

export interface Client {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'busy';
  last_heartbeat: string;
  created_at: string;
  updated_at: string;
}

export interface TaskLog {
  id: string;
  task_id: string;
  message: string;
  level: 'info' | 'error' | 'warning';
  created_at: string;
}


