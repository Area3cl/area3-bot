export type AiProvider = {
  name: "mock" | "ollama";
  complete(prompt: string): Promise<string>;
};
