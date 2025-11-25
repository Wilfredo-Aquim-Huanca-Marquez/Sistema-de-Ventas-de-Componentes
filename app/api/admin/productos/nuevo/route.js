import { db } from "@/lib/db";

export async function POST(req) {
  try {
    const {
      nombre,
      categoria,
      precio_compra,
      precio_venta,
      stock,
      descripcion,
      stock_minimo,
      proveedor,
    } = await req.json();

    const [result] = await db.query(
      `INSERT INTO inventario 
        (nombre, categoria, precio_compra, precio_venta, stock, descripcion, stock_minimo, proveedor)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        nombre,
        categoria,
        precio_compra,
        precio_venta,
        stock,
        descripcion,
        stock_minimo,
        proveedor,
      ]
    );

    // traer el registro recién creado
    const [nuevo] = await db.query(
      "SELECT * FROM inventario WHERE id = ?",
      [result.insertId]
    );

    return Response.json({
      ok: true,
      producto: nuevo[0],
    });

  } catch (err) {
    return Response.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}
