/* crud-clases-bienestar.js - CRUD de clases de bienestar con localStorage
   Validaciones 100 % con JavaScript (sin atributos de validación HTML)
   Autor: Gabriel Fernando Maldonado Pérez */
document.addEventListener("DOMContentLoaded", function () {
  const CLAVE = "culturaug_clases_bienestar";
  const formulario = document.getElementById("formulario-clase");
  const cuerpoTabla = document.getElementById("cuerpo-tabla");
  const mensajeGeneral = document.getElementById("mensaje-general");
  const botonGuardar = document.getElementById("boton-guardar");
  const botonCancelar = document.getElementById("boton-cancelar");
  const tituloFormulario = document.getElementById("titulo-formulario");
  const resumen = document.getElementById("resumen-registros");
  let idEnEdicion = null;

  /* ---------- Almacenamiento ---------- */
  function datosIniciales() {
    return [
      { id: 1, nombre: "Yoga para principiantes", instructor: "Laura Mendoza", tipo: "Yoga", fecha: "2026-12-08", hora: "08:00", cupos: 20, modalidad: "Presencial", colchoneta: true, descripcion: "Clase de yoga para todos los niveles." },
      { id: 2, nombre: "Meditación guiada", instructor: "Pablo Andrade", tipo: "Meditación", fecha: "2026-12-10", hora: "10:00", cupos: 30, modalidad: "Virtual", colchoneta: false, descripcion: "Sesión de respiración y atención plena." },
      { id: 3, nombre: "Pausas activas", instructor: "Marcela Ortiz", tipo: "Pausas activas", fecha: "2026-12-14", hora: "09:30", cupos: 40, modalidad: "Presencial", colchoneta: false, descripcion: "Ejercicios cortos de estiramiento entre clases." },
      { id: 4, nombre: "Yoga relajante", instructor: "Laura Mendoza", tipo: "Yoga", fecha: "2026-12-17", hora: "08:00", cupos: 20, modalidad: "Presencial", colchoneta: true, descripcion: "Posturas suaves para relajarse antes de los exámenes." }
    ];
  }
  function leer() {
    try {
      const guardado = localStorage.getItem(CLAVE);
      if (guardado === null) {
        const iniciales = datosIniciales();
        localStorage.setItem(CLAVE, JSON.stringify(iniciales));
        return iniciales;
      }
      return JSON.parse(guardado);
    } catch (error) {
      return [];
    }
  }
  function guardar(lista) {
    try { localStorage.setItem(CLAVE, JSON.stringify(lista)); } catch (error) { /* sin almacenamiento */ }
  }

  /* ---------- Utilidades de interfaz ---------- */
  function avisar(texto, tipo) {
    mensajeGeneral.className = "mensaje " + (tipo === "error" ? "mensaje-error" : "mensaje-exito");
    mensajeGeneral.textContent = texto;
    mensajeGeneral.style.display = "block";
  }
  function fijarError(nombre, texto) {
    const caja = document.getElementById("error-" + nombre);
    caja.textContent = texto;
    const contenedor = caja.closest(".campo");
    if (contenedor) { contenedor.classList.toggle("campo-invalido", texto !== ""); }
  }
  function valorRadio() {
    const marcado = formulario.querySelector('input[name="modalidad"]:checked');
    return marcado ? marcado.value : "";
  }
  function formatearFecha(iso) {
    const partes = iso.split("-");
    return partes[2] + "/" + partes[1] + "/" + partes[0];
  }

  /* ---------- Validaciones ---------- */
  function validar(datos) {
    const errores = {};

    if (datos.nombre === "") { errores.nombre = "Escribe el nombre de la clase."; }
    else if (datos.nombre.length < 3 || datos.nombre.length > 60) { errores.nombre = "El nombre debe tener entre 3 y 60 caracteres."; }

    if (datos.instructor === "") { errores.instructor = "Escribe el nombre del instructor."; }
    else if (datos.instructor.length < 3 || datos.instructor.length > 60) { errores.instructor = "El instructor debe tener entre 3 y 60 caracteres."; }
    else if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü ]+$/.test(datos.instructor)) { errores.instructor = "El instructor solo puede tener letras y espacios."; }

    if (datos.tipo === "") { errores.tipo = "Selecciona el tipo de actividad."; }

    if (datos.cupos === "") { errores.cupos = "Escribe los cupos disponibles."; }
    else if (!/^[0-9]+$/.test(datos.cupos)) { errores.cupos = "Los cupos deben ser un número entero (solo dígitos)."; }
    else if (Number(datos.cupos) < 1 || Number(datos.cupos) > 50) { errores.cupos = "Los cupos deben estar entre 1 y 50."; }

    if (datos.fecha === "") { errores.fecha = "Selecciona la fecha de la clase."; }
    else {
      const fecha = new Date(datos.fecha + "T00:00:00");
      if (isNaN(fecha.getTime())) { errores.fecha = "La fecha no es válida."; }
      else if (fecha.getFullYear() < 2026 || fecha.getFullYear() > 2030) { errores.fecha = "La fecha debe estar entre los años 2026 y 2030."; }
    }

    if (datos.hora === "") { errores.hora = "Selecciona la hora de inicio."; }
    else if (datos.hora < "07:00" || datos.hora > "20:00") { errores.hora = "La hora debe estar entre las 07:00 y las 20:00."; }

    if (datos.modalidad === "") { errores.modalidad = "Elige la modalidad de la clase."; }

    if (datos.descripcion === "") { errores.descripcion = "Escribe una descripción."; }
    else if (datos.descripcion.length < 10) { errores.descripcion = "La descripción debe tener al menos 10 caracteres."; }
    else if (datos.descripcion.length > 150) { errores.descripcion = "La descripción no puede superar los 150 caracteres."; }

    // No se permite repetir la misma clase en la misma fecha y hora
    if (!errores.nombre && !errores.fecha && !errores.hora) {
      const repetida = leer().some(function (c) {
        return c.id !== idEnEdicion && c.nombre.toLowerCase() === datos.nombre.toLowerCase() && c.fecha === datos.fecha && c.hora === datos.hora;
      });
      if (repetida) { errores.nombre = "Ya existe una clase con ese nombre en esa fecha y hora."; }
    }
    return errores;
  }

  function leerFormulario() {
    return {
      nombre: document.getElementById("nombre").value.trim(),
      instructor: document.getElementById("instructor").value.trim(),
      tipo: document.getElementById("tipo").value,
      cupos: document.getElementById("cupos").value.trim(),
      fecha: document.getElementById("fecha").value,
      hora: document.getElementById("hora").value,
      modalidad: valorRadio(),
      colchoneta: document.getElementById("colchoneta").checked,
      descripcion: document.getElementById("descripcion").value.trim()
    };
  }

  /* ---------- Lectura / dibujo de la tabla (READ) ---------- */
  function celda(texto) {
    const td = document.createElement("td");
    td.textContent = texto;
    return td;
  }
  function dibujarTabla() {
    const lista = leer();
    cuerpoTabla.innerHTML = "";
    if (lista.length === 0) {
      const fila = document.createElement("tr");
      const td = celda("Todavía no hay clases registradas.");
      td.colSpan = 9;
      fila.appendChild(td);
      cuerpoTabla.appendChild(fila);
    }
    lista.forEach(function (c) {
      const fila = document.createElement("tr");
      fila.appendChild(celda(c.nombre));
      fila.appendChild(celda(c.tipo));
      fila.appendChild(celda(c.instructor));
      fila.appendChild(celda(formatearFecha(c.fecha)));
      fila.appendChild(celda(c.hora));
      fila.appendChild(celda(c.cupos));
      fila.appendChild(celda(c.modalidad));
      fila.appendChild(celda(c.colchoneta ? "Sí" : "No"));

      const tdAcciones = document.createElement("td");
      tdAcciones.className = "celda-acciones";
      const editar = document.createElement("button");
      editar.type = "button";
      editar.className = "boton-secundario boton-chico";
      editar.textContent = "Editar";
      editar.addEventListener("click", function () { cargarEnFormulario(c.id); });
      const eliminar = document.createElement("button");
      eliminar.type = "button";
      eliminar.className = "boton-peligro boton-chico";
      eliminar.textContent = "Eliminar";
      eliminar.addEventListener("click", function () { eliminarRegistro(c.id); });
      tdAcciones.appendChild(editar);
      tdAcciones.appendChild(eliminar);
      fila.appendChild(tdAcciones);
      cuerpoTabla.appendChild(fila);
    });

    const total = lista.length;
    resumen.textContent = total + (total === 1 ? " clase registrada" : " clases registradas");
  }

  /* ---------- Edición y cancelación ---------- */
  function limpiarErrores() {
    ["nombre", "instructor", "tipo", "cupos", "fecha", "hora", "modalidad", "descripcion"].forEach(function (n) { fijarError(n, ""); });
  }
  function reiniciarFormulario() {
    formulario.reset();
    idEnEdicion = null;
    limpiarErrores();
    botonGuardar.textContent = "Guardar clase";
    botonCancelar.style.display = "none";
    tituloFormulario.textContent = "Nueva clase";
  }
  function cargarEnFormulario(id) {
    const registro = leer().find(function (c) { return c.id === id; });
    if (!registro) { return; }
    idEnEdicion = id;
    limpiarErrores();
    document.getElementById("nombre").value = registro.nombre;
    document.getElementById("instructor").value = registro.instructor;
    document.getElementById("tipo").value = registro.tipo;
    document.getElementById("cupos").value = registro.cupos;
    document.getElementById("fecha").value = registro.fecha;
    document.getElementById("hora").value = registro.hora;
    formulario.querySelectorAll('input[name="modalidad"]').forEach(function (radio) {
      radio.checked = radio.value === registro.modalidad;
    });
    document.getElementById("colchoneta").checked = registro.colchoneta;
    document.getElementById("descripcion").value = registro.descripcion;
    botonGuardar.textContent = "Actualizar clase";
    botonCancelar.style.display = "inline-block";
    tituloFormulario.textContent = "Editando clase";
    formulario.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------- Crear / Actualizar ---------- */
  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();
    const datos = leerFormulario();
    const errores = validar(datos);
    limpiarErrores();
    const nombresCampos = Object.keys(errores);
    nombresCampos.forEach(function (n) { fijarError(n, errores[n]); });
    if (nombresCampos.length > 0) {
      avisar("Hay " + nombresCampos.length + (nombresCampos.length === 1 ? " campo con error." : " campos con errores.") + " Corrígelos e inténtalo de nuevo.", "error");
      return;
    }
    datos.cupos = Number(datos.cupos);
    const lista = leer();
    if (idEnEdicion === null) {
      datos.id = Date.now();
      lista.push(datos);
      avisar("Clase registrada correctamente.", "exito");
    } else {
      const posicion = lista.findIndex(function (c) { return c.id === idEnEdicion; });
      datos.id = idEnEdicion;
      lista[posicion] = datos;
      avisar("Clase actualizada correctamente.", "exito");
    }
    guardar(lista);
    reiniciarFormulario();
    dibujarTabla();
  });

  botonCancelar.addEventListener("click", function () {
    reiniciarFormulario();
    avisar("Edición cancelada.", "exito");
  });

  /* ---------- Eliminar ---------- */
  function eliminarRegistro(id) {
    if (!window.confirm("¿Seguro que quieres eliminar esta clase?")) { return; }
    const lista = leer().filter(function (c) { return c.id !== id; });
    guardar(lista);
    if (idEnEdicion === id) { reiniciarFormulario(); }
    dibujarTabla();
    avisar("Clase eliminada.", "exito");
  }

  dibujarTabla();
});
