export type Config = {
  port: number;
  webhookSecret: string;
  aiProvider: "mock" | "ollama";
  ollamaHost: string;
  ollamaModel: string;
  evolutionApiUrl?: string;
  evolutionApiKey?: string;
  evolutionInstance?: string;
};

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const webhookSecret = env.WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    throw new Error("WEBHOOK_SECRET is required");
  }

  const aiProvider = env.AI_PROVIDER === "ollama" ? "ollama" : "mock";

  return {
    port: Number(env.PORT) || 3000,
    webhookSecret,
    aiProvider,
    ollamaHost: env.OLLAMA_HOST ?? "http://127.0.0.1:11434",
    ollamaModel: env.OLLAMA_MODEL ?? "llama3.2",
    evolutionApiUrl: env.EVOLUTION_API_URL?.trim() || undefined,
    evolutionApiKey: env.EVOLUTION_API_KEY?.trim() || undefined,
    evolutionInstance: env.EVOLUTION_INSTANCE?.trim() || undefined,
  };
}
