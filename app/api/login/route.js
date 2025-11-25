import { db } from "@/lib/db";

export async function POST(req) {
  try {
    const { usuario, password } = await req.json();

    // Verifica si usuario y password llegaron vacíos
    if (!usuario || !password) {
      return Response.json(
        { ok: false, message: "Faltan datos" },
        { status: 400 }
      );
    }

    // Query EXACTA según tu tabla
    const [rows] = await db.query(
      "SELECT * FROM usuarios WHERE usuario = ? AND password = ?",
      [usuario, password]
    );

    if (rows.length === 0) {
      return Response.json(
        { ok: false, message: "Credenciales incorrectas" },
        { status: 401 }
      );
    }

    const user = rows[0];

    return Response.json({
      ok: true,
      rol: user.rol,
      usuario: user.usuario,
    });
  } catch (err) {
    return Response.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}
