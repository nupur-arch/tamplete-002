import type {SentimentSummary} from "@/services/news";
import type {Article} from "@/lib/types";

export function SentimentPanel({
  summary,
  article,
}:{
  summary:SentimentSummary|null;
  article:Article;
}){
  const totals=summary?.totals;
  const hasTotals=totals&&(totals.events??0)>0;
  const score=article.trending;
  if(!hasTotals&&score===undefined)return null;

  return (
    <aside className="sentiment-panel" aria-label="Clima da leitura">
      <span className="eyebrow">CLIMA DA LEITURA</span>
      {score!==undefined&&(
        <p className="sentiment-score">
          <strong>{score}%</strong> índice editorial
        </p>
      )}
      {hasTotals&&totals&&(
        <ul className="sentiment-stats">
          <li><span>{totals.positive??0}</span> positivas</li>
          <li><span>{totals.neutral??0}</span> neutras</li>
          <li><span>{totals.negative??0}</span> críticas</li>
        </ul>
      )}
    </aside>
  );
}
