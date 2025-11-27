import { db } from "@/lib/db";

export async function GET() {
  try {
    const [rows] = await db.query(`
      SELECT 
        id,
        nombre,
        categoria,
        precio_venta,
        precio_compra,
        stock,
        descripcion,
        proveedor
      FROM inventario
    `);

    return Response.json({
      ok: true,
      data: rows
    });

  } catch (err) {
    return Response.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}
