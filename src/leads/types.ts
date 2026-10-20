export type LeadIntent = "web" | "ecommerce" | "ia" | "ops" | "unknown";

export type IncomingLead = {
  from: string;
  text: string;
  name?: string;
};

export type LeadQualification = {
  intent: LeadIntent;
  score: number;
  reply: string;
  summary: string;
};
