import { describe, expect, it } from "vitest";
import { qualifyLead } from "../src/leads/qualify.ts";

describe("qualifyLead", () => {
  it("clasifica un pedido de sitio web y responde pidiendo presupuesto y plazo", async () => {
    const result = await qualifyLead({
      from: "56911111111",
      name: "Camila",
      text: "Hola, necesito un sitio web corporativo para mi clínica",
    });

    expect(result.intent).toBe("web");
    expect(result.score).toBeGreaterThanOrEqual(60);
    expect(result.reply).toMatch(/Camila/i);
    expect(result.reply).toMatch(/presupuesto|plazo/i);
    expect(result.summary).toMatch(/sitio web/i);
  });

  it("clasifica eCommerce cuando mencionan tienda o WooCommerce", async () => {
    const result = await qualifyLead({
      from: "56922222222",
      text: "Quiero una tienda WooCommerce con WebPay",
    });

    expect(result.intent).toBe("ecommerce");
    expect(result.score).toBeGreaterThanOrEqual(70);
  });

  it("clasifica agentes de IA cuando piden chatbot o WhatsApp automatizado", async () => {
    const result = await qualifyLead({
      from: "56933333333",
      text: "Necesito un agente de IA para atender WhatsApp y calificar leads",
    });

    expect(result.intent).toBe("ia");
  });

  it("deja intent unknown y baja el score si el mensaje no encaja", async () => {
    const result = await qualifyLead({
      from: "56944444444",
      text: "ok",
    });

    expect(result.intent).toBe("unknown");
    expect(result.score).toBeLessThan(40);
  });
});
