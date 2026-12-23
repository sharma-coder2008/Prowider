import { pool } from "@/lib/db";
import { allocateLead } from "@/lib/allocate";

export async function POST(request) {
    const body = await request.json().catch(() => null);

    const name = String(body?.name ?? "").trim();
    const mobile = String(body?.mobile ?? "").trim();
    const city = String(body?.city ?? "").trim();
    const description = String(body?.description ?? "").trim();
    const serviceId = Number(body?.serviceId);

    if (!name || !city || !description || !/^\d{10}$/.test(mobile) || ![1, 2, 3].includes(serviceId)) {
        return Response.json({ error: "Invalid input" }, { status: 400 });
    }

    try {
        const result = await pool.query(
            `INSERT INTO lead (customer_name, mobile, city, service_id, description)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, status`,
            [name, mobile, city, serviceId, description]
        );
        const lead = result.rows[0];
        try {
            const allocation = await allocateLead(lead.id);
            return Response.json({ id: lead.id, ...allocation }, { status: 201 });
        } catch (error) {
            console.error(error);
            return Response.json(lead, { status: 201 }); // lead saved, stays PENDING
        }
    }
    catch (error) {
        if (error.code === "23505") {
            return Response.json({ error: "Enquiry already submitted for this service" }, { status: 409 });
        }
        console.error(error);
        return Response.json({ error: "Server error" }, { status: 500 });
    }
}