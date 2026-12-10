import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

// Catálogo de demostración: todavía no está conectado a MySQL.
const productos = [
  { id: 1, nombre: 'Bicicleta GW', categoria: 'Ciclismo', precio: 1200000, stock: 10, icono: '🚴' },
  { id: 2, nombre: 'Casco MTB', categoria: 'Ciclismo', precio: 250000, stock: 8, icono: '⛑️' },
  { id: 3, nombre: 'Guantes deportivos', categoria: 'Accesorios', precio: 50000, stock: 20, icono: '🧤' },
  { id: 4, nombre: 'Balón de fútbol', categoria: 'Fútbol', precio: 90000, stock: 12, icono: '⚽' }
];
const moneda = valor => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(valor);
function leerCarrito() {
  try {
    const datos = JSON.parse(localStorage.getItem('tienda-carrito') || '{}');
    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) return {};
    return Object.fromEntries(Object.entries(datos).filter(([id, cantidad]) => productos.some(p => String(p.id) === id) && Number.isInteger(cantidad) && cantidad > 0));
  } catch { return {}; }
}
function App() {
  const [carrito, setCarrito] = useState(leerCarrito);
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('Todas');
  const [mensaje, setMensaje] = useState('');
  const [vista, setVista] = useState('catalogo');
  function guardar(nuevo) { setCarrito(nuevo); localStorage.setItem('tienda-carrito', JSON.stringify(nuevo)); }
  function agregar(producto) {
    const actual = carrito[producto.id] || 0;
    if (actual >= producto.stock) { setMensaje('No hay más unidades disponibles.'); return; }
    guardar({ ...carrito, [producto.id]: actual + 1 });
    setMensaje(`${producto.nombre} agregado al carrito.`);
  }
  function cambiarCantidad(producto, cambio) {
    const cantidad = Math.max(0, Math.min(producto.stock, (carrito[producto.id] || 0) + cambio));
    const nuevo = { ...carrito };
    if (cantidad === 0) delete nuevo[producto.id]; else nuevo[producto.id] = cantidad;
    guardar(nuevo);
  }
  const seleccionados = productos.filter(p => carrito[p.id]);
  const total = seleccionados.reduce((suma, p) => suma + p.precio * carrito[p.id], 0);
  const unidades = seleccionados.reduce((suma, p) => suma + carrito[p.id], 0);
  const visibles = productos.filter(p => (categoria === 'Todas' || p.categoria === categoria) && p.nombre.toLowerCase().includes(busqueda.toLowerCase()));
  function finalizar() {
    if (!unidades) { setMensaje('Agrega un producto antes de finalizar.'); return; }
    guardar({}); setVista('confirmacion'); setMensaje(`Pedido de demostración confirmado por ${moneda(total)}. No se realizó ningún pago real.`);
  }
  return <>
    <header><div className="cabecera"><h1>🏆 Tienda Deportiva Online</h1><nav aria-label="Navegación principal"><button onClick={() => setVista('catalogo')}>Catálogo</button><button onClick={() => setVista('carrito')}>Carrito ({unidades})</button></nav></div></header>
    <main>
      <p className="aviso">Prototipo académico: productos de ejemplo, sin registro de pedidos ni pagos reales.</p>
      {mensaje && <p className="mensaje" role="status">{mensaje}</p>}
      {vista === 'catalogo' && <section aria-labelledby="titulo-catalogo"><h2 id="titulo-catalogo">Catálogo deportivo</h2><div className="filtros"><label>Buscar producto <input value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Ej. bicicleta" /></label><label>Categoría <select value={categoria} onChange={e => setCategoria(e.target.value)}>{['Todas', 'Ciclismo', 'Fútbol', 'Accesorios'].map(c => <option key={c}>{c}</option>)}</select></label></div><div className="cuadricula">{visibles.map(p => <article className="tarjeta" key={p.id}><div className="icono" aria-hidden="true">{p.icono}</div><h3>{p.nombre}</h3><p>{p.categoria}</p><strong>{moneda(p.precio)}</strong><p>Disponibles: {p.stock}</p><button onClick={() => agregar(p)} disabled={(carrito[p.id] || 0) >= p.stock}>Agregar al carrito</button></article>)}</div>{!visibles.length && <p>No hay productos con esos filtros.</p>}</section>}
      {vista === 'carrito' && <section aria-labelledby="titulo-carrito"><h2 id="titulo-carrito">Carrito de compras</h2>{!seleccionados.length ? <p>Tu carrito está vacío.</p> : <><ul className="lista">{seleccionados.map(p => <li key={p.id}><div><strong>{p.nombre}</strong><p>{moneda(p.precio)} por unidad</p></div><div className="cantidad"><button aria-label={`Quitar una unidad de ${p.nombre}`} onClick={() => cambiarCantidad(p, -1)}>−</button><span>{carrito[p.id]}</span><button aria-label={`Agregar una unidad de ${p.nombre}`} onClick={() => cambiarCantidad(p, 1)} disabled={carrito[p.id] >= p.stock}>+</button></div><strong>{moneda(p.precio * carrito[p.id])}</strong></li>)}</ul><h3>Total: {moneda(total)}</h3><button onClick={finalizar}>Finalizar pedido de prueba</button></>}<button className="secundario" onClick={() => setVista('catalogo')}>Seguir comprando</button></section>}
      {vista === 'confirmacion' && <section><h2>✅ Confirmación de demostración</h2><p>El carrito se vació para simular el final de una compra. No se enviaron datos a ningún servidor.</p><button onClick={() => {setVista('catalogo');setMensaje('');}}>Volver al catálogo</button></section>}
    </main><footer>Proyecto formativo ADSO · Tienda Deportiva Online · React</footer>
  </>;
}
createRoot(document.getElementById('root')).render(<App />);
