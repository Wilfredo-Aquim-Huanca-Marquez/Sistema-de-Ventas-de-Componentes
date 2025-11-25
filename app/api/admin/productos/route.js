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
        stock_minimo,
        proveedor
      FROM inventario
    `);

    return Response.json({
      ok: true,
      data: rows,    // ← DEVOLVER DIRECTO, SIN CAMBIAR NOMBRES
    });

  } catch (error) {
    return Response.json(
      { ok: false, error: error.message },
      { status: 500 }
    );
  }
}
