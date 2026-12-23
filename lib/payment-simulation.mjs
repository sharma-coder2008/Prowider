export async function simulatePayment(pool, paymentId, outcome) {
  if (!Number.isSafeInteger(paymentId) || paymentId < 1 || !["SUCCEEDED", "FAILED"].includes(outcome)) {
    throw new Error("Provide a positive payment ID and SUCCEEDED or FAILED");
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(1)");
    const { rows } = await client.query(
      "SELECT id, provider_id, status FROM payment WHERE id = $1 FOR UPDATE", [paymentId]
    );
    if (!rows.length) throw new Error("Payment not found");
    const payment = rows[0];
    if (payment.status !== "PENDING") {
      if (payment.status !== outcome) throw new Error("Payment already has a different outcome");
      await client.query("COMMIT");
      return { ...payment, unchanged: true };
    }
    await client.query(
      "UPDATE payment SET status = $1, updated_at = now() WHERE id = $2", [outcome, paymentId]
    );
    await client.query(
      "INSERT INTO payment_event (payment_id, outcome) VALUES ($1, $2)", [paymentId, outcome]
    );
    if (outcome === "SUCCEEDED") {
      await client.query(
        "UPDATE subscription SET status = 'ACTIVE', activated_at = now() WHERE provider_id = $1",
        [payment.provider_id]
      );
      await client.query(
        `INSERT INTO quota_usage (provider_id, month, used)
         VALUES ($1, date_trunc('month', now() AT TIME ZONE 'Asia/Kolkata')::date, 0)
         ON CONFLICT (provider_id, month) DO UPDATE SET used = 0`,
        [payment.provider_id]
      );
    }
    await client.query("COMMIT");
    return { id: paymentId, provider_id: payment.provider_id, status: outcome, unchanged: false };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
