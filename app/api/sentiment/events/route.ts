import {NextResponse} from "next/server";
import {apiBaseUrl,isMockMode,TARGET_WEBSITE} from "@/lib/api/config";

export const dynamic="force-dynamic";

const isRecord=(value:unknown):value is Record<string,unknown>=>
  typeof value==="object"&&value!==null&&!Array.isArray(value);

async function readJson(response:Response):Promise<unknown>{
  try{
    const text=await response.text();
    if(!text.trim())return null;
    return JSON.parse(text) as unknown;
  }catch{
    return null;
  }
}

/** Postman: GET /api/sentiment/events?website=&limit=&page= (+ optional status) */
export async function GET(request:Request){
  if(isMockMode()){
    return NextResponse.json({
      events:[],
      total:0,
      page:1,
      limit:20,
      totalPages:0,
    });
  }

  const incoming=new URL(request.url);
  const website=incoming.searchParams.get("website")?.trim()||TARGET_WEBSITE;
  const limit=incoming.searchParams.get("limit")?.trim()||"20";
  const page=incoming.searchParams.get("page")?.trim()||"1";
  const status=incoming.searchParams.get("status")?.trim();

  const url=new URL("api/sentiment/events",`${apiBaseUrl()}/`);
  url.searchParams.set("website",website);
  url.searchParams.set("limit",limit);
  url.searchParams.set("page",page);
  if(status)url.searchParams.set("status",status);

  try{
    const response=await fetch(url,{
      headers:{Accept:"application/json"},
      cache:"no-store",
      signal:AbortSignal.timeout(15000),
    });
    const body=await readJson(response);
    return NextResponse.json(body??{events:[]},{status:response.status});
  }catch{
    return NextResponse.json({events:[],total:0},{status:502});
  }
}

/**
 * Create a reader sentiment event.
 * Contract: CMS POST /api/sentiment/events
 * (like | reaction | rating | comment). Expect 201 { message, count, events }.
 */
export async function POST(request:Request){
  if(isMockMode()){
    return NextResponse.json(
      {message:"Sentiment em modo demonstração."},
      {status:410},
    );
  }

  const payload:unknown=await request.json().catch(()=>null);
  if(!isRecord(payload)){
    return NextResponse.json({message:"Invalid sentiment payload"},{status:400});
  }

  const sourceType=typeof payload.sourceType==="string"?payload.sourceType:"";
  const sourceId=typeof payload.sourceId==="string"?payload.sourceId.trim():"";
  const text=typeof payload.text==="string"?payload.text.trim():undefined;
  const metadata=isRecord(payload.metadata)?payload.metadata:{};
  const slug=typeof metadata.slug==="string"?metadata.slug.trim():"";

  if(!sourceType||!sourceId||!slug||!sourceId.startsWith(`${slug}:${sourceType}:`)){
    return NextResponse.json({message:"Invalid sentiment payload"},{status:400});
  }
  if(sourceType==="comment"&&(!text||text.length>1000)){
    return NextResponse.json(
      {message:"O comentário deve ter entre 1 e 1.000 caracteres."},
      {status:400},
    );
  }

  const body:Record<string,unknown>={
    website:TARGET_WEBSITE,
    sourceType,
    sourceId,
    language:"pt-BR",
    metadata,
  };
  if(text)body.text=text;

  try{
    const response=await fetch(new URL("api/sentiment/events",`${apiBaseUrl()}/`),{
      method:"POST",
      headers:{
        Accept:"application/json",
        "Content-Type":"application/json",
      },
      body:JSON.stringify(body),
      cache:"no-store",
      signal:AbortSignal.timeout(15000),
    });
    const data=await readJson(response);
    return NextResponse.json(data??{message:"Failed to save sentiment"},{
      status:response.status,
    });
  }catch{
    return NextResponse.json(
      {message:"Não foi possível registrar esta reação."},
      {status:502},
    );
  }
}
