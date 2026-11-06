import { NextRequest, NextResponse } from "next/server";
import { backendFetch } from "@/lib/backend";
export const runtime = "nodejs";
export async function GET(req: NextRequest) {
  const q = new URLSearchParams();
  for (const key of ['local','variavel','data']) { const v=req.nextUrl.searchParams.get(key); if(v) q.set(key,v); }
  try { const r=await backendFetch(`clima/previsao?${q}`); return NextResponse.json(await r.json(),{status:r.status,headers:{'Cache-Control':'no-store'}}); }
  catch { return NextResponse.json({status:'indisponivel',data:null,message:'Previsão meteorológica indisponível.'},{status:503}); }
}
