import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUserCircle,
  faLock,
  faEnvelope,
  faKey,
  faEye,
} from "@fortawesome/free-solid-svg-icons";
import { useForm } from "react-hook-form";
import "../formularios/RegisterUser.css";
import Swal from "sweetalert2";

const RegistroUser = () => {
  const [showPass, setShowPass] = useState(false);
  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  const password = watch("password");

  const onSubmit = ({ confirmPassword, ...data }) => {
    console.log(data);
    Swal.fire({
      icon: "success",
      title: "¡Enviado!",
      text: "Datos enviados correctamente",
      confirmButtonColor: "#000",
    });
    reset();
  };

  return (
    <div className="container-main-register">
      <form className="container-register" onSubmit={handleSubmit(onSubmit)}>
        <fieldset>
          <FontAwesomeIcon icon={faUserCircle} className="icon-register" />
          <legend>Crear una cuenta</legend>

          <div className="group-form">
            <label htmlFor="nameUser">Nombre de usuario</label>
            <div className="input-wrapper">
              <input
                type="text"
                id="nameUser"
                placeholder="@luis2091"
                {...register("nameUser", {
                  required: "Este campo es obligatorio",
                })}
              />
              <FontAwesomeIcon icon={faUserCircle} className="icon-form" />
            </div>
            {errors.nameUser && (
              <p className="error">{errors.nameUser.message}</p>
            )}
          </div>

          <div className="group-form">
            <label htmlFor="email">Email</label>
            <div className="input-wrapper">
              <input
                type="email"
                id="email"
                placeholder="luis@gmail.com"
                {...register("email", {
                  required: "Este campo es obligatorio",
                  pattern: {
                    value:
                      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/,
                    message: "Por favor ingrese un correo válido",
                  },
                })}
              />
              <FontAwesomeIcon icon={faEnvelope} className="icon-form" />
            </div>
            {errors.email && <p className="error">{errors.email.message}</p>}
          </div>

          <div className="group-form">
            <label htmlFor="password">Contraseña</label>
            <div className="input-wrapper">
              <input
                type={showPass ? "text" : "password"}
                id="password"
                placeholder="****************"
                {...register("password", {
                  required: "Este campo es obligatorio",
                  minLength: { value: 6, message: "Mínimo 6 caracteres" },
                  deps: ["confirmPassword"],
                })}
              />
              <FontAwesomeIcon icon={faLock} className="icon-form" />
            </div>
            {errors.password && (
              <p className="error">{errors.password.message}</p>
            )}
          </div>

          <div className="group-form">
            <label htmlFor="confirmPassword">Repetir contraseña</label>
            <div className="input-wrapper">
              <input
                type={showPass ? "text" : "password"}
                id="confirmPassword"
                placeholder="****************"
                {...register("confirmPassword", {
                  required: "Este campo es obligatorio",
                  validate: (value) =>
                    value === password || "Las contraseñas no coinciden",
                })}
              />
              <FontAwesomeIcon icon={faKey} className="icon-form" />
            </div>
            {errors.confirmPassword && (
              <p className="error">{errors.confirmPassword.message}</p>
            )}
          </div>

          <div className="show-pass">
            <input
              type="checkbox"
              id="show"
              checked={showPass}
              onChange={() => setShowPass(!showPass)}
            />
            <label htmlFor="show">Mostrar contraseña</label>
          </div>

          <button type="submit" className="btn-register">
            Regístrate
          </button>

          <p className="text-fotter">&copy; MainStore</p>
        </fieldset>
      </form>
    </div>
  );
};

export default RegistroUser;
