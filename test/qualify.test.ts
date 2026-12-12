import { describe, expect, it } from "vitest";
import { extractBudgetClp, qualifyLead } from "../src/leads/qualify.ts";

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

  it("usa el historial para clasificar si el primer mensaje era corto", async () => {
    const result = await qualifyLead({
      from: "56955555555",
      name: "Diego",
      text: "WooCommerce con WebPay",
      history: ["hola"],
    });

    expect(result.intent).toBe("ecommerce");
  });

  it("extrae presupuesto en CLP desde el texto", () => {
    expect(extractBudgetClp("tenemos 800 mil")).toBe(800_000);
    expect(extractBudgetClp("presupuesto 1500000")).toBe(1_500_000);
    expect(extractBudgetClp("sin números")).toBeUndefined();
  });

  it("sube el score y confirma si ya hay intent y presupuesto", async () => {
    const result = await qualifyLead({
      from: "56911111111",
      name: "Camila",
      text: "800 mil, para marzo",
      history: ["Hola, necesito un sitio web corporativo"],
    });

    expect(result.intent).toBe("web");
    expect(result.budgetClp).toBe(800_000);
    expect(result.score).toBeGreaterThanOrEqual(85);
    expect(result.reply).toMatch(/800.?000|800 mil/i);
  });
});
