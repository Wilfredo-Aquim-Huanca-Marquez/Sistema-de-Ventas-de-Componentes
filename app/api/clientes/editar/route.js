import { db } from "@/lib/db";

export async function PUT(req) {
  try {
    const { id, nombre, nit, correo } = await req.json();

    await db.query(
      `UPDATE clientes SET 
        nombre = ?, 
        nit = ?, 
        correo = ?
       WHERE id = ?`,
      [nombre, nit, correo, id]
    );

    return Response.json({ ok: true });
  } catch (err) {
    return Response.json({ ok: false, error: err.message }, { status: 500 });
  }
}
