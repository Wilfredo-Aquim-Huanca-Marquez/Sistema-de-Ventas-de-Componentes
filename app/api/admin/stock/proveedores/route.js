import { db } from "@/lib/db";

export async function GET() {
  try {
    const [rows] = await db.query(`
      SELECT id, nombre
      FROM proveedores
      ORDER BY nombre ASC
    `);

    return Response.json({
      ok: true,
      data: rows,
    });
  } catch (error) {
    return Response.json(
      { ok: false, error: error.message },
      { status: 500 }
    );
  }
}
