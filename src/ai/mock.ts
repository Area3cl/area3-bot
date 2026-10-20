import type { AiProvider } from "./provider.ts";

export const mockAi: AiProvider = {
  name: "mock",
  async complete(prompt: string): Promise<string> {
    return `[mock] ${prompt.slice(0, 200)}`;
  },
};
