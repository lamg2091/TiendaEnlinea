import { useCarrito } from "../context/CartContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMinus,
  faPlus,
  faShoppingCart,
  faTimes,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import "../estilos/Carrito.css";
import Swal from "sweetalert2";

const Carrito = ({ Abierto, onCerrar }) => {
  const {
    carrito,
    cambiarCantidad,
    eliminarDelCarrito,
    vaciarCarrito,
    totalUnidades,
    totalPrecio,
  } = useCarrito();

  if (!Abierto) return null;

  const finalizarCompra = () => {
    if (carrito.length === 0) return;

    Swal.fire({
      title: "Compra procesada",
      text: `Compra procesada por $ ${totalPrecio.toLocaleString("es-CO")}`,
      icon: "success",
    });
    vaciarCarrito();
    onCerrar();
  };

  return (
    <div
      className="carrito-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) onCerrar();
      }}
    >
      <aside
        className="carrito"
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
      >
        <div className="header-carrito">
          <h2>
            Tu carrito ({totalUnidades})
            <FontAwesomeIcon icon={faShoppingCart} />
          </h2>
          <button
            type="button"
            className="cerrar-carrito"
            onClick={onCerrar}
            aria-label="Cerrar carrito"
          >
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        {carrito.length === 0 ? (
          <p className="carrito-vacio">Tu carrito está vacío.</p>
        ) : (
          <>
            <ul className="lista-carrito">
              {carrito.map((item) => (
                <li className="item-carrito" key={item.id}>
                  <img
                    src={item.imagen || "/images/accesorios.jpg"}
                    alt={item.nombre}
                  />
                  <div className="detalle-carrito">
                    <h3>{item.nombre}</h3>
                    {item.talla && <p>Talla: {item.talla}</p>}
                    <p>
                      ${Number(item.precio).toLocaleString("es-CO")}
                    </p>
                    <div className="controles-cantidad">
                      <button
                        type="button"
                        onClick={() => cambiarCantidad(item.id, -1)}
                        aria-label={`Quitar una unidad de ${item.nombre}`}
                      >
                        <FontAwesomeIcon icon={faMinus} />
                      </button>
                      <span>{item.cantidad}</span>
                      <button
                        type="button"
                        onClick={() => cambiarCantidad(item.id, 1)}
                        aria-label={`Agregar una unidad de ${item.nombre}`}
                      >
                        <FontAwesomeIcon icon={faPlus} />
                      </button>
                      <button
                        type="button"
                        onClick={() => eliminarDelCarrito(item.id)}
                        aria-label={`Eliminar ${item.nombre} del carrito`}
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
                    </div>
                  </div>
                  <strong>
                    $
                    {(Number(item.precio) * item.cantidad).toLocaleString(
                      "es-CO"
                    )}
                  </strong>
                </li>
              ))}
            </ul>

            <div className="resumen-carrito">
              <strong>
                Total: ${Number(totalPrecio).toLocaleString("es-CO")}
              </strong>
              <button type="button" onClick={finalizarCompra}>
                Finalizar compra
              </button>
              <button type="button" onClick={vaciarCarrito}>
                Vaciar carrito
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
};

export default Carrito