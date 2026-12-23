export async function processNextNotification(pool, deliver) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      `SELECT lead_id, provider_id, attempts
       FROM notification_outbox
       WHERE status IN ('PENDING', 'FAILED') AND next_attempt_at <= now()
       ORDER BY next_attempt_at, lead_id, provider_id
       FOR UPDATE SKIP LOCKED LIMIT 1`
    );
    if (!rows.length) {
      await client.query("COMMIT");
      return null;
    }
    const job = rows[0];
    try {
      await deliver({ leadId: job.lead_id, providerId: job.provider_id });
    } catch {
      await client.query(
        `UPDATE notification_outbox
         SET status = 'FAILED', attempts = attempts + 1,
             last_error = 'Delivery failed', next_attempt_at = now() + interval '1 minute'
         WHERE lead_id = $1 AND provider_id = $2`,
        [job.lead_id, job.provider_id]
      );
      await client.query("COMMIT");
      return { leadId: job.lead_id, providerId: job.provider_id, status: "FAILED" };
    }
    await client.query(
      `UPDATE notification_outbox
       SET status = 'SENT', attempts = attempts + 1, last_error = NULL, sent_at = now()
       WHERE lead_id = $1 AND provider_id = $2`,
      [job.lead_id, job.provider_id]
    );
    await client.query("COMMIT");
    return { leadId: job.lead_id, providerId: job.provider_id, status: "SENT" };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
