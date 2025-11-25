import { db } from "@/lib/db";

export async function GET() {
  try {
    const [rows] = await db.query(`
      SELECT 
        id,
        nombre,
        categoria,
        stock,
        stock_minimo AS stockMinimo,
        proveedor
      FROM inventario
    `);

    return Response.json({ ok: true, data: rows });
  } catch (err) {
    return Response.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const { nombre, categoria, stock, stockMinimo, proveedor } = await req.json();

    const [result] = await db.query(
      `INSERT INTO inventario (nombre, categoria, stock, stock_minimo, proveedor)
       VALUES (?, ?, ?, ?, ?)`,
      [nombre, categoria, stock, stockMinimo, proveedor]
    );

    return Response.json({ ok: true, id: result.insertId });
  } catch (err) {
    return Response.json({ ok: false, error: err.message }, { status: 500 });
  }
}
