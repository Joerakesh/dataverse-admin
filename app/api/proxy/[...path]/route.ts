import { NextRequest, NextResponse } from "next/server";
export const dynamic = "force-dynamic";
type Context={params:Promise<{path:string[]}>};
async function proxy(request:NextRequest,context:Context){
 const base=process.env.DATAVERSE_API_URL?.replace(/\\/$/,"");
 if(!base)return NextResponse.json({success:false,message:"DATAVERSE_API_URL is not configured."},{status:503});
 const {path}=await context.params; const url=base+"/api/"+path.map(encodeURIComponent).join("/") + request.nextUrl.search;
 const headers=new Headers({accept:"application/json"}); const cookie=request.headers.get("cookie"); const type=request.headers.get("content-type"); if(cookie)headers.set("cookie",cookie);if(type)headers.set("content-type",type);
 try{const upstream=await fetch(url,{method:request.method,headers,body:["GET","HEAD"].includes(request.method)?undefined:await request.arrayBuffer(),cache:"no-store",redirect:"manual"});const out=new Headers();const ct=upstream.headers.get("content-type");if(ct)out.set("content-type",ct);for(const c of upstream.headers.getSetCookie?.()??[])out.append("set-cookie",c);return new NextResponse(upstream.body,{status:upstream.status,headers:out});}
 catch(e){console.error("Dataverse API proxy:",e);return NextResponse.json({success:false,message:"Cannot reach Dataverse API. Check DATAVERSE_API_URL."},{status:502});}
}
export const GET=proxy;export const POST=proxy;export const PATCH=proxy;export const PUT=proxy;export const DELETE=proxy;