import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const [ventas] = await db.query(`
      SELECT id, cliente_id, fecha, total 
      FROM ventas 
      ORDER BY fecha DESC
    `);

    const [detalle] = await db.query(`
      SELECT vd.*, inv.precio_compra 
      FROM venta_detalle vd
      INNER JOIN inventario inv ON inv.id = vd.producto_id
    `);

    let totalVentas = 0;
    let productosVendidos = 0;
    let ganancia = 0;

    ventas.forEach(v => totalVentas += Number(v.total));

    detalle.forEach(d => {
      productosVendidos += d.cantidad;
      ganancia += (d.subtotal - d.cantidad * d.precio_compra);
    });

    return NextResponse.json({
      ok: true,
      data: {
        totalVentas,
        ganancia,
        facturas: ventas.length,
        productosVendidos,
        ultimasFacturas: ventas.slice(0, 5)
      }
    });

  } catch (err) {
    console.log("Error obteniendo reportes:", err);
    return NextResponse.json({ ok: false, error: "Error en servidor" }, { status: 500 });
  }
}
