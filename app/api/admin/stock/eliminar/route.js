import { db } from "@/lib/db";

export async function DELETE(req) {
  try {
    const body = await req.json();

    if (!body?.id) {
      return Response.json(
        { ok: false, error: "Falta el ID" },
        { status: 400 }
      );
    }

    const { id } = body;

    await db.query("DELETE FROM inventario WHERE id = ?", [id]);

    // 👇 SIEMPRE devolver JSON válido
    return Response.json({ ok: true });
  } catch (err) {
    console.error("Error DELETE:", err);
    return Response.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}
