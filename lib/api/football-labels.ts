export function fixtureStatusLabel(short?: string) {
  const map: Record<string, string> = {
    NS: "Não iniciado",
    TBD: "A confirmar",
    PST: "Adiado",
    CANC: "Cancelado",
    ABD: "Abandonado",
    "1H": "1º tempo",
    HT: "Intervalo",
    "2H": "2º tempo",
    ET: "Prorrogação",
    BT: "Intervalo PE",
    P: "Pênaltis",
    PEN: "Pênaltis",
    SUSP: "Suspenso",
    INT: "Interrompido",
    FT: "Encerrado",
    AET: "Após prorrogação",
    AWD: "W.O.",
    WO: "W.O.",
    LIVE: "Ao vivo",
  };
  return map[(short || "").toUpperCase()] || short || "—";
}

export function positionLabel(pos?: string) {
  const map: Record<string, string> = {
    Goalkeeper: "Goleiro",
    Defender: "Defensor",
    Midfielder: "Meio-campista",
    Attacker: "Atacante",
    G: "Goleiro",
    D: "Defensor",
    M: "Meio-campista",
    F: "Atacante",
  };
  return map[pos || ""] || pos || "N/A";
}

export function eventIcon(type: string, detail: string) {
  if (type === "Goal") return detail === "Own Goal" ? "⚽ OG" : "⚽";
  if (type === "Card") return detail === "Yellow Card" ? "Amarelo" : "Vermelho";
  if (type === "subst") return "Subst.";
  if (type === "Var") return "VAR";
  return type || "•";
}

export function translateStatType(type: string) {
  return type
    .replace("Ball Possession", "Posse de bola")
    .replace("Total Shots", "Finalizações")
    .replace("Shots on Goal", "Chutes a gol")
    .replace("Shots off Goal", "Chutes para fora")
    .replace("Blocked Shots", "Chutes bloqueados")
    .replace("Corner Kicks", "Escanteios")
    .replace("Offsides", "Impedimentos")
    .replace("Fouls", "Faltas")
    .replace("Yellow Cards", "Cartões amarelos")
    .replace("Red Cards", "Cartões vermelhos")
    .replace("Total passes", "Passes totais")
    .replace("Passes accurate", "Passes certos")
    .replace("Passes %", "Precisão de passes")
    .replace("Goalkeeper Saves", "Defesas do goleiro")
    .replace("expected_goals", "Gols esperados");
}

export function formatMatchDate(iso: string) {
  const time = Date.parse(iso);
  if (!Number.isFinite(time)) return "Horário a confirmar";
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(time));
}

export const LIVE_STATUSES = new Set([
  "1H",
  "2H",
  "HT",
  "ET",
  "BT",
  "P",
  "LIVE",
]);
