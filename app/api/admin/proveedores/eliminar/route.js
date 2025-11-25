import { db } from "@/lib/db";

export async function DELETE(req) {
  try {
    const { id } = await req.json();

    await db.query(`DELETE FROM proveedores WHERE id = ?`, [id]);

    return Response.json({ ok: true });
  } catch (err) {
    return Response.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}
