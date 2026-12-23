import { Pool } from "pg";
import { processNextNotification } from "../lib/notification-delivery.mjs";

const failOnce = process.argv.includes("--fail-once");
let first = true;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function simulatedEmail() {
  if (failOnce && first) {
    first = false;
    throw new Error("Simulated delivery failure");
  }
}

try {
  for (let i = 0; i < 100; i++) {
    const result = await processNextNotification(pool, simulatedEmail);
    if (!result) break;
    console.log(JSON.stringify({ ...result, delivery: "simulated" }));
  }
} finally {
  await pool.end();
}
