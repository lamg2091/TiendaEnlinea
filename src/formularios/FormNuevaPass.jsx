import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faKey } from "@fortawesome/free-solid-svg-icons";
import "../formularios/NuevaPass.css";
import { useForm } from "react-hook-form";
import Swal from "sweetalert2";

const FormNuevaPass = () => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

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

  return (
    <>
      <div className="container-form-reset">
        <form
          action=""
          className="form-reset"
          onSubmit={handleSubmit(onSubmit)}
        >
          <fieldset>
            <legend>Nueva contraseña</legend>
            <FontAwesomeIcon icon={faKey} className="icon-reset" />
            <div className="reset-form">
              <div className="input-reset">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  name="email"
                  id="email"
                  placeholder="jhon@gmail.com"
                  {...register("email", {
                    required: "Este campo es obligatorio",
                    pattern: {
                      value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                      message: "Ingrese un Correo valido",
                    },
                  })}
                />
              </div>
              {errors.email && <p className="error">{errors.email.message}</p>}
            </div>
            <button type="submit" className="btn-reset">
              Enviar
            </button>
          </fieldset>
        </form>
      </div>
    </>
  );
};

export default FormNuevaPass;
