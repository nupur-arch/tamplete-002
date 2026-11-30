"use client";
import {FormEvent,useState} from "react";

export function Newsletter(){
  const [status,setStatus]=useState<"idle"|"loading"|"success"|"error">("idle");
  const [message,setMessage]=useState("");

  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    const data=new FormData(e.currentTarget);
    const email=String(data.get("email")||"").trim().toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
      setStatus("error");
      setMessage("Digite um e-mail válido.");
      return;
    }
    setStatus("loading");
    setMessage("");
    try{
      const res=await fetch("/api/newsletter",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({email}),
      });
      const body=(await res.json()) as {message?:string};
      if(!res.ok){
        setStatus("error");
        setMessage(body.message??"Não foi possível concluir a inscrição.");
        return;
      }
      setStatus("success");
      setMessage(body.message??"Inscrição registrada. Obrigado!");
      e.currentTarget.reset();
    }catch{
      setStatus("error");
      setMessage("Falha de rede. Tente de novo em instantes.");
    }
  }

  return (
    <section className="newsletter">
      <div>
        <span className="eyebrow">NEWSLETTER</span>
        <h2>Seu esporte,<br/>sem ruído.</h2>
        <p>Receba uma seleção de guias e destaques. Sem spam — cancele quando quiser.</p>
        <form onSubmit={submit}>
          <label className="sr-only" htmlFor="email">Seu e-mail</label>
          <input id="email" name="email" type="email" required placeholder="voce@exemplo.com" maxLength={254} disabled={status==="loading"}/>
          <button type="submit" disabled={status==="loading"}>
            {status==="loading"?"Enviando…":status==="success"?"Inscrito":"Assinar"}
          </button>
        </form>
        {message?(
          <p className={`newsletter-status ${status}`} role={status==="error"?"alert":"status"} aria-live="polite">
            {message}
          </p>
        ):null}
      </div>
      <div className="envelope" aria-hidden="true"><span>TERRA<br/>LIVRE</span></div>
    </section>
  );
}
