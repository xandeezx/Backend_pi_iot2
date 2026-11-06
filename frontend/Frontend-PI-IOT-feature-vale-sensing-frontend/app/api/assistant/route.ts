import { NextRequest, NextResponse } from "next/server";
import { backendFetch } from "@/lib/backend";
import { sameOrigin } from '@/lib/same-origin';
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({kind:'unavailable',text:'Origem inválida.'},{status:403});
  try {
    const payload = await request.json();
    if (typeof payload?.text !== 'string' || !payload.text.trim() || payload.text.length > 1500) return NextResponse.json({kind:'unavailable',text:'Mensagem inválida.'},{status:400});
    const r = await backendFetch('assistant', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:payload.text})});
    return NextResponse.json(await r.json(), {status:r.status,headers:{'Cache-Control':'no-store'}});
  } catch { return NextResponse.json({kind:'unavailable',text:'Assistente indisponível.'},{status:503}); }
}
