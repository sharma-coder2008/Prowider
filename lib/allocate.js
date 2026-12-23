import { pool } from "@/lib/db";
import { allocateLeadWithPool } from "./allocate-core.mjs";

export async function allocateLead(leadId) {
  return allocateLeadWithPool(pool, leadId);
}
