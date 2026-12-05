/* calendario.js - Calendario del mes con las clases de bienestar (DOM + eventos)
   Lee las clases guardadas en localStorage por crudClasesBienestar.html
   Autor: Gabriel Fernando Maldonado Pérez */
document.addEventListener("DOMContentLoaded", function () {
  const CLAVE = "culturaug_clases_bienestar";
  const NOMBRES_MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
  const NOMBRES_DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

  const calendario = document.getElementById("calendario");
  const tituloMes = document.getElementById("titulo-mes");
  const detalleDia = document.getElementById("detalle-dia");
  const listaProximas = document.getElementById("lista-proximas");

  const hoy = new Date();
  let mesActual = hoy.getMonth();
  let anioActual = hoy.getFullYear();

  /* ---------- Datos ---------- */
  function datosIniciales() {
    return [
      { id: 1, nombre: "Yoga para principiantes", instructor: "Laura Mendoza", tipo: "Yoga", fecha: "2026-12-08", hora: "08:00", cupos: 20, modalidad: "Presencial", colchoneta: true, descripcion: "Clase de yoga para todos los niveles." },
      { id: 2, nombre: "Meditación guiada", instructor: "Pablo Andrade", tipo: "Meditación", fecha: "2026-12-10", hora: "10:00", cupos: 30, modalidad: "Virtual", colchoneta: false, descripcion: "Sesión de respiración y atención plena." },
      { id: 3, nombre: "Pausas activas", instructor: "Marcela Ortiz", tipo: "Pausas activas", fecha: "2026-12-14", hora: "09:30", cupos: 40, modalidad: "Presencial", colchoneta: false, descripcion: "Ejercicios cortos de estiramiento entre clases." },
      { id: 4, nombre: "Yoga relajante", instructor: "Laura Mendoza", tipo: "Yoga", fecha: "2026-12-17", hora: "08:00", cupos: 20, modalidad: "Presencial", colchoneta: true, descripcion: "Posturas suaves para relajarse antes de los exámenes." }
    ];
  }
  function leerClases() {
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

  /* ---------- Utilidades ---------- */
  function dosDigitos(n) { return String(n).padStart(2, "0"); }
  function textoFecha(anio, mes, dia) { return anio + "-" + dosDigitos(mes + 1) + "-" + dosDigitos(dia); }
  function formatearFecha(iso) {
    const partes = iso.split("-");
    return partes[2] + "/" + partes[1] + "/" + partes[0];
  }
  function clasesDelDia(fecha) {
    return leerClases()
      .filter(function (c) { return c.fecha === fecha; })
      .sort(function (a, b) { return a.hora.localeCompare(b.hora); });
  }

  /* ---------- Dibujar el calendario ---------- */
  function dibujarCalendario() {
    calendario.innerHTML = "";
    tituloMes.textContent = NOMBRES_MESES[mesActual] + " " + anioActual;

    NOMBRES_DIAS.forEach(function (nombre) {
      const div = document.createElement("div");
      div.className = "cal-nombre-dia";
      div.textContent = nombre;
      calendario.appendChild(div);
    });

    // getDay(): domingo = 0. Se ajusta para que la semana empiece en lunes
    const primerDia = (new Date(anioActual, mesActual, 1).getDay() + 6) % 7;
    const totalDias = new Date(anioActual, mesActual + 1, 0).getDate();
    const todasLasClases = leerClases();

    for (let i = 0; i < primerDia; i++) {
      const vacia = document.createElement("div");
      vacia.className = "cal-celda cal-vacia";
      calendario.appendChild(vacia);
    }

    for (let dia = 1; dia <= totalDias; dia++) {
      const fecha = textoFecha(anioActual, mesActual, dia);
      const celda = document.createElement("div");
      celda.className = "cal-celda";
      celda.setAttribute("data-fecha", fecha);

      if (dia === hoy.getDate() && mesActual === hoy.getMonth() && anioActual === hoy.getFullYear()) {
        celda.classList.add("cal-hoy");
      }

      const numero = document.createElement("span");
      numero.className = "cal-numero";
      numero.textContent = dia;
      celda.appendChild(numero);

      todasLasClases
        .filter(function (c) { return c.fecha === fecha; })
        .forEach(function (c) {
          const evento = document.createElement("span");
          evento.className = "cal-evento";
          evento.textContent = c.hora + " " + c.nombre;
          celda.appendChild(evento);
        });

      celda.addEventListener("click", function () { mostrarDia(fecha, celda); });
      calendario.appendChild(celda);
    }
  }

  /* ---------- Detalle del día seleccionado ---------- */
  function mostrarDia(fecha, celda) {
    const anterior = calendario.querySelector(".cal-seleccionada");
    if (anterior) { anterior.classList.remove("cal-seleccionada"); }
    celda.classList.add("cal-seleccionada");

    const clases = clasesDelDia(fecha);
    if (clases.length === 0) {
      detalleDia.textContent = formatearFecha(fecha) + ": no hay clases registradas.";
      return;
    }
    const partes = clases.map(function (c) {
      return c.hora + " - " + c.nombre + " (" + c.tipo + ", " + c.modalidad + ", instructor: " + c.instructor + ")";
    });
    detalleDia.textContent = formatearFecha(fecha) + ": " + partes.join(" | ");
  }

  /* ---------- Cambiar de mes ---------- */
  document.getElementById("boton-anterior").addEventListener("click", function () {
    mesActual--;
    if (mesActual < 0) { mesActual = 11; anioActual--; }
    dibujarCalendario();
  });
  document.getElementById("boton-siguiente").addEventListener("click", function () {
    mesActual++;
    if (mesActual > 11) { mesActual = 0; anioActual++; }
    dibujarCalendario();
  });

  /* ---------- Próximas fechas ---------- */
  function dibujarProximas() {
    const hoyTexto = textoFecha(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    const futuras = leerClases()
      .filter(function (c) { return c.fecha >= hoyTexto; })
      .sort(function (a, b) { return (a.fecha + a.hora).localeCompare(b.fecha + b.hora); });

    listaProximas.innerHTML = "";
    if (futuras.length === 0) {
      const li = document.createElement("li");
      li.textContent = "No hay clases próximas registradas.";
      listaProximas.appendChild(li);
      return;
    }
    futuras.slice(0, 8).forEach(function (c) {
      const li = document.createElement("li");
      li.textContent = formatearFecha(c.fecha) + " a las " + c.hora + " - " + c.nombre + " (" + c.tipo + ")";
      listaProximas.appendChild(li);
    });
  }

  dibujarCalendario();
  dibujarProximas();
});
