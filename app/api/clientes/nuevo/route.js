import { db } from "@/lib/db";

export async function POST(req) {
  try {
    const { nombre, nit, correo } = await req.json();

    if (!nombre || !nit) {
      return Response.json(
        { ok: false, message: "Nombre y NIT son obligatorios" },
        { status: 400 }
      );
    }

    const [result] = await db.query(
      "INSERT INTO clientes (nombre, nit, correo) VALUES (?, ?, ?)",
      [nombre, nit, correo]
    );

    return Response.json({
      ok: true,
      id: result.insertId,
    });
  } catch (err) {
    return Response.json(
      { ok: false, error: String(err) },
      { status: 500 }
    );
  }
}
