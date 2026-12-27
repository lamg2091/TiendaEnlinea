import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEnvelope,
  faLock,
  faUserCircle,
} from "@fortawesome/free-solid-svg-icons";
import { NavLink } from "react-router-dom";
import "../formularios/LoginAdmin.css";
import { useForm } from "react-hook-form";
import { useState } from "react";
import Swal from "sweetalert2";

const LoginAdmin = () => {
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const onSubmit = (data) => {
    console.log(data);
    Swal.fire({
      icon: "success",
      title: "¡Enviado!",
      text: "Datos enviados correctamente",
      confirmButtonColor: "#000",
    });
    reset();
  };
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  const VerContrasena = () => {
    setMostrarContrasena(!mostrarContrasena);
  };
  return (
    <>
      <div className="container-login-admin">
        <form
          action="#"
          method="post"
          className="container-form"
          onSubmit={handleSubmit(onSubmit)}
        >
          <fieldset>
            <FontAwesomeIcon icon={faUserCircle} className="icon-register" />
            <legend>Admin</legend>

            <div className="form-group">
              <label htmlFor="name">Email</label>
              <div className="input-group">
                <input
                  type="email"
                  name="email"
                  id="email"
                  placeholder="jhon@gmail.com"
                  {...register("email", {
                    required: "Este campo es obligatorio",
                    pattern: {
                      value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                      message: "Ingresa un correo valido",
                    },
                  })}
                />
                <FontAwesomeIcon icon={faEnvelope} className="icon-form" />
              </div>
              {errors.email && <p className="error">{errors.email.message}</p>}
            </div>
            <div className="form-group">
              <label htmlFor="name">Email</label>
              <div className="input-group">
                <input
                  type={mostrarContrasena ? "text" : "password"}
                  name="email"
                  id="email"
                  placeholder="*************"
                  {...register("password", {
                    required: "Este campo es obligatorio",
                    minLength: {
                      value: 6,
                      message: "La contraseña debe tener mas de 6 caracteres",
                    },
                  })}
                />
                <FontAwesomeIcon icon={faLock} className="icon-form" />
              </div>
              {errors.password && (
                <p className="error">{errors.password.message}</p>
              )}
            </div>
            <div className="show-password">
              <input
                type="checkbox"
                name="check"
                id="check"
                checked={mostrarContrasena}
                onClick={()=> setMostrarContrasena(!mostrarContrasena)}
              />
              <label htmlFor="check">
                Mostrar contraseña
              </label>
            </div>

            <input type="submit" value="Enviar" className="btn-form" />

            <div className="link-reset">
              <span>
                ¿Olvido su contraseña?
                <NavLink to="/nuevaPass">Crea una nueva</NavLink>
              </span>
            </div>
          </fieldset>
        </form>
      </div>
    </>
  );
};

export default LoginAdmin;
