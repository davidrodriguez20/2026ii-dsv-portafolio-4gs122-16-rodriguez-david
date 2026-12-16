/* tabla.js — Tabla de servicios, filtros y panel «Mi plan».
   Práctica 4 · Paso 4.1. Casi todo se COPIA de tu presupuesto.js de la
   Práctica 3; la guía dice qué copiar en cada TODO y qué cambiar. */
import { formatearPrecio } from "./formato.js";
import * as plan from "./plan.js";


// TODO 4.1a Copia aquí las ocho referencias de la tabla, los filtros y el plan:
//   tablaServicios, sinResultados, filtroCategoria, filtroEspecie, buscar,
//   listaPlan, planVacio y totalPlan.
const filtroCategoria = document.querySelector("#filtro-categoria");
const filtroEspecie = document.querySelector("#filtro-especie");
const buscar = document.querySelector("#buscar");
const tablaServicios = document.querySelector("#tabla-servicios");
const sinResultados = document.querySelector("#sin-resultados");
const listaPlan = document.querySelector("#lista-plan");
const planVacio = document.querySelector("#plan-vacio");
const totalPlan = document.querySelector("#total-plan");


let servicios = []; // privado del módulo; lo llena usarServicios()

// TODO 4.1b Copia el cuerpo de estas funciones desde tu Práctica 3.
//   Cambios: en crearFila, plan.includes(...) pasa a ser plan.contiene(...);
//   en pintarPlan, plan.map(...) pasa a ser plan.listar().map(...).
function crearCelda(texto, clase) {
   const td = document.createElement("td");
  td.textContent = texto;
  if (clase) td.className = clase;
  return td;
}

function crearFila(servicio) {
   const tr = document.createElement("tr");
  tr.append(
    crearCelda(servicio.codigo),
    crearCelda(servicio.nombre),
    crearCelda(servicio.categoria),
    crearCelda(servicio.precioPerro == null ? "—" : formatearPrecio(servicio.precioPerro),
      "precio"),
    crearCelda(servicio.precioGato == null ? "—" : formatearPrecio(servicio.precioGato),
      "precio")
  );

  const tdAccion = document.createElement("td");
  const boton = document.createElement("button");
  boton.type = "button";
  boton.dataset.codigo = servicio.codigo;

  if (plan.contiene(servicio.codigo)) {
    boton.textContent = "En el plan";
    boton.disabled = true;
  } else {
    boton.textContent = "Agregar";
  }

  tdAccion.append(boton);
  tr.append(tdAccion);
  return tr;
}

export function pintarTabla() {
   const categoria = filtroCategoria.value;
  const termino = buscar.value.trim().toLowerCase();

  const filtrados = servicios.filter((servicio) => {
    const coincideCategoria =
      categoria === "todas" || servicio.categoria === categoria;
    const coincideNombre =
      !termino || servicio.nombre.toLowerCase().includes(termino);
    return coincideCategoria && coincideNombre;
  });

  tablaServicios.replaceChildren(...filtrados.map(crearFila));
  sinResultados.hidden = filtrados.length > 0;
}

function llenarCategorias() {
   filtroCategoria.replaceChildren(filtroCategoria.options[0]);
  const categorias = [...new Set(servicios.map((s) => s.categoria))];

  categorias.forEach((cat) => {
    const opcion = document.createElement("option");
    opcion.value = cat;
    opcion.textContent = cat;
    filtroCategoria.append(opcion);
  });
}

function precioSegunEspecie(servicio) {
  const valor =
    filtroEspecie.value === "gato" ? servicio.precioGato : servicio.precioPerro;
  return Number(valor ?? 0);
}

export function pintarPlan() {
   const elegidos = plan.listar();
  planVacio.hidden = elegidos.length > 0;

  let suma = 0;
  const items = elegidos.map((codigo) => {
    const servicio = servicios.find((s) => s.codigo === codigo);
    const li = document.createElement("li");
    li.dataset.codigo = codigo;

    if (!servicio) {
      li.textContent = codigo;
      return li;
    }

    const precio = precioSegunEspecie(servicio);
    suma += precio;

    const texto = document.createElement("span");
    texto.textContent = `${servicio.nombre} — ${formatearPrecio(precio)} `;

    const botonQuitar = document.createElement("button");
    botonQuitar.type = "button";
    botonQuitar.textContent = "Quitar";

    li.append(texto, botonQuitar);
    return li;
  });

  listaPlan.replaceChildren(...items);
  totalPlan.textContent = formatearPrecio(suma);
}

// TODO 4.1c Funciones nuevas, para que solicitud.js lea el total y la especie.
export function totalTexto() {
   return totalPlan.textContent;
}

export function especie() {
   return filtroEspecie.value;
}

// TODO 4.1d usarServicios(lista): guarda la lista y pinta todo.
export function usarServicios(lista) {
  servicios = lista;
  llenarCategorias();
  pintarTabla();
  pintarPlan();
}

// TODO 4.1e iniciarTabla(): los listeners de los filtros, los dos manejadores
//   delegados y la suscripción al plan.
export function iniciarTabla() {
   filtroCategoria.addEventListener("change", pintarTabla);
  buscar.addEventListener("input", pintarTabla);
  filtroEspecie.addEventListener("change", pintarPlan);

  tablaServicios.addEventListener("click", (event) => {
    const boton = event.target.closest("button[data-codigo]");
    if (boton) plan.agregar(boton.dataset.codigo);
  });

  listaPlan.addEventListener("click", (event) => {
    const boton = event.target.closest("button");
    if (boton) plan.quitar(boton.closest("li").dataset.codigo);
  });

  plan.alCambiar(() => {
    pintarTabla();
    pintarPlan();
  });
}
