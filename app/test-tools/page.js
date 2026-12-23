import LocalTools from "./local-tools";
import TestActions from "./actions";
import { Suspense } from "react";
import { connection } from "next/server";
import { pool } from "@/lib/db";

async function TestSummary() {
  await connection();
  const [quotas, pending] = await Promise.all([
    pool.query(`
      SELECT p.id, p.name, p.monthly_quota AS quota,
             COALESCE(q.used, 0) AS used,
             p.monthly_quota - COALESCE(q.used, 0) AS remaining
      FROM provider p
      LEFT JOIN quota_usage q ON q.provider_id = p.id
        AND q.month = date_trunc('month', now() AT TIME ZONE 'Asia/Kolkata')::date
      ORDER BY p.id
    `),
    pool.query(`
      SELECT id, service_id, pending_reason
      FROM lead
      WHERE status = 'PENDING'
      ORDER BY created_at DESC
      LIMIT 20
    `),
  ]);

  return (
    <>
      <h2>Monthly provider quotas</h2>
      <table style={{ borderCollapse: "collapse", width: "100%", textAlign: "left" }}>
        <thead><tr><th>Provider</th><th>Quota</th><th>Used</th><th>Remaining</th></tr></thead>
        <tbody>
          {quotas.rows.map((p) => (
            <tr key={p.id}>
              <td>{p.name}</td><td>{p.quota}</td><td>{p.used}</td><td>{p.remaining}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>Recent pending allocations</h2>
      {pending.rows.length === 0 ? <p>No pending allocations.</p> : (
        <ul>
          {pending.rows.map((l) => (
            <li key={l.id}>Lead {l.id} · Service {l.service_id} · {l.pending_reason ?? "Reason not recorded"}</li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function TestTools() {
  return (
    <main style={{ maxWidth: 800, margin: "32px auto", padding: 16 }}>
      <h1>Test tools</h1>
      <p>Current database summary. Refresh to see the latest results.</p>
      <TestActions />
      <LocalTools />
      <Suspense fallback={<p>Loading summary…</p>}>
        <TestSummary />
      </Suspense>
    </main>
  );
}
