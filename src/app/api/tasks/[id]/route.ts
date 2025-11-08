import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

// GET /api/tasks/:id - 获取任务详情
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { data, error } = await supabaseAdmin
      .from('tasks')
      .select('*')
      .eq('id', params.id)
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }

    return NextResponse.json({ data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PATCH /api/tasks/:id - 更新任务
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const updates: any = {};

    // 只更新提供的字段
    if (body.status !== undefined) {
      updates.status = body.status;
      
      if (body.status === 'running' && !body.started_at) {
        updates.started_at = new Date().toISOString();
      }
      
      if ((body.status === 'completed' || body.status === 'failed') && !body.completed_at) {
        updates.completed_at = new Date().toISOString();
      }
    }

    if (body.client_id !== undefined) updates.client_id = body.client_id;
    if (body.result !== undefined) updates.result = body.result;
    if (body.error !== undefined) updates.error = body.error;
    if (body.started_at !== undefined) updates.started_at = body.started_at;
    if (body.completed_at !== undefined) updates.completed_at = body.completed_at;

    const { data, error } = await supabaseAdmin
      .from('tasks')
      .update(updates)
      .eq('id', params.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE /api/tasks/:id - 删除任务
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { error } = await supabaseAdmin
      .from('tasks')
      .delete()
      .eq('id', params.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: 'Task deleted successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}


