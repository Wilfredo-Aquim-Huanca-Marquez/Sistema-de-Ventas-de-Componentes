import { db } from "@/lib/db";

export async function GET() {
  try {
    const [rows] = await db.query(`
      SELECT 
        id, 
        nombre, 
        categoria, 
        precio_compra, 
        precio_venta, 
        stock, 
        descripcion
      FROM inventario
    `);

    return Response.json({ ok: true, productos: rows });
  } catch (error) {
    return Response.json(
      { ok: false, error: error.message },
      { status: 500 }
    );
  }
}
