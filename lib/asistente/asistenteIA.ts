// ===============================
// TIPOS
// ===============================
export interface ProductoIA {
  id: number;
  nombre: string;
  categoria: string;
  precio_venta: number;
  stock: number;
  descripcion?: string;
}

// ===============================
// MARCAS RECONOCIDAS
// ===============================
const MARCAS = [
  "intel", "amd", "ryzen",
  "nvidia", "kingston", "samsung",
  "corsair", "asus", "msi",
  "gigabyte", "logitech", "hyperx",
  "tp-link", "wd", "evga", "redragon"
];

// ===============================
// FUNCIÓN PRINCIPAL
// ===============================
export function procesarMensaje(
  mensaje: string,
  productos: ProductoIA[]
): string {

  const texto = mensaje.toLowerCase().trim();

  // Correcciones básicas
  const correcciones: Record<string, string> = {
    razen: "ryzen",
    raisen: "ryzen",
    procesadorr: "procesador",
    memorias: "memoria",
  };

  let limpio = texto;
  for (const mal in correcciones) {
    limpio = limpio.replace(mal, correcciones[mal]);
  }

  // EXTRAER PRESUPUESTO
  const matchNum = limpio.match(/\d+/);
  const presupuesto = matchNum ? parseInt(matchNum[0]) : null;

  // DETECTAR MODOS
  const esGamer =
    limpio.includes("gamer") ||
    limpio.includes("juegos") ||
    limpio.includes("gaming");

  const esOficina =
    limpio.includes("oficina") ||
    limpio.includes("trabajo");

  const esEdicion =
    limpio.includes("edición") ||
    limpio.includes("video") ||
    limpio.includes("render");

  const esEquilibrada =
    limpio.includes("equilibrada") ||
    limpio.includes("balanceada");

  const quiereArmar =
    limpio.includes("arma") ||
    limpio.includes("armar") ||
    limpio.includes("pc");

  // ===============================
  // CLASIFICACIÓN DE CATEGORÍAS
  // ===============================
  const CPU = productos.filter((p) => p.categoria === "Procesadores");
  const GPUS = productos.filter((p) => p.categoria === "Tarjetas Gráficas");
  const MOBOS = productos.filter((p) => p.categoria === "Placas Madre");
  const RAM = productos.filter((p) => p.categoria === "Memorias RAM");
  const STORAGE = productos.filter((p) => p.categoria === "Almacenamiento");
  const PSUS = productos.filter((p) => p.categoria === "Fuentes");
  const CASES = productos.filter((p) => p.categoria === "Gabinetes");

  const ordenar = (arr: ProductoIA[]) =>
    [...arr].sort((a, b) => Number(a.precio_venta) - Number(b.precio_venta));

  // ===============================
  // ARMADO DE PC (MODO DETECTADO)
  // ===============================

  if (quiereArmar && presupuesto) {

    let modo = "";

    if (esGamer) modo = "gamer";
    else if (esOficina) modo = "oficina";
    else if (esEdicion) modo = "edicion";
    else if (esEquilibrada) modo = "equilibrada";

    // SI NO HAY MODO → SE ASIGNA AUTOMÁTICAMENTE
    if (!modo) {
      if (presupuesto < 2500) modo = "oficina";
      else if (presupuesto < 4000) modo = "equilibrada";
      else if (presupuesto < 7000) modo = "gamer";
      else modo = "edicion";
    }

    const comps = {
      CPU: ordenar(CPU),
      MOTHER: ordenar(MOBOS),
      RAM: ordenar(RAM),
      STORAGE: ordenar(STORAGE),
      GPU: ordenar(GPUS),
      PSU: ordenar(PSUS),
      CASE: ordenar(CASES),
    };

    if (modo === "gamer") return recomendarGamer(presupuesto, comps);
    if (modo === "oficina") return recomendarOficina(presupuesto, comps);
    if (modo === "edicion") return recomendarEdicion(presupuesto, comps);
    if (modo === "equilibrada") return recomendarEquilibrada(presupuesto, comps);
  }

  // ===============================
  // BÚSQUEDA DE PRODUCTO
  // ===============================
  const palabras = limpio.split(/\s+/);
  const blacklist = ["hay", "tienes", "queda", "de", "el", "la", "un"];
  const keywords = palabras.filter((p) => !blacklist.includes(p));

  const item = productos.find((p) => {
    const nombre = p.nombre.toLowerCase();
    const categoria = p.categoria.toLowerCase();

    // Marca detectada
    if (keywords.some((k) => MARCAS.includes(k))) {
      return MARCAS.some((m) => nombre.includes(m));
    }

    // Nombre
    if (keywords.some((k) => nombre.includes(k))) return true;

    // Categoría
    if (keywords.some((k) => categoria.includes(k))) return true;

    return false;
  });

  if (item) {
    return `📦 **${item.nombre}**  
Stock: ${item.stock}  
Precio: Bs. ${Number(item.precio_venta).toFixed(2)}`;
  }

  return (
    "Puedo ayudarte con:\n" +
    "• Armar PC Gamer, Oficina, Edición o Equilibrada\n" +
    "• Consultar stock\n" +
    "• Buscar productos por marca o categoría\n"
  );
}

