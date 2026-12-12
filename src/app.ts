import Fastify from "fastify";
import { qualifyLead } from "./leads/qualify.ts";
import { createLeadStore, type LeadStore } from "./leads/store.ts";
import { noopSender, type MessageSender } from "./messaging/sender.ts";
import { parseEvolutionPayload } from "./webhooks/evolution.ts";

export type AppOptions = {
  webhookSecret: string;
  sender?: MessageSender;
  leads?: LeadStore;
};

export async function buildApp(options: AppOptions) {
  const app = Fastify({ logger: false });
  const sender = options.sender ?? noopSender;
  const leads = options.leads ?? createLeadStore();

  app.get("/health", async () => ({ ok: true, service: "area3-bot" }));

  app.get("/leads", async () => ({ ok: true, leads: leads.list() }));

  app.post("/webhooks/evolution", async (request, reply) => {
    const provided = request.headers["x-webhook-secret"];
    if (provided !== options.webhookSecret) {
      return reply.code(401).send({ ok: false, error: "unauthorized" });
    }

    const incoming = parseEvolutionPayload(request.body);
    if (!incoming) {
      return reply.code(202).send({ ok: true, ignored: true });
    }

    const previous = leads.get(incoming.from);
    const lead = await qualifyLead({
      from: incoming.from,
      name: incoming.name ?? previous?.name,
      text: incoming.text,
      history: previous?.texts,
    });

    leads.upsert({
      from: incoming.from,
      name: incoming.name ?? previous?.name,
      texts: [...(previous?.texts ?? []), incoming.text],
      intent: lead.intent,
      score: lead.score,
      budgetClp: lead.budgetClp,
      summary: lead.summary,
      reply: lead.reply,
      updatedAt: new Date().toISOString(),
    });

    await sender.sendText(incoming.from, lead.reply);

    return {
      ok: true,
      lead,
      reply: lead.reply,
    };
  });

  return app;
}
