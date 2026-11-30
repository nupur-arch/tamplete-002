import {NextResponse} from "next/server";
import {CmsHttpError,cmsFetch} from "@/lib/api/client";
import {TARGET_WEBSITE,isMockMode} from "@/lib/api/config";

export async function POST(request:Request){
  if(isMockMode()){
    return NextResponse.json(
      {message:"Newsletter em modo demonstração. Defina NEXT_PUBLIC_USE_MOCK=false para inscrição real."},
      {status:410},
    );
  }

  let email="";
  try{
    const body=(await request.json()) as {email?:string};
    email=body.email?.trim().toLowerCase()??"";
  }catch{
    return NextResponse.json({message:"Corpo inválido."},{status:400});
  }

  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
    return NextResponse.json({message:"E-mail inválido."},{status:400});
  }

  try{
    const result=await cmsFetch<{message?:string}>("api/subscriptions/subscribe",{
      method:"POST",
      body:{website:TARGET_WEBSITE,email},
      revalidate:0,
    });
    return NextResponse.json(
      {message:result.message??"Inscrição registrada."},
      {status:201},
    );
  }catch(error){
    if(error instanceof CmsHttpError&&error.status===400){
      return NextResponse.json(
        {message:"Este e-mail já está inscrito ou é inválido."},
        {status:400},
      );
    }
    return NextResponse.json(
      {message:"Não foi possível concluir a inscrição agora."},
      {status:502},
    );
  }
}
