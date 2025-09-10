import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

type WeightPoint = { day: number; kg: number }
type VolumePoint = { week: string; tonnage: number }
type PR = { lift: string; value: string }

export async function GET() {
  try {
    const { data: w, error: wErr } = await supabase
      .from('weights')
      .select('created_at, kg')
      .gte('created_at', new Date(Date.now() - 30*24*60*60*1000).toISOString())
      .order('created_at', { ascending: true })

    const { data: v, error: vErr } = await supabase
      .rpc('weekly_tonnage_last_4w')
      .catch(() => ({ data: null, error: null })) as any

    const { data: prs, error: pErr } = await supabase
      .from('prs')
      .select('lift, value')
      .order('created_at', { ascending: false })
      .limit(3)

    const weight: WeightPoint[] = w && !wErr
      ? (w as any[]).map((row:any) => {
          const daysAgo = Math.floor((Date.now() - new Date(row.created_at).getTime())/86400000)
          return { day: -daysAgo, kg: row.kg }
        })
      : [
          { day: -29, kg: 80 }, { day: -15, kg: 79.5 }, { day: 0, kg: 79 }
        ]

    const volume: VolumePoint[] =
      (v && Array.isArray(v) && v.length > 0)
        ? v.map((r:any) => ({ week: r.week_code ?? 'W0', tonnage: Number(r.tonnage)||0 }))
        : [
            { week: 'W-3', tonnage: 42000 },
            { week: 'W-2', tonnage: 45100 },
            { week: 'W-1', tonnage: 46800 },
            { week: 'W0',  tonnage: 49250 },
          ]

    const prsOut: PR[] = (prs && !pErr && prs.length > 0)
      ? prs.map((r:any) => ({ lift: r.lift, value: r.value }))
      : [
          { lift: 'Squat', value: '150 kg' },
          { lift: 'Bench', value: '110 kg' },
          { lift: 'Deadlift', value: '190 kg' },
        ]

    return NextResponse.json({ weight, volume, prs: prsOut })
  } catch (e:any) {
    return NextResponse.json({ error: e?.message ?? 'unexpected' }, { status: 500 })
  }
}
