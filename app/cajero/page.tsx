"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { procesarMensaje } from "@/lib/asistente/asistenteIA";

// ===============================
// TIPOS
// ===============================
interface Producto {
  id: number;
  nombre: string;
  categoria: string;
  precio_venta: number;
  stock: number;
  descripcion?: string;
}

interface Cliente {
  id: number;
  nombre: string;
  nit: string;
  correo: string;
}

export default function CajeroPage() {
  const router = useRouter();

  const handleLogout = () => router.push("/");

  const [productos, setProductos] = useState<Producto[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [productoSeleccionado, setProductoSeleccionado] = useState("");
  const [clienteSeleccionado, setClienteSeleccionado] = useState("");
  const [carrito, setCarrito] = useState<any[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [mostrarFactura, setMostrarFactura] = useState(false);

  // ASISTENTE
  const [chat, setChat] = useState<{ emisor: "user" | "ia"; texto: string }[]>([]);
  const [mensaje, setMensaje] = useState("");

  // ===============================
  // CARGAR PRODUCTOS Y CLIENTES
  // ===============================
  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const prodRes = await fetch("/api/asistente-productos");
        const cliRes = await fetch("/api/clientes");

        const productosBD = await prodRes.json();
        const clientesBD = await cliRes.json();

        if (productosBD.ok && Array.isArray(productosBD.data))
          setProductos(productosBD.data);
        else setProductos([]);

        if (clientesBD.ok && Array.isArray(clientesBD.data))
          setClientes(clientesBD.data);
        else setClientes([]);

      } catch (err) {
        console.error("Error cargando BD:", err);
      }
    };

    cargarDatos();
  }, []);

  // ===============================
  // FILTRO PRODUCTOS
  // ===============================
  const productosFiltrados = productos.filter((p) => {
    const t = busqueda.toLowerCase();
    return (
      p.nombre.toLowerCase().includes(t) ||
      p.descripcion?.toLowerCase().includes(t)
    );
  });

  // ===============================
  // AGREGAR PRODUCTO
  // ===============================
  const agregarProducto = () => {
    if (!productoSeleccionado) return alert("Seleccione un producto");

    const producto = productos.find((p) => p.nombre === productoSeleccionado);
    if (!producto) return;

    const i = carrito.findIndex((p) => p.id === producto.id);

    if (i !== -1) {
      const copia = [...carrito];
      copia[i].cantidad += 1;
      setCarrito(copia);
    } else {
      setCarrito([...carrito, { ...producto, cantidad: 1 }]);
    }
  };

  const cambiarCantidad = (i: number, suma: number) => {
    const copia = [...carrito];
    copia[i].cantidad += suma;
    if (copia[i].cantidad <= 0) copia.splice(i, 1);
    setCarrito(copia);
  };

  const eliminarProducto = (i: number) => {
    const copia = [...carrito];
    copia.splice(i, 1);
    setCarrito(copia);
  };

  const totalPago = carrito.reduce(
    (acc, p) => acc + p.precio_venta * p.cantidad,
    0
  );

  const clienteActual = clientes.find(
    (c) => `${c.nombre} — ${c.nit}` === clienteSeleccionado
  );

  // ===============================
  // NUEVO ASISTENTE (IMPORTADO)
  // ===============================
  const enviarMensaje = () => {
    if (!mensaje.trim()) return;

    const textoUsuario = mensaje;

    // Mensaje del usuario
    setChat((c) => [...c, { emisor: "user", texto: textoUsuario }]);

    // Procesar mensaje con tu motor de IA externo
    const respuesta = procesarMensaje(mensaje, productos);

    // Respuesta de la IA
    setChat((c) => [...c, { emisor: "ia", texto: respuesta }]);

    setMensaje("");
  };

  // ===============================
  // RENDER
  // ===============================
  return (
    <div className="min-h-screen bg-gray-50">

      <style>{`
        @media print {
          .no-print { display: none !important; }
        }
      `}</style>

      {/* HEADER */}
      <header className="flex justify-between items-center px-8 py-5 bg-white shadow-sm no-print">
        <div>
          <h1 className="text-lg font-semibold text-black">OmegaPC's - Cajero</h1>
          <p className="text-sm text-black">Sistema de Ventas</p>
        </div>
        <button onClick={handleLogout} className="bg-white border border-black px-4 py-2 rounded-lg hover:bg-gray-100 text-black">
          🔒 Cerrar Sesión
        </button>
      </header>

      {/* TABS */}
      <div className="no-print flex gap-4 px-8 py-4">
        <Link href="/cajero" className="px-6 py-2 rounded-full bg-gray-200 text-black">Ventas</Link>
        <Link href="/cajero/inventario" className="px-6 py-2 rounded-full text-black hover:bg-gray-200">Inventario</Link>
        <Link href="/cajero/clientes" className="px-6 py-2 rounded-full text-black hover:bg-gray-200">Clientes</Link>
      </div>

      {/* ============================= */}
      {/* LAYOUT EN 3 COLUMNAS UNIFORME */}
      {/* ============================= */}
      <main className="grid grid-cols-1 xl:grid-cols-3 gap-6 px-8 pb-10">

        {/* PRODUCTOS */}
        <section className="bg-white rounded-xl shadow-sm p-6 border border-black">
          <h2 className="text-lg font-semibold text-black">Seleccionar Productos</h2>

          <div className="w-full mb-3 mt-3">
            <div className="flex items-center gap-2 bg-gray-100 p-3 rounded-xl">
              <span className="text-black">🔍</span>
              <input
                type="text"
                placeholder="Buscar producto..."
                className="bg-transparent outline-none w-full text-black"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>
          </div>

          <label className="text-sm font-medium text-black mt-3">Producto</label>
          <div className="flex gap-2 mt-1">
            <select
              className="flex-1 border border-black rounded-lg px-3 py-2 bg-white text-black"
              onChange={(e) => setProductoSeleccionado(e.target.value)}
            >
              <option value="">Selecciona un producto</option>
              {productosFiltrados.map((p) => (
                <option key={p.id}>{p.nombre}</option>
              ))}
            </select>

            <button
              onClick={agregarProducto}
              className="bg-black text-white px-4 py-2 rounded-lg"
            >
              Agregar
            </button>
          </div>
        </section>

        {/* CARRITO */}
        <section className="border border-black rounded-lg px-3 py-2 bg-white text-black">
          <h2 className="text-lg font-semibold text-black">🛒 Carrito</h2>

          {carrito.length === 0 ? (
            <p className="text-black mt-4">El carrito está vacío</p>
          ) : (
            <>
              <div className="mt-4 space-y-4">
                {carrito.map((prod, i) => (
                  <div key={i} className="flex justify-between items-center border border-black p-3 rounded-lg">
                    <div>
                      <p className="font-medium text-black">{prod.nombre}</p>
                      <p className="text-sm text-black">Bs. {prod.precio_venta}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button onClick={() => cambiarCantidad(i, -1)}>➖</button>
                      <span>{prod.cantidad}</span>
                      <button onClick={() => cambiarCantidad(i, 1)}>➕</button>
                      <button onClick={() => eliminarProducto(i)} className="text-red-600">🗑</button>
                    </div>

                    <span className="font-semibold text-black">
                      Bs. {prod.precio_venta * prod.cantidad}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between mt-4 text-lg font-semibold text-black">
                <span>Total:</span>
                <span>Bs. {totalPago}</span>
              </div>

              <button
                onClick={() => setMostrarFactura(true)}
                className="w-full mt-5 bg-black text-white py-2 rounded-lg"
              >
                🧾 Generar Factura
              </button>
            </>
          )}
        </section>

        {/* CLIENTE + ASISTENTE */}
        <div className="flex flex-col gap-6">

          {/* CLIENTE */}
          <section className="bg-white rounded-xl shadow-sm p-6 border border-black">
            <h2 className="text-lg font-semibold text-black">Cliente</h2>

            <select
              className="w-full border border-black rounded-lg px-3 py-2 bg-white mt-2 text-black"
              onChange={(e) => setClienteSeleccionado(e.target.value)}
            >
              <option value="">Selecciona un cliente</option>
              {clientes.map((c) => (
                <option key={c.id}>
                  {c.nombre} — {c.nit}
                </option>
              ))}
            </select>
          </section>

          {/* ASISTENTE */}
          <section className="bg-white rounded-xl shadow-sm p-6 border border-black flex-1">
            <h2 className="text-lg font-semibold text-black">🤖 Asistente de Ventas</h2>

            <div className="border border-gray-300 rounded-lg p-3 h-72 overflow-y-auto bg-gray-50 mt-3 text-black">
              {chat.map((m, i) => (
                <div
                  key={i}
                  className={`mb-3 p-2 rounded-lg max-w-[85%] ${
                    m.emisor === "user"
                      ? "bg-black text-white ml-auto"
                      : "bg-white border"
                  }`}
                  style={{ whiteSpace: "pre-wrap" }}
                >
                  {m.texto}
                </div>
              ))}
            </div>

            <div className="flex gap-2 mt-3">
              <input
                className="flex-1 border border-black rounded-lg px-3 py-2 text-black"
                placeholder="Preguntar al asistente..."
                value={mensaje}
                onChange={(e) => setMensaje(e.target.value)}
              />
              <button
                onClick={enviarMensaje}
                className="bg-black text-white px-4 py-2 rounded-lg"
              >
                Enviar
              </button>
            </div>
          </section>

        </div>

        {/* ===================================================== */}
        {/* 🧾 MODAL FACTURA */}
        {/* ===================================================== */}

        {mostrarFactura && clienteActual && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white p-8 rounded-lg shadow-lg w-[600px] text-black">

              <h2 className="text-center text-lg font-semibold text-black">Factura Generada</h2>
              <p className="text-center text-sm text-black">
                La factura ha sido generada exitosamente
              </p>

              <h1 className="text-center text-2xl font-bold mt-3 text-black">OmegaPC's</h1>
              <p className="text-center text-sm text-black">Computadoras y Componentes</p>
              <p className="text-center text-sm mb-3 text-black">
                Tel: (502) 1234-5678 | Email: ventas@omegapcs.com
              </p>

              <hr className="my-3 border-black" />

              <div className="flex justify-between text-sm text-black">
                <div>
                  <p className="font-bold">FACTURA</p>
                  <p>No. Factura: INV-001</p>
                  <p>Fecha: {new Date().toLocaleDateString()}</p>
                  <p>Hora: {new Date().toLocaleTimeString()}</p>
                </div>

                <div>
                  <p className="font-bold">CLIENTE</p>
                  <p>Nombre: {clienteActual.nombre}</p>
                  <p>NIT: {clienteActual.nit}</p>
                  <p>Email: {clienteActual.correo}</p>
                </div>
              </div>

              <hr className="my-3 border-black" />

              <table className="w-full text-sm text-black">
                <thead>
                  <tr className="border-b border-black font-semibold">
                    <th>Cant</th>
                    <th>Descripción</th>
                    <th>Precio Unit.</th>
                    <th>Total</th>
                  </tr>
                </thead>

                <tbody>
                  {carrito.map((p, i) => (
                    <tr key={i} className="border-b border-black">
                      <td>{p.cantidad}</td>
                      <td>{p.nombre}</td>
                      <td>Bs. {p.precio_venta}</td>
                      <td>Bs. {p.precio_venta * p.cantidad}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <h2 className="text-right font-bold text-lg mt-4 text-black">
                TOTAL: Bs. {totalPago}
              </h2>

              <p className="text-center text-sm mt-6 text-black">
                ¡Gracias por su compra!
              </p>
              <p className="text-center text-xs text-black -mt-1">
                Esta factura fue generada electrónicamente
              </p>

              <div className="flex justify-between mt-6 no-print">
                <button
                  onClick={() => setMostrarFactura(false)}
                  className="px-4 py-2 bg-gray-300 rounded-md hover:bg-gray-400 text-black"
                >
                  Cerrar
                </button>

                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-black text-white rounded-md"
                >
                  🖨 Imprimir
                </button>
              </div>

            </div>
          </div>
        )}

      </main>
    </div>
  );
}
