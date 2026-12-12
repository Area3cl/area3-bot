import { buildApp } from "./app.ts";
import { loadConfig } from "./config.ts";
import { createEvolutionSender, logSender } from "./messaging/sender.ts";

const config = loadConfig();

const sender =
  config.evolutionApiUrl && config.evolutionApiKey && config.evolutionInstance
    ? createEvolutionSender({
        apiUrl: config.evolutionApiUrl,
        apiKey: config.evolutionApiKey,
        instance: config.evolutionInstance,
      })
    : logSender;

const app = await buildApp({ webhookSecret: config.webhookSecret, sender });

await app.listen({ port: config.port, host: "0.0.0.0" });
console.log(`area3-bot listening on :${config.port} (ai=${config.aiProvider})`);
