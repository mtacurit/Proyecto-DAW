

/* ==========================================
   UNIACTIVA - CRUD DE INSCRIPCIONES
   Autor: Franco Ruiz Carlos
   Funciones: Crear, Leer, Actualizar y Eliminar
========================================== */

// ==========================================
// 1. OBTENER ELEMENTOS DEL HTML
// ==========================================

const formulario = document.getElementById("formularioInscripcion");

const tabla = document.getElementById("tablaInscripciones");

const totalInscripciones = document.getElementById("totalInscripciones");

const mensajeError = document.getElementById("mensajeError");

const mensajeExito = document.getElementById("mensajeExito");

const tituloFormulario = document.getElementById("tituloFormulario");

const botonGuardar = document.getElementById("btnGuardar");

const botonCancelar = document.getElementById("btnCancelar");


// ==========================================
// 2. OBTENER DATOS DEL FORMULARIO
// ==========================================

const nombres = document.getElementById("nombres");

const apellidos = document.getElementById("apellidos");

const correo = document.getElementById("correo");

const carrera = document.getElementById("carrera");

const actividad = document.getElementById("actividad");

const fecha = document.getElementById("fecha");

const condiciones = document.getElementById("condiciones");


// ==========================================
// 3. VARIABLES DEL SISTEMA
// ==========================================

// Recuperar registros almacenados
let inscripciones = JSON.parse(
    localStorage.getItem("inscripcionesUniActiva")
) || [];

// Identifica si estamos editando un registro
let idEdicion = null;


// ==========================================
// 4. FUNCIONES PARA MOSTRAR MENSAJES
// ==========================================

function mostrarError(mensaje) {

    mensajeError.textContent = mensaje;
    mensajeError.style.display = "block";

    mensajeExito.style.display = "none";

}


function mostrarExito(mensaje) {

    mensajeExito.textContent = mensaje;
    mensajeExito.style.display = "block";

    mensajeError.style.display = "none";

}


// ==========================================
// 5. GUARDAR EN LOCALSTORAGE
// ==========================================

function guardarEnLocalStorage() {

    localStorage.setItem(
        "inscripcionesUniActiva",
        JSON.stringify(inscripciones)
    );

}


// ==========================================
// 6. OBTENER GÉNERO SELECCIONADO
// ==========================================

function obtenerGenero() {

    const seleccionado = document.querySelector(
        'input[name="genero"]:checked'
    );

    return seleccionado ? seleccionado.value : "";

}


// ==========================================
// 7. VALIDAR FORMULARIO CON JAVASCRIPT
// ==========================================

function validarFormulario() {

    const genero = obtenerGenero();

    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const nombreValido = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/;

    // Validar campos vacíos
    if (
        nombres.value.trim() === "" ||
        apellidos.value.trim() === "" ||
        correo.value.trim() === "" ||
        carrera.value === "" ||
        actividad.value === "" ||
        fecha.value === "" ||
        genero === ""
    ) {

        mostrarError("Todos los campos deben ser completados.");
        return false;

    }

    // Validar nombres
    if (!nombreValido.test(nombres.value.trim())) {

        mostrarError("Ingrese nombres válidos, sin números.");
        nombres.focus();
        return false;

    }

    // Validar apellidos
    if (!nombreValido.test(apellidos.value.trim())) {

        mostrarError("Ingrese apellidos válidos, sin números.");
        apellidos.focus();
        return false;

    }

    // Validar correo electrónico
    if (!correoValido.test(correo.value.trim())) {

        mostrarError("Ingrese un correo electrónico válido.");
        correo.focus();
        return false;

    }

    // Validar fecha
    const fechaSeleccionada = new Date(fecha.value + "T00:00:00");

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    if (Number.isNaN(fechaSeleccionada.getTime())) {

        mostrarError("La fecha ingresada no es válida.");
        fecha.focus();
        return false;

    }

    if (fechaSeleccionada > hoy) {

        mostrarError("La fecha de inscripción no puede ser futura.");
        fecha.focus();
        return false;

    }

    // Validar aceptación de condiciones
    if (!condiciones.checked) {

        mostrarError("Debe aceptar las condiciones de participación.");
        return false;

    }

    // Evitar inscripciones duplicadas del mismo estudiante
    // en la misma actividad
    const duplicado = inscripciones.some(function(registro) {

        return (
            registro.correo.toLowerCase() === correo.value.trim().toLowerCase() &&
            registro.actividad === actividad.value &&
            registro.id !== idEdicion
        );

    });

    if (duplicado) {

        mostrarError(
            "Este estudiante ya tiene una inscripción registrada para esa actividad."
        );

        return false;

    }

    return true;

}


// ==========================================
// 8. CREAR Y ACTUALIZAR REGISTROS
// ==========================================

