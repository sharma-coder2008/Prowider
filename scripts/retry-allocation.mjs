import { Pool } from "pg";
import { allocateLeadWithPool } from "../lib/allocate-core.mjs";

const leadId = Number(process.argv[2]);
if (!Number.isSafeInteger(leadId) || leadId < 1) {
  console.error("Usage: node --env-file=.env.local scripts/retry-allocation.mjs LEAD_ID");
  process.exitCode = 1;
} else {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    const lead = await pool.query("SELECT status FROM lead WHERE id = $1", [leadId]);
    if (!lead.rows.length || lead.rows[0].status !== "PENDING") {
      console.error("Lead not found or not pending.");
      process.exitCode = 1;
    } else {
      console.log(JSON.stringify({ leadId, ...await allocateLeadWithPool(pool, leadId) }));
    }
  } catch {
    console.error("Allocation retry failed.");
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
