export type EvolutionMessage = {
  from: string;
  name?: string;
  text: string;
  messageId: string;
};

type EvolutionPayload = {
  event?: string;
  data?: {
    key?: {
      remoteJid?: string;
      fromMe?: boolean;
      id?: string;
    };
    pushName?: string;
    message?: {
      conversation?: string;
      extendedTextMessage?: { text?: string };
    };
  };
};

function phoneFromJid(jid: string): string {
  return jid.split("@")[0] ?? jid;
}

function extractText(message: EvolutionPayload["data"]): string | undefined {
  return message?.message?.conversation ?? message?.message?.extendedTextMessage?.text;
}

export function parseEvolutionPayload(payload: unknown): EvolutionMessage | null {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  const body = payload as EvolutionPayload;
  if (body.event !== "messages.upsert") {
    return null;
  }

  const key = body.data?.key;
  if (!key || key.fromMe || !key.remoteJid || !key.id) {
    return null;
  }

  const text = extractText(body.data)?.trim();
  if (!text) {
    return null;
  }

  return {
    from: phoneFromJid(key.remoteJid),
    name: body.data?.pushName,
    text,
    messageId: key.id,
  };
}