// ===============================
// MÓDULOS SEGÚN MODO
// ===============================
function toN(p: any) {
  return Number(p.precio_venta);
}

function armarRespuesta(modo: string, data: any) {
  const { cpu, mobo, ram, sto, gpu, psu, casePC, total } = data;

  return (
    `🖥 **PC ${modo.toUpperCase()} Recomendada**\n\n` +
    `CPU: ${cpu.nombre} — Bs. ${cpu.precio_venta}\n` +
    `Placa Madre: ${mobo.nombre} — Bs. ${mobo.precio_venta}\n` +
    `RAM: ${ram.nombre} — Bs. ${ram.precio_venta}\n` +
    `Almacenamiento: ${sto.nombre} — Bs. ${sto.precio_venta}\n` +
    `Fuente: ${psu.nombre} — Bs. ${psu.precio_venta}\n` +
    `Case: ${casePC.nombre} — Bs. ${casePC.precio_venta}\n` +
    (gpu ? `GPU: ${gpu.nombre} — Bs. ${gpu.precio_venta}\n` : "") +
    `\n💰 **Total: Bs. ${total.toFixed(2)}**`
  );
}

function recomendarGamer(presupuesto: number, c: any) {
  const cpu = c.CPU[1] || c.CPU[0];
  const mobo = c.MOTHER[0];
  const ram = c.RAM[1] || c.RAM[0];
  const sto = c.STORAGE[0];
  const gpu = c.GPU[1] || c.GPU[0];
  const psu = c.PSU[1] || c.PSU[0];
  const casePC = c.CASE[0];

  const total = toN(cpu)+toN(mobo)+toN(ram)+toN(sto)+toN(gpu)+toN(psu)+toN(casePC);

  if (total > presupuesto) return "❌ No alcanza para una PC gamer básica.";
  return armarRespuesta("gamer", { cpu,mobo,ram,sto,gpu,psu,casePC,total });
}

function recomendarOficina(presupuesto: number, c: any) {
  const cpu = c.CPU[0];
  const mobo = c.MOTHER[0];
  const ram = c.RAM[0];
  const sto = c.STORAGE[0];
  const psu = c.PSU[0];
  const casePC = c.CASE[0];

  const total = toN(cpu)+toN(mobo)+toN(ram)+toN(sto)+toN(psu)+toN(casePC);

  if (total > presupuesto) return "❌ No alcanza para una PC de oficina.";
  return armarRespuesta("oficina", { cpu,mobo,ram,sto,psu,casePC,total });
}

function recomendarEdicion(presupuesto: number, c: any) {
  const cpu = c.CPU[c.CPU.length - 2] || c.CPU[0];
  const mobo = c.MOTHER[1] || c.MOTHER[0];
  const ram = c.RAM[c.RAM.length - 1] || c.RAM[0];
  const sto = c.STORAGE[1] || c.STORAGE[0];
  const gpu = c.GPU[1] || c.GPU[0];
  const psu = c.PSU[c.PSU.length - 1] || c.PSU[0];
  const casePC = c.CASE[0];

  const total = toN(cpu)+toN(mobo)+toN(ram)+toN(sto)+toN(gpu)+toN(psu)+toN(casePC);

  if (total > presupuesto) return "❌ No alcanza para una PC de edición.";
  return armarRespuesta("edición", { cpu,mobo,ram,sto,gpu,psu,casePC,total });
}

function recomendarEquilibrada(presupuesto: number, c: any) {
  const cpu = c.CPU[Math.floor(c.CPU.length / 2)] || c.CPU[0];
  const mobo = c.MOTHER[Math.floor(c.MOTHER.length / 2)] || c.MOTHER[0];
  const ram = c.RAM[Math.floor(c.RAM.length / 2)] || c.RAM[0];
  const sto = c.STORAGE[0];
  const gpu = c.GPU[0];
  const psu = c.PSU[0];
  const casePC = c.CASE[0];

  const total = toN(cpu)+toN(mobo)+toN(ram)+toN(sto)+toN(gpu)+toN(psu)+toN(casePC);

  if (total > presupuesto) return "❌ No alcanza para una PC equilibrada.";
  return armarRespuesta("equilibrada", { cpu,mobo,ram,sto,gpu,psu,casePC,total });
}
