import { pool } from "@/lib/db";

export async function GET() 
{
  const result = await pool.query("SELECT COUNT(*) FROM provider");
  return Response.json({ providers: result.rows[0].count });
}