formulario.addEventListener("submit", function(evento) {

    // Evitar el envío automático del formulario
    evento.preventDefault();

    // Ejecutar las validaciones
    if (!validarFormulario()) {

        return;

    }

    // Crear objeto con los datos
    const registro = {

        id: idEdicion !== null ? idEdicion : Date.now(),

        nombres: nombres.value.trim(),

        apellidos: apellidos.value.trim(),

        correo: correo.value.trim(),

        carrera: carrera.value,

        actividad: actividad.value,

        fecha: fecha.value,

        genero: obtenerGenero(),

        condiciones: condiciones.checked

    };


    // Si existe un ID, actualizar el registro
    if (idEdicion !== null) {

        const posicion = inscripciones.findIndex(function(item) {

            return item.id === idEdicion;

        });

        if (posicion !== -1) {

            inscripciones[posicion] = registro;

        }

        mostrarExito("La inscripción fue actualizada correctamente.");

    } else {

        // Si no existe un ID, crear un nuevo registro
        inscripciones.push(registro);

        mostrarExito("La inscripción fue registrada correctamente.");

    }

    // Guardar cambios
    guardarEnLocalStorage();

    // Actualizar tabla
    mostrarInscripciones();

    // Limpiar formulario
    limpiarFormulario();

});


// ==========================================
// 9. MOSTRAR REGISTROS EN LA TABLA
// ==========================================

function mostrarInscripciones() {

    // Limpiar contenido anterior
    tabla.replaceChildren();

    // Actualizar total
    totalInscripciones.textContent = inscripciones.length;

    // Mostrar mensaje si no existen registros
    if (inscripciones.length === 0) {

        const fila = document.createElement("tr");

        const celda = document.createElement("td");

        celda.colSpan = 7;

        celda.textContent = "No existen inscripciones registradas.";

        celda.style.textAlign = "center";

        fila.appendChild(celda);

        tabla.appendChild(fila);

        return;

    }

    // Recorrer los registros
    inscripciones.forEach(function(registro) {

        const fila = document.createElement("tr");

        // Crear celdas con los datos
        const datos = [

            registro.nombres + " " + registro.apellidos,

            registro.correo,

            registro.carrera,

            registro.actividad,

            registro.fecha,

            registro.genero

        ];

        datos.forEach(function(dato) {

            const celda = document.createElement("td");

            celda.textContent = dato;

            fila.appendChild(celda);

        });


        // Crear celda de acciones
        const celdaAcciones = document.createElement("td");


        // Botón editar
        const botonEditar = document.createElement("button");

        botonEditar.textContent = "Editar";

        botonEditar.className = "boton boton-editar";

        botonEditar.type = "button";

        botonEditar.addEventListener("click", function() {

            editarInscripcion(registro.id);

        });


        // Botón eliminar
        const botonEliminar = document.createElement("button");

        botonEliminar.textContent = "Eliminar";

        botonEliminar.className = "boton boton-eliminar";

        botonEliminar.type = "button";

        botonEliminar.addEventListener("click", function() {

            eliminarInscripcion(registro.id);

        });


        celdaAcciones.appendChild(botonEditar);

        celdaAcciones.appendChild(botonEliminar);

        fila.appendChild(celdaAcciones);

        tabla.appendChild(fila);

    });

}


// ==========================================
// 10. EDITAR UNA INSCRIPCIÓN
// ==========================================

function editarInscripcion(id) {

    const registro = inscripciones.find(function(item) {

        return item.id === id;

    });

    if (!registro) {

        mostrarError("No se encontró la inscripción seleccionada.");

        return;

    }

    // Cargar datos en el formulario
    nombres.value = registro.nombres;

    apellidos.value = registro.apellidos;

    correo.value = registro.correo;

    carrera.value = registro.carrera;

    actividad.value = registro.actividad;

    fecha.value = registro.fecha;

    condiciones.checked = registro.condiciones;

    // Seleccionar género
    const radioGenero = document.querySelector(
        'input[name="genero"][value="' + registro.genero + '"]'
    );

    if (radioGenero) {

        radioGenero.checked = true;

    }

    // Activar modo edición
    idEdicion = id;

    tituloFormulario.textContent = "Actualizar inscripción";

    botonGuardar.textContent = "Guardar cambios";

    botonCancelar.style.display = "inline-block";

    mensajeError.style.display = "none";

    mensajeExito.style.display = "none";

    // Llevar al formulario
    formulario.scrollIntoView({

        behavior: "smooth",

        block: "start"

    });

}


// ==========================================
// 11. ELIMINAR UNA INSCRIPCIÓN
// ==========================================

function eliminarInscripcion(id) {

    const confirmar = window.confirm(
        "¿Está seguro de eliminar esta inscripción?"
    );

    if (!confirmar) {

        return;

    }

    inscripciones = inscripciones.filter(function(registro) {

        return registro.id !== id;

    });

    guardarEnLocalStorage();

    mostrarInscripciones();

    // Si se elimina el registro que se estaba editando
    if (idEdicion === id) {

        limpiarFormulario();

    }

    mostrarExito("La inscripción fue eliminada correctamente.");

}


// ==========================================
// 12. LIMPIAR FORMULARIO
// ==========================================

function limpiarFormulario() {

    formulario.reset();

    idEdicion = null;

    tituloFormulario.textContent = "Registrar nueva inscripción";

    botonGuardar.textContent = "Registrar inscripción";

    botonCancelar.style.display = "none";

}


// ==========================================
// 13. CANCELAR EDICIÓN
// ==========================================

botonCancelar.addEventListener("click", function() {

    limpiarFormulario();

    mensajeError.style.display = "none";

    mensajeExito.style.display = "none";

});


// ==========================================
// 14. CARGAR DATOS AL INICIAR
// ==========================================

mostrarInscripciones();
