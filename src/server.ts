import { buildApp } from "./app.ts";
import { loadConfig } from "./config.ts";

const config = loadConfig();
const app = await buildApp({ webhookSecret: config.webhookSecret });

await app.listen({ port: config.port, host: "0.0.0.0" });
console.log(`area3-bot listening on :${config.port} (ai=${config.aiProvider})`);
