import { pool } from "@/lib/db";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const providerId = Number(body?.providerId);
  if (!Number.isSafeInteger(providerId) || providerId < 1) {
    return Response.json({ error: "Valid providerId required" }, { status: 400 });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const provider = await client.query("SELECT id FROM provider WHERE id = $1", [providerId]);
    if (!provider.rows.length) {
      await client.query("ROLLBACK");
      return Response.json({ error: "Provider not found" }, { status: 404 });
    }
    await client.query(
      "INSERT INTO subscription (provider_id) VALUES ($1) ON CONFLICT (provider_id) DO NOTHING",
      [providerId]
    );
    const payment = await client.query(
      "INSERT INTO payment (provider_id) VALUES ($1) RETURNING id, provider_id, status",
      [providerId]
    );
    await client.query("COMMIT");
    return Response.json({ payment: payment.rows[0] }, { status: 201 });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Subscription request failed", error);
    return Response.json({ error: "Could not create payment request" }, { status: 500 });
  } finally {
    client.release();
  }
}
