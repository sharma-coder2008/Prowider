import { connection } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
  await connection();
  const result = await pool.query(`
    SELECT p.id, p.name, p.monthly_quota AS quota,
      p.monthly_quota - COALESCE(q.used, 0) AS remaining,
      (SELECT string_agg(s.name, ', ' ORDER BY s.id)
         FROM provider_service ps JOIN service s ON s.id = ps.service_id
         WHERE ps.provider_id = p.id) AS services,
      COALESCE((SELECT json_agg(json_build_object(
          'id', l.id, 'name', l.customer_name, 'mobile', l.mobile, 'city', l.city,
          'serviceId', l.service_id, 'description', l.description, 'date', a.assigned_at
        ) ORDER BY a.assigned_at DESC)
         FROM lead_assignment a JOIN lead l ON l.id = a.lead_id
         WHERE a.provider_id = p.id), '[]') AS leads
    FROM provider p
    LEFT JOIN quota_usage q ON q.provider_id = p.id
      AND q.month = date_trunc('month', now() AT TIME ZONE 'Asia/Kolkata')::date
    ORDER BY p.id`);
  return Response.json(result.rows);
}