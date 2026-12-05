/* bienestar.js - Mostrar y ocultar los beneficios de cada actividad (DOM + eventos)
   Autor: Gabriel Fernando Maldonado Pérez */
document.addEventListener("DOMContentLoaded", function () {
  const botones = document.querySelectorAll(".boton-detalle");

  botones.forEach(function (boton) {
    boton.addEventListener("click", function () {
      const detalle = document.getElementById(boton.getAttribute("data-objetivo"));
      const abierto = detalle.getAttribute("data-estado") === "abierto";
      detalle.setAttribute("data-estado", abierto ? "cerrado" : "abierto");
      boton.textContent = abierto ? "Ver beneficios" : "Ocultar beneficios";
      boton.setAttribute("aria-expanded", abierto ? "false" : "true");
    });
  });
});
