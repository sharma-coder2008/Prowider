import test from "node:test";
import assert from "node:assert/strict";
import { simulatePayment } from "../lib/payment-simulation.mjs";

function fakePool(payment) {
  const queries = [];
  const client = {
    async query(sql) {
      queries.push(sql);
      return { rows: sql.startsWith("SELECT id, provider_id") && payment ? [payment] : [] };
    },
    release() {}
  };
  return { queries, async connect() { return client; } };
}

test("successful payment activates subscription and resets usage", async () => {
  const pool = fakePool({ id: 1, provider_id: 5, status: "PENDING" });
  const result = await simulatePayment(pool, 1, "SUCCEEDED");
  assert.equal(result.status, "SUCCEEDED");
  assert(pool.queries.some(sql => sql.includes("UPDATE subscription")));
  assert(pool.queries.some(sql => sql.includes("DO UPDATE SET used = 0")));
});

test("failed payment does not activate or reset quota", async () => {
  const pool = fakePool({ id: 1, provider_id: 5, status: "PENDING" });
  assert.equal((await simulatePayment(pool, 1, "FAILED")).status, "FAILED");
  assert(!pool.queries.some(sql => sql.includes("UPDATE subscription") || sql.includes("INSERT INTO quota_usage")));
});

test("repeating a completed outcome leaves quota unchanged", async () => {
  const pool = fakePool({ id: 1, provider_id: 5, status: "SUCCEEDED" });
  assert.equal((await simulatePayment(pool, 1, "SUCCEEDED")).unchanged, true);
  assert(!pool.queries.some(sql => sql.includes("INSERT INTO quota_usage")));
});

test("unknown payment rolls back", async () => {
  const pool = fakePool(null);
  await assert.rejects(simulatePayment(pool, 1, "SUCCEEDED"));
  assert(pool.queries.includes("ROLLBACK"));
});
