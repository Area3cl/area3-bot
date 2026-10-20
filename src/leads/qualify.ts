import type { IncomingLead, LeadIntent, LeadQualification } from "./types.ts";

const INTENT_PATTERNS: Array<{ intent: Exclude<LeadIntent, "unknown">; score: number; pattern: RegExp }> = [
  {
    intent: "ecommerce",
    score: 80,
    pattern: /\b(tienda|ecommerce|e-commerce|woocommerce|shopify|webpay|carrito)\b/i,
  },
  {
    intent: "ia",
    score: 75,
    pattern: /\b(agente de ia|chatbot|whatsapp|calificar leads|automatiz)/i,
  },
  {
    intent: "ops",
    score: 70,
    pattern: /\b(rpa|automatizar procesos|playwright|crm|workflow)\b/i,
  },
  {
    intent: "web",
    score: 70,
    pattern: /\b(sitio web|página web|landing|wordpress|corporativo)\b/i,
  },
];

const REPLIES: Record<Exclude<LeadIntent, "unknown">, string> = {
  web: "Perfecto: podemos armar un sitio web con foco en conversión. ¿Cuál es el presupuesto referencial y el plazo que tienes en mente?",
  ecommerce: "Una tienda con pagos locales (WebPay / Mercado Pago) es un encaje típico para nosotros. ¿Presupuesto referencial y plazo de lanzamiento?",
  ia: "Podemos conectar un agente de IA a WhatsApp, web o CRM. ¿Presupuesto mensual aproximado y qué canal deben atender primero?",
  ops: "Automatizamos flujos repetidos con APIs y RPA. ¿Qué proceso quieres acortar primero, y con qué plazo / presupuesto?",
};

const UNKNOWN_REPLY =
  "Hola, soy el asistente de Area3. Cuéntame si buscas sitio web, eCommerce, un agente de IA o automatizar un proceso interno.";

function greet(name: string | undefined, body: string): string {
  if (!name) {
    return body;
  }
  return `Hola ${name}. ${body}`;
}

export function classifyIntent(text: string): { intent: LeadIntent; score: number } {
  const normalized = text.trim();
  if (normalized.length < 8) {
    return { intent: "unknown", score: 10 };
  }

  for (const candidate of INTENT_PATTERNS) {
    if (candidate.pattern.test(normalized)) {
      return { intent: candidate.intent, score: candidate.score };
    }
  }

  return { intent: "unknown", score: 20 };
}

export async function qualifyLead(lead: IncomingLead): Promise<LeadQualification> {
  const { intent, score } = classifyIntent(lead.text);
  const summary =
    intent === "unknown"
      ? `Lead ${lead.from} aún sin categoría: "${lead.text.slice(0, 80)}"`
      : `Lead ${lead.from} interesado en ${intent === "web" ? "sitio web" : intent}: "${lead.text.slice(0, 80)}"`;

  const reply =
    intent === "unknown" ? greet(lead.name, UNKNOWN_REPLY) : greet(lead.name, REPLIES[intent]);

  return { intent, score, reply, summary };
}
