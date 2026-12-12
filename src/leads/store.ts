import type { LeadIntent } from "./types.ts";

export type StoredLead = {
  from: string;
  name?: string;
  texts: string[];
  intent: LeadIntent;
  score: number;
  budgetClp?: number;
  summary: string;
  reply: string;
  updatedAt: string;
};

export function createLeadStore() {
  const byPhone = new Map<string, StoredLead>();

  return {
    get(from: string): StoredLead | undefined {
      return byPhone.get(from);
    },
    upsert(lead: StoredLead): void {
      byPhone.set(lead.from, lead);
    },
    list(): StoredLead[] {
      return [...byPhone.values()];
    },
  };
}

export type LeadStore = ReturnType<typeof createLeadStore>;
