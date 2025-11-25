"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface ItemStock {
  id: number;
  nombre: string;
  categoria: string;
  stock: number;
  stockMinimo: number;
  proveedor: string | null;
}

interface Proveedor {
  id: number;
  nombre: string;
}

export default function StockPage() {
  const router = useRouter();

  const [items, setItems] = useState<ItemStock[]>([]);
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [modal, setModal] = useState<"nuevo" | "editar" | null>(null);
  const [editItem, setEditItem] = useState<ItemStock | null>(null);

  const [form, setForm] = useState({
    nombre: "",
    categoria: "",
    stock: "",
    stockMinimo: "",
    proveedor: "",
  });

  const handleLogout = () => router.push("/");
  const goTo = (path: string) => router.push(`/admin/${path}`);

  // Helper: parse JSON safely
  const parseJsonSafe = async (res: Response) => {
    try {
      const text = await res.text();
      return text ? JSON.parse(text) : null;
    } catch (e) {
      console.error("Response not JSON:", e);
      return null;
    }
  };

  // Cargar stock + proveedores desde BD
  useEffect(() => {
    const cargarTodo = async () => {
      try {
        // STOCK
        const resStock = await fetch("/api/admin/stock");
        const dataStock = await parseJsonSafe(resStock);
        if (dataStock && dataStock.ok) {
          // Acomodar nombres (por si la API devuelve stock_minimo o stockMinimo)
          const mapped: ItemStock[] = dataStock.data.map((p: any) => ({
            id: p.id,
            nombre: p.nombre ?? "",
            categoria: p.categoria ?? "",
            stock: Number(p.stock ?? 0),
            stockMinimo: Number(
              p.stockMinimo ?? p.stock_minimo ?? p.stock_min ?? 0
            ),
            proveedor: p.proveedor ?? "",
          }));
          setItems(mapped);
        }

        // PROVEEDORES (ruta que acordamos)
        const resProv = await fetch("/api/admin/stock/proveedores");
        const dataProv = await parseJsonSafe(resProv);
        if (dataProv && dataProv.ok) {
          setProveedores(dataProv.data);
        }
      } catch (err) {
        console.error("Error cargando stock/proveedores:", err);
      }
    };

    cargarTodo();
  }, []);

  // Abrir modal nuevo
  const abrirNuevo = () => {
    setModal("nuevo");
    setEditItem(null);
    setForm({
      nombre: "",
      categoria: "",
      stock: "",
      stockMinimo: "",
      proveedor: "",
    });
  };

  // Abrir modal editar (llenar form con seguridad)
  const abrirEditar = (item: ItemStock) => {
    setModal("editar");
    setEditItem(item);

    setForm({
      nombre: item.nombre ?? "",
      categoria: item.categoria ?? "",
      stock: item.stock != null ? String(item.stock) : "",
      stockMinimo:
        item.stockMinimo != null ? String(item.stockMinimo) : "0",
      proveedor: item.proveedor ?? "",
    });
  };

  // Guardar (POST o PUT). Enviamos stock_minimo para que el backend lo reciba con el nombre real.
  const guardar = async () => {
    if (!form.nombre.trim() || !form.categoria.trim() || form.stock === "") {
      alert("Completa los campos obligatorios");
      return;
    }

    const payloadForBackend = {
      nombre: form.nombre,
      categoria: form.categoria,
      stock: Number(form.stock),
      stock_minimo: Number(form.stockMinimo || 0), // nombre real para BD
      proveedor: form.proveedor,
    };

    try {
      // NUEVO
      if (modal === "nuevo") {
        const res = await fetch("/api/admin/stock", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payloadForBackend),
        });

        const data = await parseJsonSafe(res);
        if (data && data.ok) {
          // Normalizamos para la UI (stockMinimo camelCase)
          const nuevo: ItemStock = {
            id: data.id,
            nombre: payloadForBackend.nombre,
            categoria: payloadForBackend.categoria,
            stock: payloadForBackend.stock,
            stockMinimo: payloadForBackend.stock_minimo,
            proveedor: payloadForBackend.proveedor || "",
          };
          setItems((prev) => [...prev, nuevo]);
        } else {
          alert("Error al agregar (revisa consola)");
        }
      }

      // EDITAR
      if (modal === "editar" && editItem) {
        const res = await fetch("/api/admin/stock/editar", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editItem.id, ...payloadForBackend }),
        });

        const data = await parseJsonSafe(res);
        if (data && data.ok) {
          setItems((prev) =>
            prev.map((p) =>
              p.id === editItem.id
                ? {
                    id: editItem.id,
                    nombre: payloadForBackend.nombre,
                    categoria: payloadForBackend.categoria,
                    stock: payloadForBackend.stock,
                    stockMinimo: payloadForBackend.stock_minimo,
                    proveedor: payloadForBackend.proveedor || "",
                  }
                : p
            )
          );
        } else {
          alert("Error al actualizar (revisa consola)");
        }
      }

      setModal(null);
    } catch (err) {
      console.error("Error guardando stock:", err);
      alert("Error de conexión al guardar");
    }
  };

  // Eliminar (API devuelve JSON seguro)
  const eliminarItem = async (id: number) => {
    if (!confirm("¿Seguro que deseas eliminar este registro?")) return;
    try {
      const res = await fetch("/api/admin/stock/eliminar", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const data = await parseJsonSafe(res);
      if (data && data.ok) {
        setItems((prev) => prev.filter((it) => it.id !== id));
      } else {
        alert("Error al eliminar (revisa consola)");
      }
    } catch (err) {
      console.error("Error eliminando:", err);
      alert("Error de conexión al eliminar");
    }
  };

  // Estado visual del stock
  const estadoStock = (stock: number, minimo: number) => {
    if (stock === 0)
      return <span className="text-red-600 font-semibold">Sin stock</span>;
    if (stock <= minimo)
      return <span className="text-yellow-600 font-semibold">Stock bajo</span>;
    return <span className="text-green-600 font-semibold">Stock normal</span>;
  };

  return (
    <div className="min-h-screen bg-[#f9fafc] text-black">
      {/* HEADER */}
      <header className="flex items-center justify-between px-8 py-4 bg-white shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-purple-600 p-2 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v12m6-6H6" />
            </svg>
          </div>

          <div>
            <h1 className="text-lg font-semibold">OmegaPC’s - Administrador</h1>
            <p className="text-sm">Control de Stock</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-lg hover:bg-gray-50 transition"
        >
          Cerrar Sesión
        </button>
      </header>

      {/* NAV */}
      <nav className="flex gap-4 px-8 py-3 bg-gray-50 border-b border-gray-200">
        {[
          { label: "Reportes", path: "reportes" },
          { label: "Stock", path: "stock" },
          { label: "Productos", path: "productos" },
          { label: "Clientes", path: "clientes" },
          { label: "Proveedores", path: "proveedores" },
        ].map((tab) => (
          <button
            key={tab.path}
            onClick={() => goTo(tab.path)}
            className={`px-4 py-2 rounded-full text-sm font-medium ${tab.path === "stock" ? "bg-white shadow-sm text-black" : "text-black hover:bg-gray-200"}`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* MAIN */}
      <main className="p-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-semibold">Control de Stock</h2>
            <p className="text-sm">Total: {items.length} productos</p>
          </div>

          <button
            onClick={abrirNuevo}
            className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-900 transition"
          >
            Nuevo Stock
          </button>
        </div>

        {/* LISTA */}
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.id} className="bg-white p-5 rounded-2xl shadow flex justify-between items-center">
              <div>
                <h3 className="font-semibold text-lg">{item.nombre}</h3>
                <p className="text-sm">{item.categoria}</p>
                <p className="text-sm mt-1">
                  Stock: <strong>{item.stock}</strong> · Estado: {estadoStock(item.stock, item.stockMinimo)}
                </p>
                <p className="text-sm">Proveedor: {item.proveedor}</p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => abrirEditar(item)}
                  className="flex items-center gap-2 border px-3 py-1.5 rounded-lg hover:bg-gray-100 transition"
                >
                  Editar
                </button>

                <button
                  onClick={() => eliminarItem(item.id)}
                  className="flex items-center gap-2 border border-red-300 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-50 transition"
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
              <div>
                <h3 className="text-xl font-semibold">{modal === "nuevo" ? "Agregar Registro de Stock" : "Editar Stock"}</h3>
                <p className="text-sm">{modal === "nuevo" ? "Ingresa la información del producto" : "Modifica la información del producto"}</p>
              </div>

              <button type="button" onClick={() => setModal(null)} className="text-black text-xl">✕</button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold">Nombre del Producto</label>
                <input
                  className="w-full border rounded-md p-2 mt-1 text-black"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                />
              </div>

              <div>
                <label className="text-sm font-semibold">Categoría</label>
                <input
                  className="w-full border rounded-md p-2 mt-1 text-black"
                  value={form.categoria}
                  onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                />
              </div>

              <div>
                <label className="text-sm font-semibold">Stock</label>
                <input
                  type="number"
                  className="w-full border rounded-md p-2 mt-1 text-black"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                />
              </div>

              <div>
                <label className="text-sm font-semibold">Stock Mínimo</label>
                <input
                  type="number"
                  className="w-full border rounded-md p-2 mt-1 text-black"
                  value={form.stockMinimo}
                  onChange={(e) => setForm({ ...form, stockMinimo: e.target.value })}
                />
              </div>

              <div className="col-span-2">
                <label className="text-sm font-semibold">Proveedor</label>
                <select
                  className="w-full border rounded-md p-2 mt-1 text-black"
                  value={form.proveedor}
                  onChange={(e) => setForm({ ...form, proveedor: e.target.value })}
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

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setModal(null)}
                className="px-5 py-2.5 rounded-lg border border-gray-300 text-black hover:bg-gray-100 transition"
              >
                Cancelar
              </button>

              <button
                onClick={guardar}
                className="flex items-center gap-2 bg-black text-white px-5 py-2.5 rounded-lg hover:bg-gray-900 transition"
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
