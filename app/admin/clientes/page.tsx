"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Cliente {
  id: number;
  nombre: string;
  nit: string;
  correo: string;
}

export default function ClientesPage() {
  const router = useRouter();
  const goTo = (path: string) => router.push(`/admin/${path}`);
  const handleLogout = () => router.push("/");

  // 🔹 Clientes desde BD
  const [clientes, setClientes] = useState<Cliente[]>([]);

  // 🔹 Estado del formulario
  const [showForm, setShowForm] = useState(false);
  const [editando, setEditando] = useState(false);
  const [clienteActual, setClienteActual] = useState<Cliente>({
    id: 0,
    nombre: "",
    nit: "",
    correo: "",
  });

  // 🔹 Toast de notificación
  const [toast, setToast] = useState("");

  const mostrarToast = (mensaje: string) => {
    setToast(mensaje);
    setTimeout(() => setToast(""), 3000);
  };

  // ============================
  //   🔥 CARGAR CLIENTES DESDE BD
  // ============================
  useEffect(() => {
    const cargarClientes = async () => {
      try {
        const res = await fetch("/api/clientes");
        const data = await res.json();

        if (data.ok) {
          setClientes(data.data);
        }
      } catch (err) {
        console.error("Error cargando clientes:", err);
      }
    };

    cargarClientes();
  }, []);

  // ============================
  // 🔥 NUEVO CLIENTE
  // ============================
  const handleNuevoCliente = () => {
    setClienteActual({ id: 0, nombre: "", nit: "", correo: "" });
    setEditando(false);
    setShowForm(true);
  };

  // ============================
  // 🔵 EDITAR CLIENTE
  // ============================
  const handleEditarCliente = (cliente: Cliente) => {
    setClienteActual(cliente);
    setEditando(true);
    setShowForm(true);
  };

  // ============================
  // 🔥 GUARDAR (BD)
  // ============================
const handleGuardarCliente = async () => {
  if (!clienteActual.nombre.trim() || !clienteActual.nit.trim()) {
    alert("Los campos Nombre y NIT son obligatorios");
    return;
  }

  try {
    if (editando) {
      // 🔵 EDITAR CLIENTE
      const res = await fetch("/api/clientes/editar", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(clienteActual),
      });

      const data = await res.json();

      if (data.ok) {
        setClientes((prev) =>
          prev.map((c) =>
            c.id === clienteActual.id ? clienteActual : c
          )
        );
        mostrarToast("✅ Cliente actualizado correctamente");
      }
    } else {
      // 🟢 NUEVO CLIENTE
      const res = await fetch("/api/clientes/nuevo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(clienteActual),
      });

      const data = await res.json();

      if (data.ok) {
        setClientes((prev) => [
          ...prev,
          { ...clienteActual, id: data.id },
        ]);
        mostrarToast("✅ Cliente guardado con éxito");
      }
    }

    setShowForm(false);
  } catch (err) {
    console.error("Error guardando cliente:", err);
    mostrarToast("❌ Error al guardar cliente");
  }
};


  // ============================
  // 🔴 ELIMINAR CLIENTE BD
  // ============================
  const handleEliminarCliente = async (id: number) => {
    if (!confirm("¿Seguro que deseas eliminar este cliente?")) return;

    try {
      const res = await fetch("/api/clientes/eliminar", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const data = await res.json();

      if (data.ok) {
        setClientes((prev) => prev.filter((c) => c.id !== id));
        mostrarToast("🗑️ Cliente eliminado");
      }
    } catch (err) {
      console.error("Error eliminando cliente:", err);
      mostrarToast("❌ Error al eliminar");
    }
  };

  return (
    <div className="min-h-screen bg-[#f9fafc] relative">
      {/* ======================== */}
      {/* TOAST */}
      {/* ======================== */}
      {toast && (
        <div className="fixed top-4 right-4 bg-green-600 text-white px-5 py-3 rounded-lg shadow-md animate-fadeIn z-50">
          {toast}
        </div>
      )}

      {/* HEADER */}
<header className="flex items-center justify-between px-8 py-4 bg-white shadow-sm">
  <div className="flex items-center gap-3">
    <div className="bg-purple-600 p-2 rounded-lg">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="w-6 h-6 text-white"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 11c0-1.657 1.343-3 3-3h2a3 3 0 013 3v6a3 3 0 01-3 3h-2a3 3 0 01-3-3v-6zM6 9h.01M6 13h.01M6 17h.01M4 6h16M4 20h16"
        />
      </svg>
    </div>

    <div>
      <h1 className="text-lg font-medium text-black">OmegaPC’s - Administrador</h1>
      <p className="text-sm text-black">Panel de Control</p>
    </div>
  </div>

  <button
    onClick={handleLogout}
    className="flex items-center gap-2 bg-white border border-black px-4 py-2 rounded-lg hover:bg-gray-100 transition text-black"
  >
    Cerrar Sesión
  </button>
</header>


      {/* NAV */}
      <nav className="flex gap-4 px-8 py-3 bg-gray-50 border-b border-gray-300">
        {["stock", "productos", "clientes", "proveedores"].map((tab) => (
          <button
            key={tab}
            onClick={() => goTo(tab)}
            className={`px-4 py-2 rounded-full text-sm font-medium ${
              tab === "clientes"
                ? "bg-white shadow-sm text-black"
                : "text-black hover:text-gray-700"
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </nav>

      {/* ======================== */}
      {/* CONTENIDO */}
      {/* ======================== */}
      <main className="p-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-black">Gestión de Clientes</h2>
            <p className="text-black text-sm">Clientes registrados</p>
          </div>

          <button
            onClick={handleNuevoCliente}
            className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition"
          >
            + Nuevo Cliente
          </button>
        </div>

        {/* LISTA CLIENTES */}
        <div className="grid gap-4">
          {clientes.map((c) => (
            <div
              key={c.id}
              className="bg-white p-5 rounded-xl shadow-sm flex justify-between items-center border border-gray-200"
            >
              <div>
                <h3 className="font-semibold text-black">{c.nombre}</h3>
                <p className="text-sm text-black">NIT: {c.nit}</p>
                <p className="text-sm text-black">{c.correo}</p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleEditarCliente(c)}
                  className="border border-black px-3 py-1 rounded-lg text-black hover:bg-gray-100 transition"
                >
                  Editar
                </button>

                <button
                  onClick={() => handleEliminarCliente(c.id)}
                  className="border border-red-500 text-red-600 px-3 py-1 rounded-lg hover:bg-red-50 transition"
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* ======================== */}
      {/* MODAL FORMULARIO */}
      {/* ======================== */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg w-[400px] animate-scaleIn border border-black">
            <h3 className="text-lg font-semibold text-black mb-4">
              {editando ? "Editar Cliente" : "Nuevo Cliente"}
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-sm text-black">Nombre</label>
                <input
                  type="text"
                  className="w-full border border-black rounded-lg px-3 py-2 mt-1 text-black"
                  value={clienteActual.nombre}
                  onChange={(e) =>
                    setClienteActual({ ...clienteActual, nombre: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm text-black">NIT</label>
                <input
                  type="text"
                  className="w-full border border-black rounded-lg px-3 py-2 mt-1 text-black"
                  value={clienteActual.nit}
                  onChange={(e) =>
                    setClienteActual({ ...clienteActual, nit: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm text-black">Correo</label>
                <input
                  type="email"
                  className="w-full border border-black rounded-lg px-3 py-2 mt-1 text-black"
                  value={clienteActual.correo}
                  onChange={(e) =>
                    setClienteActual({ ...clienteActual, correo: e.target.value })
                  }
                />
              </div>
            </div>

            {/* Botones */}
            <div className="flex justify-end gap-3 mt-5">
              <button
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-lg border border-black text-black hover:bg-gray-100"
              >
                Cancelar
              </button>

              <button
                onClick={handleGuardarCliente}
                className="px-4 py-2 rounded-lg bg-black text-white hover:bg-gray-800"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Animaciones */}
      <style jsx global>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out; }

        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-scaleIn { animation: scaleIn 0.2s ease-out; }
      `}</style>
    </div>
  );
}
