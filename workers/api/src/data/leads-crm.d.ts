/**
 * workers/api/src/data/leads-crm.d.ts — types for the GENERATED lead ocean
 * (leads-crm.js, compiled by scripts/build-crm-data.mjs). §11.7 law: generated
 * JS ships with generated declarations; Phase 3 regenerates this module as
 * .ts proper. The row shape mirrors what crmMerged() spreads into leads.
 */

export interface LeadSeedRow {
  id: string;
  stage: string;
  priority: string;
  [field: string]: unknown;
}

export interface CrmLeadOcean {
  generatedAt: string;
  summary: {
    total: number;
    byStage: Record<string, number>;
    byPriority: Record<string, number>;
  };
  leads: LeadSeedRow[];
}

export declare const CRM_LEADS: CrmLeadOcean;
