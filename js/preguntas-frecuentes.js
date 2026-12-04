
/* =====================================
   UNIACTIVA - PREGUNTAS FRECUENTES
   Autor: Franco Ruiz Carlos
===================================== */

// Obtener los botones de las preguntas
const botonesPregunta = document.querySelectorAll(".boton-pregunta");

// Obtener el buscador
const buscador = document.getElementById("buscarPregunta");

// Obtener todas las preguntas
const preguntas = document.querySelectorAll(".pregunta");

// Mensaje cuando no hay resultados
const mensajeSinResultados = document.getElementById("sinResultados");


// FUNCIONALIDAD 1: ABRIR Y CERRAR PREGUNTAS

botonesPregunta.forEach(function(boton) {

    boton.addEventListener("click", function() {

        const respuesta = boton.nextElementSibling;
        const simbolo = boton.querySelector(".simbolo");

        // Comprobar si la respuesta está abierta
        if (respuesta.classList.contains("activa")) {

            respuesta.classList.remove("activa");
            simbolo.textContent = "+";

        } else {

            respuesta.classList.add("activa");
            simbolo.textContent = "−";

        }

    });

});


// FUNCIONALIDAD 2: BUSCADOR DE PREGUNTAS

buscador.addEventListener("input", function() {

    const texto = buscador.value.toLowerCase().trim();

    let resultados = 0;

    preguntas.forEach(function(pregunta) {

        const contenido = pregunta.textContent.toLowerCase();

        if (contenido.includes(texto)) {

            pregunta.style.display = "block";
            resultados++;

        } else {

            pregunta.style.display = "none";

        }

    });

    // Mostrar mensaje si no existen coincidencias
    if (resultados === 0) {

        mensajeSinResultados.style.display = "block";

    } else {

        mensajeSinResultados.style.display = "none";

    }

});

