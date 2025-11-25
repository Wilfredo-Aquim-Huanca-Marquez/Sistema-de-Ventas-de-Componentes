import { db } from "@/lib/db";

export async function GET() {
  try {
    const [rows] = await db.query(`
      SELECT id, nombre, productos_que_provee 
      FROM proveedores 
      ORDER BY nombre ASC
    `);

    return Response.json({ ok: true, data: rows });

  } catch (err) {
    return Response.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const { nombre, productos } = await req.json();

    const [result] = await db.query(
      `INSERT INTO proveedores (nombre, productos_que_provee)
       VALUES (?, ?)`,
      [nombre, productos]
    );

    return Response.json({ ok: true, id: result.insertId });

  } catch (err) {
    return Response.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}
