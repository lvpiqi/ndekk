import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

// POST /api/clients/:id/heartbeat - 客户端心跳
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { status = 'online' } = body;

    const { data, error } = await supabaseAdmin
      .from('clients')
      .update({
        status,
        last_heartbeat: new Date().toISOString(),
      })
      .eq('id', params.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // 检查是否有待处理的任务
    if (status === 'online') {
      const { data: pendingTask } = await supabaseAdmin
        .from('tasks')
        .select('*')
        .eq('status', 'pending')
        .order('priority', { ascending: false })
        .order('created_at', { ascending: true })
        .limit(1)
        .single();

      if (pendingTask) {
        // 分配任务给客户端
        await supabaseAdmin
          .from('tasks')
          .update({
            status: 'running',
            client_id: params.id,
            started_at: new Date().toISOString(),
          })
          .eq('id', pendingTask.id);

        return NextResponse.json({
          data,
          task: pendingTask,
        });
      }
    }

    return NextResponse.json({ data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}


