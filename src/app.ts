import Fastify from "fastify";
import { qualifyLead } from "./leads/qualify.ts";
import { parseEvolutionPayload } from "./webhooks/evolution.ts";

export type AppOptions = {
  webhookSecret: string;
};

export async function buildApp(options: AppOptions) {
  const app = Fastify({ logger: false });

  app.get("/health", async () => ({ ok: true, service: "area3-bot" }));

  app.post("/webhooks/evolution", async (request, reply) => {
    const provided = request.headers["x-webhook-secret"];
    if (provided !== options.webhookSecret) {
      return reply.code(401).send({ ok: false, error: "unauthorized" });
    }

    const incoming = parseEvolutionPayload(request.body);
    if (!incoming) {
      return reply.code(202).send({ ok: true, ignored: true });
    }

    const lead = await qualifyLead({
      from: incoming.from,
      name: incoming.name,
      text: incoming.text,
    });

    return {
      ok: true,
      lead,
      reply: lead.reply,
    };
  });

  return app;
}
