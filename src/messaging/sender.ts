export type MessageSender = {
  sendText(to: string, text: string): Promise<void>;
};

export const noopSender: MessageSender = {
  async sendText() {
    /* tests and local runs without Evolution */
  },
};

export const logSender: MessageSender = {
  async sendText(to, text) {
    console.log(`[whatsapp] to=${to} text=${text}`);
  },
};

export function createEvolutionSender(options: {
  apiUrl: string;
  apiKey: string;
  instance: string;
}): MessageSender {
  return {
    async sendText(to, text) {
      const url = `${options.apiUrl.replace(/\/$/, "")}/message/sendText/${options.instance}`;
      const response = await fetch(url, {
        method: "POST",
        headers: {
          apikey: options.apiKey,
          "content-type": "application/json",
        },
        body: JSON.stringify({ number: to, text }),
      });

      if (!response.ok) {
        throw new Error(`Evolution sendText failed: ${response.status}`);
      }
    },
  };
}
