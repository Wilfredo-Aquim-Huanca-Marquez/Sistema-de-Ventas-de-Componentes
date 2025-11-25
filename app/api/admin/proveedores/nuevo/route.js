import { db } from "@/lib/db";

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
