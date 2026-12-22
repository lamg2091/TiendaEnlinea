import { useState, useEffect, useMemo } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark, faPlus, faMinus } from "@fortawesome/free-solid-svg-icons";
import "../estilos/DetalleProductoModal.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

const extraerCampoTalla = (obj) =>
  obj?.talla ?? obj?.Talla ?? obj?.tallas ?? obj?.Tallas ?? null;

const normalizarTallas = (producto) => {
  const raw = extraerCampoTalla(producto);
  if (!raw) return [];

  let lista = raw;
  if (typeof raw === "string") {
    const limpio = raw.trim();
    if (!limpio) return [];
    try {
      const parsed = JSON.parse(limpio);
      lista = Array.isArray(parsed) ? parsed : limpio.split(",");
    } catch {
      lista = limpio.split(",");
    }
  }

  if (!Array.isArray(lista)) {
    lista = [lista];
  }

  const stockBase = typeof producto?.stock === "number" ? producto.stock : null;

  const vistos = new Set();
  const resultado = [];

  for (const item of lista) {
    if (typeof item === "string" || typeof item === "number") {
      const nombre = String(item).trim().toUpperCase();
      if (!nombre || vistos.has(nombre)) continue;
      vistos.add(nombre);
      resultado.push({ nombre, stock: stockBase });
      continue;
    }

    const nombre = String(item?.nombre ?? item?.talla ?? "")
      .trim()
      .toUpperCase();
    if (!nombre || vistos.has(nombre)) continue;
    vistos.add(nombre);
    resultado.push({
      nombre,
      stock: typeof item?.stock === "number" ? item.stock : stockBase,
    });
  }

  return resultado;
};

const DetalleProductoModal = ({
  producto,
  onCerrar,
  onAgregarAlCarrito,
}) => {
  const [detalle, setDetalle] = useState(producto);
  const [cargandoTallas, setCargandoTallas] = useState(false);
  const [tallaSeleccionada, setTallaSeleccionada] = useState("");
  const [errorTalla, setErrorTalla] = useState("");
  const [cantidad, setCantidad] = useState(1);

  useEffect(() => {
    if (!producto) return;
    setDetalle(producto);
    setCantidad(1);
    setErrorTalla("");

    const tieneTallaEnBD = Boolean(extraerCampoTalla(producto));
    if (tieneTallaEnBD || !producto.id) {
      setCargandoTallas(false);
      return;
    }

    let cancelado = false;
    setCargandoTallas(true);

    fetch(`${API_URL}/productos/${producto.id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelado && data) {
          setDetalle((prev) => ({ ...prev, ...data }));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelado) setCargandoTallas(false);
      });

    return () => {
      cancelado = true;
    };
  }, [producto]);

  const actual = detalle || producto;

  const tallasDisponibles = useMemo(() => normalizarTallas(actual), [actual]);

  const tallaActivaObj = useMemo(
    () =>
      tallasDisponibles.find((t) => t.nombre === tallaSeleccionada) || null,
    [tallasDisponibles, tallaSeleccionada]
  );

  const tieneTallaDisponible =
    tallaActivaObj !== null &&
    (tallaActivaObj.stock === null || tallaActivaObj.stock > 0);

  const stockMaximo =
    tallaActivaObj && typeof tallaActivaObj.stock === "number"
      ? Math.max(1, tallaActivaObj.stock)
      : Infinity;

  useEffect(() => {
    if (!actual) return;
    const primeraActiva =
      tallasDisponibles.find((t) => t.stock === null || t.stock > 0)?.nombre ||
      "";
    setTallaSeleccionada((prev) =>
      tallasDisponibles.some(
        (t) => t.nombre === prev && (t.stock === null || t.stock > 0)
      )
        ? prev
        : primeraActiva
    );
    setErrorTalla("");
  }, [actual?.id, tallasDisponibles]);

  useEffect(() => {
    if (cantidad > stockMaximo) {
      setCantidad(stockMaximo);
    }
  }, [cantidad, stockMaximo]);

  useEffect(() => {
    if (!producto) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onCerrar();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [producto, onCerrar]);

  if (!producto) return null;

  const manejarAgregar = () => {
    if (cargandoTallas) return;

    if (!tieneTallaDisponible) {
      setErrorTalla(
        tallasDisponibles.length === 0
          ? "Este producto no tiene talla registrada en la base de datos."
          : "Selecciona una talla con stock antes de agregar."
      );
      return;
    }

    setErrorTalla("");
    onAgregarAlCarrito(actual, tallaSeleccionada, cantidad);
    onCerrar();
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onCerrar}
      role="dialog"
      aria-modal="true"
      aria-label={`Detalle de ${actual.nombre}`}
    >
      <div className="modal-detalle" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-cerrar"
          onClick={onCerrar}
          aria-label="Cerrar detalle"
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>

        <div className="modal-detalle-grid">
          <div className="modal-detalle-imagen">
            <img
              src={actual.imagen || "/images/accesorios.jpg"}
              alt={actual.nombre}
            />
          </div>

          <div className="modal-detalle-info">
            <span className="modal-categoria">
              {actual.seccion_nombre || actual.categoria || "Catálogo"}
            </span>
            <h2>{actual.nombre}</h2>
            <p className="modal-precio">
              $ {Number(actual.precio).toLocaleString("es-CO")}
            </p>
            <p className="modal-descripcion">{actual.descripcion}</p>

            <div className="modal-bloque">
              <h3>Talla</h3>
              {cargandoTallas ? (
                <p className="modal-descripcion">Cargando tallas...</p>
              ) : tallasDisponibles.length > 0 ? (
                <div className="modal-tallas">
                  {tallasDisponibles.map(({ nombre, stock }) => {
                    const sinStock = stock !== null && stock <= 0;
                    return (
                      <button
                        type="button"
                        key={nombre}
                        disabled={sinStock}
                        aria-pressed={tallaSeleccionada === nombre}
                        className={`modal-talla-btn ${
                          tallaSeleccionada === nombre ? "activa" : ""
                        }`}
                        onClick={() => {
                          setTallaSeleccionada(nombre);
                          setErrorTalla("");
                        }}
                      >
                        {nombre}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="modal-descripcion">Sin tallas registradas</p>
              )}

              {errorTalla && (
                <p className="modal-error-talla" role="alert">
                  {errorTalla}
                </p>
              )}
            </div>

            <div className="modal-bloque">
              <h3>Cantidad</h3>
              <div className="modal-cantidad">
                <button
                  type="button"
                  onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                  disabled={cantidad <= 1}
                  aria-label="Disminuir cantidad"
                >
                  <FontAwesomeIcon icon={faMinus} />
                </button>
                <span>{cantidad}</span>
                <button
                  type="button"
                  onClick={() =>
                    setCantidad((c) => Math.min(stockMaximo, c + 1))
                  }
                  disabled={cantidad >= stockMaximo}
                  aria-label="Aumentar cantidad"
                >
                  <FontAwesomeIcon icon={faPlus} />
                </button>
              </div>
            </div>

            <button
              type="button"
              className="modal-btn-agregar"
              disabled={cargandoTallas || !tieneTallaDisponible}
              onClick={manejarAgregar}
            >
              {cargandoTallas
                ? "Verificando tallas..."
                : !tieneTallaDisponible
                ? "Sin talla disponible"
                : `Agregar al carrito — $ ${(
                    Number(actual.precio) * cantidad
                  ).toLocaleString("es-CO")}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetalleProductoModal;