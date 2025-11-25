import { db } from "@/lib/db";

export async function PUT(req) {
  try {
    const { id, nombre, categoria, stock, stockMinimo, proveedor } =
      await req.json();

    await db.query(
      `UPDATE inventario SET 
        nombre = ?, 
        categoria = ?, 
        stock = ?, 
        stock_minimo = ?, 
        proveedor = ?
       WHERE id = ?`,
      [nombre, categoria, stock, stockMinimo, proveedor, id]
    );

    return Response.json({ ok: true });
  } catch (err) {
    return Response.json({ ok: false, error: err.message }, { status: 500 });
  }
}
