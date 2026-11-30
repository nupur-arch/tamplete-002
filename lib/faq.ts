import type {FaqItem} from "@/lib/types";

function norm(s:string){
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"")
    .toLowerCase()
    .replace(/\s+/g," ")
    .trim();
}

/** Deduplicate FAQ entries by normalized question. */
export function uniqueFaq(items:FaqItem[]=[]){
  const seen=new Set<string>();
  const out:FaqItem[]=[];
  for(const item of items){
    const q=item.question?.trim();
    const a=item.answer?.trim();
    if(!q||!a)continue;
    const key=norm(q);
    if(seen.has(key))continue;
    seen.add(key);
    out.push({id:item.id||String(out.length),question:q,answer:a});
  }
  return out;
}

/**
 * Remove FAQ Q&A pairs from markdown body so they only appear in the accordion.
 * Matches CMS pattern: `## Question\nAnswer`
 */
export function stripFaqFromBody(body:string,faq:FaqItem[]){
  if(!body||!faq.length)return body;
  let next=body;

  for(const item of faq){
    const q=item.question.trim();
    const a=item.answer.trim();
    if(!q)continue;
    const qEsc=q.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
    const aEsc=a?a.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"):"[^\\n]+";
    next=next.replace(
      new RegExp(`\\n{0,2}#{1,6}\\s*${qEsc}\\s*\\n+${aEsc}\\s*`,"gi"),
      "\n\n",
    );
    // Fallback: heading-only removal
    next=next.replace(new RegExp(`\\n{0,2}#{1,6}\\s*${qEsc}\\s*`,"gi"),"\n\n");
  }

  next=next.replace(/\n{1,2}#{1,3}\s*(faq|perguntas frequentes)\s*(?:\n|$)/gi,"\n");
  return next.replace(/\n{3,}/g,"\n\n").trim();
}
