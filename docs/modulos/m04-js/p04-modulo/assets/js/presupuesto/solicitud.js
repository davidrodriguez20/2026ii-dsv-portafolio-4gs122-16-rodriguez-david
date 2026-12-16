/* solicitud.js — Formulario de solicitud con validación.
   Práctica 4 · Paso 4.2. Casi todo se COPIA de tu Práctica 3. */
import * as plan from "./plan.js";
import { totalTexto, especie } from "./tabla.js";

// TODO 4.2a Copia aquí las referencias del formulario:
//   formSolicitud, resumen, los cuatro campos y el arreglo campos.
const formSolicitud = document.querySelector("#form-solicitud");
const resumen = document.querySelector("#resumen");
const { dueno, correo, mascota, fecha } = formSolicitud.elements;
const campos = [dueno, correo, mascota, fecha];


// TODO 4.2b Copia el cuerpo de estas tres funciones (sin cambios).
function mensajePara(campo) {
   if (campo.validity.valueMissing) {
    return "Este campo es obligatorio.";
  }
  if (campo.validity.tooShort) {
    return `Escribe al menos ${campo.minLength} caracteres.`;
  }
  if (campo.validity.typeMismatch && campo.type === "email") {
    return "Escribe un correo electrónico válido.";
  }
  if (campo.id === "fecha" && campo.value) {
    const hoy = new Date().toISOString().split("T")[0];
    if (campo.value < hoy) {
      return "La fecha preferida no puede ser anterior a hoy.";
    }
  }
  return "";
}

function mostrarError(campo, mensaje) {
   const errorEl = document.querySelector(`#error-${campo.id}`);
  if (errorEl) {
    errorEl.textContent = mensaje;
  }
  campo.setAttribute("aria-invalid", mensaje ? "true" : "false");
}

function revisarFecha() {
  const mensaje = mensajePara(fecha);
  mostrarError(fecha, mensaje);
  return !mensaje;
}

// TODO 4.2c Mueve DENTRO de esta función los dos listeners del formulario
//   ("input" y "submit"). Cambios: plan.length → plan.listar().length,
//   [...plan] → plan.listar(), filtroEspecie.value → especie(),
//   totalPlan.textContent → totalTexto().
export function iniciarSolicitud() {
   formSolicitud.addEventListener("input", (event) => {
    const campo = event.target;
    if (campos.includes(campo)) {
      mostrarError(campo, mensajePara(campo));
    }
  });

  formSolicitud.addEventListener("submit", (event) => {
    event.preventDefault();

    let valido = true;
    campos.forEach((campo) => {
      const mensaje = mensajePara(campo);
      mostrarError(campo, mensaje);
      if (mensaje) valido = false;
    });

    if (!revisarFecha()) {
      valido = false;
    }

    if (!valido) {
      resumen.textContent = "Revisa los campos marcados antes de enviar la solicitud.";
      return;
    }

    if (plan.listar().length === 0) {
      resumen.textContent = "Agrega al menos un servicio a tu plan antes de enviar la solicitud.";
      return;
    }

    const solicitud = {
      dueno: dueno.value.trim(),
      correo: correo.value.trim(),
      mascota: mascota.value.trim(),
      fecha: fecha.value,
      especie: especie(),
      servicios: plan.listar(),
      total: totalTexto(),
    };

    console.log("Solicitud enviada:", solicitud);
    resumen.textContent =
      `Solicitud lista para ${solicitud.mascota} (${solicitud.especie}) — ` +
      `Servicios: ${solicitud.servicios.join(", ")} — Total: ${solicitud.total}.`;
  });
}

// TODO 4.2d Exporta el botón de enviar, para que main.js lo deshabilite durante la carga:

  export const botonEnviar = formSolicitud.querySelector("button");