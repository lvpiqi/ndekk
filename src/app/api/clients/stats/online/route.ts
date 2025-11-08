import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

// GET /api/clients/stats/online - 获取在线客户端数量
export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('clients')
      .select('status')
      .eq('status', 'online');

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data: { count: data.length } });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}


