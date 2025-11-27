"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Producto {
  id: number;
  nombre: string;
  categoria: string;
  precio_venta: number;
  precio_compra: number;
  stock: number;
  stock_minimo: number;
  proveedor: string | null;
}

interface Proveedor {
  id: number;
  nombre: string;
}

export default function ProductosPage() {
  const router = useRouter();

  // Estado real de productos
  const [productos, setProductos] = useState<Producto[]>([]);

  // Estado real de proveedores
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);

  // Modal
  const [modal, setModal] = useState<"nuevo" | "editar" | null>(null);
  const [productoEdit, setProductoEdit] = useState<Producto | null>(null);

  const [form, setForm] = useState({
    nombre: "",
    categoria: "",
    precio_venta: "",
    precio_compra: "",
    stock: "",
    stock_minimo: "",
    proveedor: "",
  });

  const handleLogout = () => router.push("/");
  const goTo = (path: string) => router.push(`/admin/${path}`);

  // ============================
  //   CARGAR DATOS DESDE BD
  // ============================
  useEffect(() => {
    const cargarTodo = async () => {
      try {
        // Productos
        const resProd = await fetch("/api/admin/productos");
        const dataProd = await resProd.json();
        if (dataProd.ok) setProductos(dataProd.data);

        // Proveedores
        const resProv = await fetch("/api/admin/productos/proveedores");
        const dataProv = await resProv.json();
        if (dataProv.ok) setProveedores(dataProv.data);

      } catch (e) {
        console.log("Error cargando:", e);
      }
    };

    cargarTodo();
  }, []);

  // ============================
  //   ABRIR NUEVO
  // ============================
  const abrirNuevo = () => {
    setModal("nuevo");
    setProductoEdit(null);
    setForm({
      nombre: "",
      categoria: "",
      precio_venta: "",
      precio_compra: "",
      stock: "",
      stock_minimo: "",
      proveedor: "",
    });
  };

  // ============================
  //   ABRIR EDITAR
  // ============================
  const abrirEditar = (p: Producto) => {
    setModal("editar");
    setProductoEdit(p);

    setForm({
      nombre: p.nombre ?? "",
      categoria: p.categoria ?? "",
      precio_venta: p.precio_venta?.toString() ?? "",
      precio_compra: p.precio_compra?.toString() ?? "",
      stock: p.stock?.toString() ?? "",
      stock_minimo: p.stock_minimo?.toString() ?? "",
      proveedor: p.proveedor ?? "",
    });
  };

  // ============================
  //   GUARDAR (POST / PUT)
  // ============================
  const guardar = async () => {
    if (!form.nombre || !form.categoria) {
      alert("Completa los campos obligatorios.");
      return;
    }

    // EDICIÓN
    if (modal === "editar" && productoEdit) {
      const res = await fetch("/api/admin/productos/editar", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: productoEdit.id, ...form }),
      });

      const data = await res.json();
      if (data.ok) {
        setProductos((prev) =>
          prev.map((p) => (p.id === productoEdit.id ? data.producto : p))
        );
      }
    }

    // NUEVO
    if (modal === "nuevo") {
      const res = await fetch("/api/admin/productos/nuevo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (data.ok) {
        setProductos((prev) => [...prev, data.producto]);
      }
    }

    setModal(null);
  };

  // ============================
  //   ELIMINAR
  // ============================
  const eliminarProducto = async (id: number) => {
    if (!confirm("¿Eliminar este producto?")) return;

    const res = await fetch("/api/admin/productos/eliminar", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });

    const data = await res.json();

    if (data.ok) {
      setProductos((prev) => prev.filter((p) => p.id !== id));
    }
  };

  // ============================
  //   UI
  // ============================

  return (
    <div className="min-h-screen bg-[#f9fafc] text-black">

      {/* HEADER */}
      <header className="flex items-center justify-between px-8 py-4 bg-white shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-purple-600 p-2 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 11c0-1.657 1.343-3 3-3h2a3 3 0 013 3v6a3 3 0 01-3 3h-2a3 3 0 01-3-3v-6zM6 9h.01M6 13h.01M6 17h.01M4 6h16M4 20h16" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-medium text-black">OmegaPC’s - Administrador</h1>
            <p className="text-sm text-black">Panel de Control</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-white border px-4 py-2 rounded-lg hover:bg-gray-100 transition text-black"
        >
          Cerrar Sesión
        </button>
      </header>

      {/* NAV */}
      <nav className="flex gap-4 px-8 py-3 bg-gray-50 border-b border-gray-200">
        {[
          { label: "Stock", path: "stock" },
          { label: "Productos", path: "productos" },
          { label: "Clientes", path: "clientes" },
          { label: "Proveedores", path: "proveedores" },
        ].map((tab) => (
          <button
            key={tab.path}
            onClick={() => goTo(tab.path)}
            className={`px-4 py-2 rounded-full text-sm font-medium ${
              tab.path === "productos"
                ? "bg-white shadow-sm text-black"
                : "text-black hover:bg-gray-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* MAIN */}
      <main className="p-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-medium text-black">Gestión de Productos</h2>
            <p className="text-sm text-black">Total: {productos.length} productos</p>
          </div>

          <button
            onClick={abrirNuevo}
            className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-900 transition"
          >
            + Nuevo Producto
          </button>
        </div>

        {/* LISTA */}
        <div className="space-y-4">
          {productos.map((p) => (
            <div key={p.id} className="bg-white p-5 rounded-2xl shadow flex justify-between items-center">
              <div>
                <h3 className="font-medium text-lg text-black">{p.nombre}</h3>
                <p className="text-sm text-black">{p.categoria}</p>
                <p className="text-sm mt-1 text-black">
                  Precio: {p.precio_venta} Bs · Costo: {p.precio_compra} Bs · Stock: {p.stock}
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => abrirEditar(p)}
                  className="border px-3 py-1 rounded-lg hover:bg-gray-100 text-black"
                >
                  Editar
                </button>
                <button
                  onClick={() => eliminarProducto(p.id)}
                  className="border px-3 py-1 rounded-lg text-red-600 hover:bg-red-100"
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* MODAL */}
      {modal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-[650px] shadow-xl text-black">

            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-medium text-black">
                {modal === "nuevo" ? "Agregar Nuevo Producto" : "Editar Producto"}
              </h3>

              <button onClick={() => setModal(null)}>✕</button>
            </div>

            {/* FORM */}
            <div className="grid grid-cols-2 gap-4">

              {[
                { label: "Nombre", key: "nombre" },
                { label: "Categoría", key: "categoria" },
                { label: "Precio de Venta", key: "precio_venta" },
                { label: "Precio de Compra", key: "precio_compra" },
                { label: "Stock", key: "stock" },
                { label: "Stock Mínimo", key: "stock_minimo" },
              ].map((input) => (
                <div key={input.key}>
                  <label className="text-sm font-medium text-black">{input.label}</label>
                  <input
                    className="w-full border rounded-md p-2 mt-1 text-black"
                    value={(form as any)[input.key]}
                    onChange={(e) =>
                      setForm({ ...form, [input.key]: e.target.value })
                    }
                  />
                </div>
              ))}

              {/* SELECT PROVEEDOR */}
              <div className="col-span-2">
                <label className="text-sm font-medium text-black">Proveedor</label>

                <select
                  className="w-full border rounded-md p-2 mt-1 text-black"
                  value={form.proveedor}
                  onChange={(e) =>
                    setForm({ ...form, proveedor: e.target.value })
                  }
                >
                  <option value="">Selecciona un proveedor</option>

                  {proveedores.map((prov) => (
                    <option key={prov.id} value={prov.nombre}>
                      {prov.nombre}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* BOTONES */}
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setModal(null)}
                className="px-5 py-2 border rounded-lg hover:bg-gray-100 text-black"
              >
                Cancelar
              </button>

              <button
                onClick={guardar}
                className="px-5 py-2 bg-black text-white rounded-lg hover:bg-gray-900"
              >
                {modal === "nuevo" ? "Agregar" : "Guardar cambios"}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
