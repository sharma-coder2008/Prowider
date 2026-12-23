import { Pool } from "pg";
import { simulatePayment } from "../lib/payment-simulation.mjs";

const paymentId = Number(process.argv[2]);
const outcome = process.argv[3]?.toUpperCase();
if (!Number.isSafeInteger(paymentId) || paymentId < 1 || !["SUCCEEDED", "FAILED"].includes(outcome)) {
  console.error("Usage: node --env-file=.env.local scripts/simulate-payment.mjs PAYMENT_ID SUCCEEDED|FAILED");
  process.exitCode = 1;
} else {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    console.log(JSON.stringify(await simulatePayment(pool, paymentId, outcome)));
  } catch {
    console.error("Simulation failed. Check the payment ID and its current status.");
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
