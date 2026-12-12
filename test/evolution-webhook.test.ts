import { describe, expect, it } from "vitest";
import { parseEvolutionPayload } from "../src/webhooks/evolution.ts";
import { buildApp } from "../src/app.ts";

const sampleUpsert = {
  event: "messages.upsert",
  instance: "area3",
  data: {
    key: {
      remoteJid: "56911111111@s.whatsapp.net",
      fromMe: false,
      id: "ABC123",
    },
    pushName: "Camila",
    message: {
      conversation: "Hola, necesito un sitio web corporativo",
    },
  },
};

describe("parseEvolutionPayload", () => {
  it("extrae texto, teléfono y nombre de un messages.upsert", () => {
    const parsed = parseEvolutionPayload(sampleUpsert);

    expect(parsed).toEqual({
      from: "56911111111",
      name: "Camila",
      text: "Hola, necesito un sitio web corporativo",
      messageId: "ABC123",
    });
  });

  it("ignora mensajes propios y eventos que no son upsert", () => {
    expect(
      parseEvolutionPayload({
        ...sampleUpsert,
        data: { ...sampleUpsert.data, key: { ...sampleUpsert.data.key, fromMe: true } },
      }),
    ).toBeNull();

    expect(parseEvolutionPayload({ event: "connection.update", data: {} })).toBeNull();
  });
});

describe("POST /webhooks/evolution", () => {
  it("rechaza si falta el secreto", async () => {
    const app = await buildApp({ webhookSecret: "test-secret" });

    const res = await app.inject({
      method: "POST",
      url: "/webhooks/evolution",
      payload: sampleUpsert,
    });

    expect(res.statusCode).toBe(401);
    await app.close();
  });

  it("califica el lead y devuelve la respuesta pensada para WhatsApp", async () => {
    const app = await buildApp({ webhookSecret: "test-secret" });

    const res = await app.inject({
      method: "POST",
      url: "/webhooks/evolution",
      headers: { "x-webhook-secret": "test-secret" },
      payload: sampleUpsert,
    });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.ok).toBe(true);
    expect(body.lead.intent).toBe("web");
    expect(body.reply).toMatch(/Camila/i);
    await app.close();
  });

  it("GET /health responde ok", async () => {
    const app = await buildApp({ webhookSecret: "test-secret" });
    const res = await app.inject({ method: "GET", url: "/health" });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true, service: "area3-bot" });
    await app.close();
  });

  it("envía la respuesta por el MessageSender y la lista en GET /leads", async () => {
    const sent: Array<{ to: string; text: string }> = [];
    const app = await buildApp({
      webhookSecret: "test-secret",
      sender: {
        async sendText(to, text) {
          sent.push({ to, text });
        },
      },
    });

    await app.inject({
      method: "POST",
      url: "/webhooks/evolution",
      headers: { "x-webhook-secret": "test-secret" },
      payload: sampleUpsert,
    });

    expect(sent).toHaveLength(1);
    expect(sent[0]?.to).toBe("56911111111");
    expect(sent[0]?.text).toMatch(/Camila/i);

    const list = await app.inject({ method: "GET", url: "/leads" });
    expect(list.statusCode).toBe(200);
    const body = list.json() as { leads: Array<{ from: string; intent: string }> };
    expect(body.leads).toHaveLength(1);
    expect(body.leads[0]?.from).toBe("56911111111");
    expect(body.leads[0]?.intent).toBe("web");
    await app.close();
  });
});
