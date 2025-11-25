import { db } from "@/lib/db";

export async function PUT(req) {
  try {
    const { id, nombre, productos } = await req.json();

    await db.query(
      `UPDATE proveedores
       SET nombre = ?, productos_que_provee = ?
       WHERE id = ?`,
      [nombre, productos, id]
    );

    return Response.json({ ok: true });
  } catch (err) {
    return Response.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}
