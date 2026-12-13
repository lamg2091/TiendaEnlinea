import { useState, useEffect, useCallback } from "react";
import LogoEmpresa from "../assets/images/logo.png";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faShoppingCart,
  faSearch,
  faArrowAltCircleLeft,
  faArrowAltCircleRight,
} from "@fortawesome/free-solid-svg-icons";
import "../estilos/Producto.css";
import { useCarrito } from "../context/CartContext";
import Carrito from "../components/Carrito";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

const PRODUCTOS_POR_PAGINA = 6;

const CATEGORIAS = [
  { id: "vestidos", label: "Vestidos" },
  { id: "faldas", label: "Faldas" },
  { id: "blusas", label: "Blusas" },
  { id: "pantalones", label: "Pantalones" },
];

const FiltroIniciales = {
  buscar: "",
  categorias: [],
  precioMax: "",
  precioMin: "",
};

const Producto = () => {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [formFiltros, setFormFiltros] = useState(FiltroIniciales);
  const [paginaActual, setPaginaActual] = useState(1);
  const [carritoAbierto, setCarritoAbierto] = useState(false);

  const totalPaginas = Math.max(
    1,
    Math.ceil(productos.length / PRODUCTOS_POR_PAGINA)
  );
  const indiceInicio = (paginaActual - 1) * PRODUCTOS_POR_PAGINA;
  const productosPaginados = productos.slice(
    indiceInicio,
    indiceInicio + PRODUCTOS_POR_PAGINA
  );

  const paginaAnterior = () => {
    setPaginaActual((pagina) => Math.max(1, pagina - 1));
  };

  const paginaSiguiente = () => {
    setPaginaActual((pagina) => Math.min(totalPaginas, pagina + 1));
  };

  const fetchProductos = useCallback(async (filtros) => {
    setCargando(true);
    setError("");

    try {
      const params = new URLSearchParams();
      if (filtros.buscar.trim()) {
        params.append("buscar", filtros.buscar.trim());
      }

      if (filtros.categorias.length > 0) {
        params.append("categorias", filtros.categorias.join(","));
      }
      if (filtros.precioMin !== "") {
        params.append("precio_min", filtros.precioMin);
      }
      if (filtros.precioMax !== "") {
        params.append("precio_max", filtros.precioMax);
      }

      const query = params.toString();
      const url = query
        ? `${API_URL}/productos?${query}`
        : `${API_URL}/productos`;

      const respuesta = await fetch(url);
      if (!respuesta.ok) {
        const resultado = await respuesta.json().catch(() => null);
        throw new Error(resultado?.mensaje || "Error al obtener los productos");
      }

      const data = await respuesta.json();
      setProductos(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      setProductos([]);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    fetchProductos(FiltroIniciales);
  }, [fetchProductos]);

  const manejarCategoria = (e) => {
    const { value, checked } = e.target;
    setFormFiltros((prev) => ({
      ...prev,
      categorias: checked
        ? [...prev.categorias, value]
        : prev.categorias.filter((item) => item !== value),
    }));
  };

  const manejarCambioCampo = (e) => {
    const { name, value } = e.target;
    setFormFiltros((prev) => ({ ...prev, [name]: value }));
  };
  const aplicarFiltros = () => {
    const filtros = {
      ...formFiltros,
      categorias: [...formFiltros.categorias],
    };
    setPaginaActual(1);
    fetchProductos(filtros);
  };

  const limpiarFiltros = () => {
    const filtrosIniciales = {
      buscar: "",
      categorias: [],
      precioMax: "",
      precioMin: "",
    };
    setFormFiltros(filtrosIniciales);
    setPaginaActual(1);
    const filtrosActivos = {
      ...filtrosIniciales,
      categorias: [],
    };
    fetchProductos(filtrosActivos);
  };
  const { totalUnidades, agregarAlCarrito } = useCarrito();


  return (
    <>
      <div className="container-producto">
        <div className="producto">
          <header className="header">
            <img
              src={LogoEmpresa}
              alt="logo empresa"
              style={{ width: "200px", backgroundColor: "black" }}
            />
            <button
              type="button"
              className="cart"
              onClick={() => setCarritoAbierto(true)}
              aria-label={`Abrir carrito, ${totalUnidades} productos`}
            >
                <FontAwesomeIcon icon={faShoppingCart} className="icon-cart" />
                <span>{totalUnidades}</span>
            </button>
          </header>

          <main className="section-principal">
            <aside className="container-aside">
              <h2>Buscar por nombre</h2>
              <div className="filtro-nombre">
                <FontAwesomeIcon icon={faSearch} className="icon-header" />
                <input
                  type="text"
                  name="buscar"
                  id="name"
                  placeholder="Buscar...."
                  value={formFiltros.buscar}
                  onChange={manejarCambioCampo}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      aplicarFiltros();
                    }
                  }}
                />
              </div>
              <h2 className="header-categoria">Categoría</h2>
              {CATEGORIAS.map((cat) => (
                <div className="input-categoria" key={cat.id}>
                <input type="checkbox"
                   name={cat.id}
                   id={cat.id}
                   value={cat.id}
                   checked={formFiltros.categorias.includes(cat.id)}
                   onChange={manejarCategoria}
                  />
                <label htmlFor={cat.id}>{cat.label}</label>
              </div>
              ))}
             
              <div className="talla-producto">
                <h2>Talla</h2>
                <div className="tallas">
                  <span>sx</span>
                  <span>s</span>
                  <span>m</span>
                  <span>l</span>
                  <span>lx</span>
                </div>
              </div>

              <div className="container-precio">
                <h2>Precio</h2>
                <div className="precio">
                  <div className="input-precio">
                    <label htmlFor="precioMax">Precio maximo</label>
                    <input
                      type="number"
                      name="precioMax"
                      id="precioMax"
                      placeholder="$"
                      value={formFiltros.precioMax}
                      onChange={manejarCambioCampo}
                    />
                  </div>
                  <div className="input-precio">
                    <label htmlFor="precioMax">Precio minimo</label>
                    <input
                      type="number"
                      name="precioMin"
                      id="precioMin"
                      placeholder="$"
                      value={formFiltros.precioMin}
                      onChange={manejarCambioCampo}
                    />
                  </div>
                </div>
              </div>

              <div className="btn-function">
                <input type="button"
                 value="Aplicar filtro"
                 onClick={aplicarFiltros}
                 />
                <input type="button"
                 value="Limpiar filtro"
                 onClick={limpiarFiltros}
                 />
              </div>
            </aside>

            <section className="container-producto">
              <h1 className="title-producto">Catalogo</h1>

              {cargando && <p>Cargando productos...</p>}
              {!cargando && error && <p>{error}</p>}
              {!cargando && !error && productos.length === 0 && (
                <p>No hay producto que conincida con el filtro</p>
              )}

              <div className="grid-producto">
                {!cargando && 
                 !error && 
                 productosPaginados.map((producto)=> (
                  <article className="card-producto" key={producto.id}>
                    <img src={producto.imagen || '/images/accesorios.jpg'} alt={producto.nombre} />
                    <h2>{producto.nombre}</h2>
                    <p className="descripcion">{producto.descripcion}</p>
                    <p>$ {Number(producto.precio).toLocaleString('es-CO')}</p>
                    <button
                      type="button"
                      onClick={() => agregarAlCarrito(producto)}
                    >
                      Agregar al carrito
                    </button>
                  </article>
                 ))}
              </div>

               {!cargando && !error && productos.length > 0 && (
                <div className="container-paginacion">
                  <button
                    type="button"
                    className="boton-paginacion"
                    onClick={paginaAnterior}
                    disabled={paginaActual === 1}
                    aria-label="Página anterior"
                  >
                    <FontAwesomeIcon
                      icon={faArrowAltCircleLeft}
                      className="icon-paginacion"
                    />
                  </button>
                  <p>
                    Página {paginaActual} de {totalPaginas}
                  </p>
                  <button
                    type="button"
                    className="boton-paginacion"
                    onClick={paginaSiguiente}
                    disabled={paginaActual === totalPaginas}
                    aria-label="Página siguiente"
                  >
                    <FontAwesomeIcon
                      icon={faArrowAltCircleRight}
                      className="icon-paginacion"
                    />
                  </button>
                </div>
              )}
            </section>
          </main>
        </div>
      </div>
      <Carrito
        Abierto={carritoAbierto}
        onCerrar={() => setCarritoAbierto(false)}
      />
    </>
  );
};

export default Producto;
