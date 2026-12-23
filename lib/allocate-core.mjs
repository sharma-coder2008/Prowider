

export async function allocateLeadWithPool(pool, leadId) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(1)");

    const lead = (await client.query(
      `SELECT service_id, status,
              date_trunc('month', now() AT TIME ZONE 'Asia/Kolkata')::date::text AS month
       FROM lead WHERE id = $1`, [leadId])).rows[0];

    if (lead.status === "ALLOCATED") {
      await client.query("COMMIT");
      return { status: "ALLOCATED" };
    }

    const rules = (await client.query(
      `SELECT r.provider_id AS id, r.is_mandatory,
              p.is_active AND COALESCE(q.used, 0) < p.monthly_quota AS available
       FROM allocation_rule r
       JOIN provider p ON p.id = r.provider_id
       LEFT JOIN quota_usage q ON q.provider_id = p.id AND q.month = $2
       WHERE r.service_id = $1
       ORDER BY r.provider_id`, [lead.service_id, lead.month])).rows;

    const last = (await client.query(
      "SELECT last_provider_id FROM rotation_state WHERE service_id = $1",
      [lead.service_id])).rows[0].last_provider_id;

    const mandatory = rules.filter((r) => r.is_mandatory);
    const others = rules.filter((r) => !r.is_mandatory);
    const queue = [
      ...others.filter((r) => r.id > last),
      ...others.filter((r) => r.id <= last),
    ].filter((r) => r.available);
    const picked = queue.slice(0, 3 - mandatory.length);

    let reason = null;
    if (mandatory.some((r) => !r.available)) reason = "Mandatory provider unavailable";
    else if (mandatory.length + picked.length < 3) reason = "Not enough providers available";

    if (reason) {
      await client.query("UPDATE lead SET pending_reason = $1 WHERE id = $2", [reason, leadId]);
      await client.query("COMMIT");
      return { status: "PENDING", reason };
    }

    const providers = [...mandatory, ...picked].map((r) => r.id);
    for (const id of providers) {
      await client.query(
        "INSERT INTO lead_assignment (lead_id, provider_id) VALUES ($1, $2)", [leadId, id]);
      await client.query(
        "INSERT INTO notification_outbox (lead_id, provider_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
        [leadId, id]
      );
      await client.query(
        `INSERT INTO quota_usage (provider_id, month, used) VALUES ($1, $2, 1)
         ON CONFLICT (provider_id, month) DO UPDATE SET used = quota_usage.used + 1`,
        [id, lead.month]);
    }

    await client.query(
      "UPDATE rotation_state SET last_provider_id = $1 WHERE service_id = $2",
      [picked[picked.length - 1].id, lead.service_id]);
    await client.query(
      "UPDATE lead SET status = 'ALLOCATED', pending_reason = NULL WHERE id = $1", [leadId]);

    await client.query("COMMIT");
    return { status: "ALLOCATED", providers };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}