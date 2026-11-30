import {cmsFetch} from "@/lib/api/client";
import {TARGET_WEBSITE,isMockMode} from "@/lib/api/config";

export const metadata={
  title:"Cancelar newsletter",
  robots:{index:false},
};

export default async function UnsubscribePage({
  searchParams,
}:{
  searchParams:Promise<{email?:string}>;
}){
  const {email}=await searchParams;
  let message="Informe o e-mail na URL para cancelar a inscrição.";
  if(email&&!isMockMode()){
    try{
      await cmsFetch<{message?:string}>("api/subscriptions/unsubscribe",{
        params:{email,website:TARGET_WEBSITE},
      });
      message="Inscrição cancelada.";
    }catch{
      message="Não encontramos esta inscrição ou o link expirou.";
    }
  }
  return (
    <main className="legal">
      <span className="eyebrow">NEWSLETTER</span>
      <h1>Cancelar inscrição</h1>
      <div className="prose"><p>{message}</p></div>
    </main>
  );
}
