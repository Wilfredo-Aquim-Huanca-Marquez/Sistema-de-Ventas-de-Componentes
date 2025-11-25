import { db } from "@/lib/db";

export async function PUT(req) {
  try {
    const data = await req.json();

    const {
      id,
      nombre,
      categoria,
      precio_compra,
      precio_venta,
      stock,
      descripcion,
      stock_minimo,
      proveedor,
    } = data;

    await db.query(
      `UPDATE inventario SET 
        nombre = ?,
        categoria = ?,
        precio_compra = ?,
        precio_venta = ?,
        stock = ?,
        descripcion = ?,
        stock_minimo = ?,
        proveedor = ?
       WHERE id = ?`,
      [
        nombre,
        categoria,
        precio_compra,
        precio_venta,
        stock,
        descripcion,
        stock_minimo,
        proveedor,
        id,
      ]
    );

    // devolver producto actualizado (para actualizar la UI)
    const [updated] = await db.query(
      "SELECT * FROM inventario WHERE id = ?",
      [id]
    );

    return Response.json({
      ok: true,
      producto: updated[0],
    });

  } catch (err) {
    return Response.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}
