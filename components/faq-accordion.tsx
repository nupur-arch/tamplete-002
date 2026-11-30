"use client";
import {useState} from "react";
import {ChevronDown} from "lucide-react";
import type {FaqItem} from "@/lib/types";
import {uniqueFaq} from "@/lib/faq";

export function FaqAccordion({items}:{items:FaqItem[]}){
  const list=uniqueFaq(items);
  const [open,setOpen]=useState<number|null>(0);
  if(!list.length)return null;

  return (
    <section className="faq-accordion" aria-label="Perguntas frequentes">
      <span className="eyebrow">FAQ</span>
      <h2 className="faq-title">Perguntas frequentes</h2>
      <div className="faq-list">
        {list.map((item,i)=>{
          const isOpen=open===i;
          const panelId=`faq-panel-${item.id||i}`;
          return (
            <div className={isOpen?"faq-item open":"faq-item"} key={item.id||i}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={()=>setOpen(isOpen?null:i)}
              >
                <span>{item.question}</span>
                <ChevronDown size={18} aria-hidden="true"/>
              </button>
              <div
                id={panelId}
                className="faq-answer"
                role="region"
                style={{gridTemplateRows:isOpen?"1fr":"0fr"}}
              >
                <div>
                  <p>{item.answer}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
