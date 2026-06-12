// ---- Utilidades de fecha ----
function pad(n) { return String(n).padStart(2, "0"); }
function dateToStr(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function strToDate(s) { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }
function addDays(d, n) { const r = new Date(d); r.setDate(r.getDate() + n); return r; }
function formatLarga(d) {
  return d.toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" });
}

const HOY = new Date();
HOY.setHours(0, 0, 0, 0);
const INICIO = strToDate(FECHA_INICIO);
const DIAS_NOMBRES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const DIAS_CORTOS = ["D", "L", "M", "X", "J", "V", "S"];

// ---- Estado ----
let logs = loadData("gym_logs2", {}); // { "2026-06-22": { asistio, calentamiento, ejercicios: {id: {sets:[{kg}]}} } }
let fechaSeleccionada = null;

// ---- Info de un día del programa según su fecha ----
function getInfoDia(date) {
  const diffDays = Math.floor((date - INICIO) / 86400000);
  const semana = Math.floor(diffDays / 7) + 1;
  const dow = date.getDay();
  const dia = DIAS.find((d) => d.diaSemana === dow);
  return { diffDays, semana, dia, dentroDelPrograma: diffDays >= 0 && semana <= SEMANAS_MESOCICLO };
}

function getPeriodizacion(semana) {
  if (semana < 1) return PERIODIZACION[0];
  if (semana > SEMANAS_MESOCICLO) return PERIODIZACION[SEMANAS_MESOCICLO - 1];
  return PERIODIZACION[semana - 1];
}

// ---- Tabs ----
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
    if (btn.dataset.tab === "calendario") renderCalendario();
    if (btn.dataset.tab === "rutina") renderRutinaCompleta();
    if (btn.dataset.tab === "historial") renderHistorial();
    if (btn.dataset.tab === "hoy") renderHoy();
  });
});

// ---- Import/Export ----
document.getElementById("importFile").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  importAllData(file, (ok) => {
    if (ok) {
      logs = loadData("gym_logs2", {});
      renderHoy();
      renderCalendario();
      renderHistorial();
      alert("Backup importado correctamente");
    } else {
      alert("Error al importar el archivo");
    }
  });
});

// ---- TAB HOY ----
function renderHoy() {
  const card = document.getElementById("hoy-card");
  const info = getInfoDia(HOY);

  if (HOY < INICIO) {
    const dias = Math.floor((INICIO - HOY) / 86400000);
    card.innerHTML = `
      <h2>👋 ¡Listo para arrancar!</h2>
      <p>Tu plan empieza el <strong>${formatLarga(INICIO)}</strong> (en ${dias} día${dias === 1 ? "" : "s"}).</p>
      <p style="color:var(--muted)">Mientras tanto, revisá la pestaña "Rutina completa" para conocer los ejercicios.</p>
    `;
    document.getElementById("dia-detalle").innerHTML = "";
    return;
  }

  if (info.semana > SEMANAS_MESOCICLO) {
    card.innerHTML = `
      <h2>🎉 ¡Mesociclo 1 completado!</h2>
      <p>Llegaste al final de las 8 semanas. Es momento de rotar los ejercicios para el Mesociclo 2 (semanas 9-16), como indica el plan.</p>
      <p>Mirá el calendario para repasar tu historial de estas 8 semanas.</p>
    `;
    document.getElementById("dia-detalle").innerHTML = "";
    return;
  }

  const periodo = getPeriodizacion(info.semana);

  if (!info.dia) {
    // Día de descanso: buscar próximo día de entreno
    let next = addDays(HOY, 1);
    let nextInfo = getInfoDia(next);
    let i = 0;
    while (!nextInfo.dia && i < 10) {
      next = addDays(next, 1);
      nextInfo = getInfoDia(next);
      i++;
    }
    card.innerHTML = `
      <h2>😌 Hoy es día de descanso</h2>
      <p>Semana ${info.semana}/8 · ${periodo.tipo} · RIR ${periodo.rir}</p>
      <p style="color:var(--muted)">Próxima sesión: <strong>${nextInfo.dia ? nextInfo.dia.nombre : "-"}</strong> el ${formatLarga(next)}.</p>
    `;
    document.getElementById("dia-detalle").innerHTML = "";
    return;
  }

  const fechaStr = dateToStr(HOY);
  const log = logs[fechaStr];
  const estado = log ? (log.asistio ? "✅ Completado" : "❌ Marcado como ausente") : "⏳ Pendiente";

  card.innerHTML = `
    <h2>Hoy: ${info.dia.nombre}${info.dia.opcional ? " (opcional)" : ""}</h2>
    <p>Semana ${info.semana}/8 · ${periodo.tipo} · RIR objetivo: ${periodo.rir} · Volumen: ${periodo.volumen}</p>
    <p style="color:var(--muted)">Foco: ${periodo.foco}</p>
    <p>Estado: ${estado}</p>
    <button onclick="abrirDia('${fechaStr}')">${log ? "Editar registro de hoy" : "Registrar entrenamiento de hoy"}</button>
  `;
  document.getElementById("dia-detalle").innerHTML = "";
}

// ---- TAB CALENDARIO ----
function renderCalendario() {
  const cont = document.getElementById("calendario");
  cont.innerHTML = "";

  for (let semana = 1; semana <= SEMANAS_MESOCICLO; semana++) {
    const periodo = getPeriodizacion(semana);
    const card = document.createElement("div");
    card.className = "card";
    card.style.marginBottom = "12px";

    const lunes = addDays(INICIO, (semana - 1) * 7);
    let celdas = "";
    for (let i = 0; i < 7; i++) {
      const date = addDays(lunes, i);
      const fechaStr = dateToStr(date);
      const dInfo = getInfoDia(date);
      const log = logs[fechaStr];
      let estadoIcono = "";
      let claseExtra = "";
      if (dInfo.dia) {
        if (log) estadoIcono = log.asistio ? "✅" : "❌";
        else if (date < HOY) estadoIcono = "⚠️";
        else estadoIcono = "⏳";
      } else {
        estadoIcono = "·";
        claseExtra = "cal-rest";
      }
      const esHoy = fechaStr === dateToStr(HOY) ? "cal-today" : "";
      celdas += `
        <div class="cal-day ${claseExtra} ${esHoy}" onclick="abrirDia('${fechaStr}')">
          <div class="cal-day-num">${date.getDate()}/${date.getMonth() + 1}</div>
          <div class="cal-day-label">${dInfo.dia ? dInfo.dia.nombre.split(" - ")[0].replace("Día ", "D") : "-"}</div>
          <div class="cal-day-status">${estadoIcono}</div>
        </div>`;
    }

    card.innerHTML = `
      <div class="row" style="justify-content:space-between">
        <strong>Semana ${semana} - ${periodo.tipo}</strong>
        <span class="badge ok">RIR ${periodo.rir}</span>
      </div>
      <p style="color:var(--muted);margin:4px 0 12px">${periodo.foco}</p>
      <div class="cal-grid">${celdas}</div>
    `;
    cont.appendChild(card);
  }
}

// ---- ABRIR / REGISTRAR UN DÍA ----
function abrirDia(fechaStr) {
  fechaSeleccionada = fechaStr;
  const date = strToDate(fechaStr);
  const info = getInfoDia(date);
  const cont = document.getElementById("dia-detalle");

  // Cambiar a tab "Hoy" para mostrar el detalle
  document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
  document.querySelectorAll(".tab-content").forEach((c) => c.classList.remove("active"));
  document.querySelector('.tab-btn[data-tab="hoy"]').classList.add("active");
  document.getElementById("tab-hoy").classList.add("active");
  document.getElementById("hoy-card").innerHTML = `<p><a class="back-link" href="#" onclick="renderHoy();return false;">← Volver a "Hoy"</a></p>`;

  if (!info.dia) {
    cont.innerHTML = `<div class="card"><h3>${formatLarga(date)}</h3><p>Día de descanso según el plan. No hay ejercicios programados.</p></div>`;
    return;
  }

  const periodo = getPeriodizacion(Math.min(Math.max(info.semana, 1), SEMANAS_MESOCICLO));
  const log = logs[fechaStr] || { asistio: true, calentamiento: false, ejercicios: {} };

  let calentamientoHtml = "";
  if (info.dia.calentamiento) {
    calentamientoHtml = `
      <div class="card" style="margin-top:12px">
        <label><input type="checkbox" id="calentamiento-check" ${log.calentamiento ? "checked" : ""} /> Bloque de calentamiento (20 min) completado</label>
        <ul style="color:var(--muted);font-size:.85rem;margin-top:8px">
          ${CALENTAMIENTO.map((c) => `<li>${c.nombre} — ${c.detalle}</li>`).join("")}
        </ul>
      </div>`;
  }

  const ejerciciosHtml = info.dia.ejercicios.map((ej) => {
    const prevKg = getUltimoPeso(ej.id, fechaStr);
    const setsGuardados = (log.ejercicios[ej.id] && log.ejercicios[ej.id].sets) || [];
    let inputsHtml = "";
    for (let s = 0; s < ej.sets; s++) {
      const valorGuardado = setsGuardados[s] ? setsGuardados[s].kg : "";
      inputsHtml += `
        <label>Serie ${s + 1}:
          <input type="number" step="0.5" min="0" class="kg-input" data-ej="${ej.id}" data-set="${s}"
            value="${valorGuardado || ""}" placeholder="${prevKg !== null ? prevKg + "kg" : "kg"}" style="width:80px" />
        </label>`;
    }
    return `
      <div class="card" style="margin-top:8px">
        <strong>${ej.nombre}</strong>
        <div style="color:var(--muted);font-size:.85rem;margin:4px 0">
          ${ej.sets} series x ${ej.reps} · Descanso: ${ej.descanso}${ej.tempo ? " · Tempo: " + ej.tempo : ""}${ej.nota ? " · " + ej.nota : ""}
          ${prevKg !== null ? ` · Último registro: <strong>${prevKg} kg</strong>` : ""}
        </div>
        <div class="row">${inputsHtml}</div>
      </div>`;
  }).join("");

  cont.innerHTML = `
    <div class="card">
      <div class="row" style="justify-content:space-between">
        <h3 style="margin:0">${formatLarga(date)} — ${info.dia.nombre}</h3>
        ${info.dentroDelPrograma ? `<span class="badge ok">Semana ${info.semana}/8 · ${periodo.tipo}</span>` : ""}
      </div>
      <div class="row" style="margin-top:8px">
        <label><input type="checkbox" id="asistio-check" ${log.asistio !== false ? "checked" : ""} onchange="toggleEjercicios()" /> Fui a entrenar</label>
      </div>
    </div>
    ${calentamientoHtml}
    <div id="ejercicios-cont" style="display:${log.asistio === false ? "none" : "block"}">${ejerciciosHtml}</div>
    <div class="row" style="margin-top:12px">
      <button onclick="guardarDia('${fechaStr}')">Guardar</button>
      <span id="dia-msg" style="color:var(--green)"></span>
    </div>
  `;
}

function toggleEjercicios() {
  const checked = document.getElementById("asistio-check").checked;
  document.getElementById("ejercicios-cont").style.display = checked ? "block" : "none";
}

function getUltimoPeso(ejId, antesDe) {
  const fechas = Object.keys(logs).filter((f) => f < antesDe || (f === antesDe)).sort().reverse();
  for (const f of fechas) {
    const log = logs[f];
    const ejLog = log.ejercicios && log.ejercicios[ejId];
    if (ejLog && ejLog.sets) {
      const valores = ejLog.sets.map((s) => s.kg).filter((v) => v > 0);
      if (valores.length) return Math.max(...valores);
    }
  }
  return null;
}

function guardarDia(fechaStr) {
  const date = strToDate(fechaStr);
  const info = getInfoDia(date);
  const asistio = document.getElementById("asistio-check").checked;
  const calentamientoCheck = document.getElementById("calentamiento-check");

  const ejercicios = {};
  if (asistio && info.dia) {
    info.dia.ejercicios.forEach((ej) => {
      const sets = [];
      document.querySelectorAll(`.kg-input[data-ej="${ej.id}"]`).forEach((input) => {
        sets.push({ kg: parseFloat(input.value) || 0 });
      });
      ejercicios[ej.id] = { sets };
    });
  }

  logs[fechaStr] = {
    asistio,
    calentamiento: calentamientoCheck ? calentamientoCheck.checked : false,
    ejercicios,
  };
  saveData("gym_logs2", logs);
  document.getElementById("dia-msg").textContent = "✔ Guardado";
  setTimeout(() => {
    const el = document.getElementById("dia-msg");
    if (el) el.textContent = "";
  }, 2000);
  renderCalendario();
}

// ---- TAB RUTINA COMPLETA ----
function renderRutinaCompleta() {
  const cont = document.getElementById("rutina-completa");
  let html = `
    <div class="card">
      <h3>Bloque de calentamiento (20 min) — Días 1, 2 y 3</h3>
      <table>
        <thead><tr><th>Ejercicio</th><th>Detalle</th></tr></thead>
        <tbody>${CALENTAMIENTO.map((c) => `<tr><td>${c.nombre}</td><td>${c.detalle}</td></tr>`).join("")}</tbody>
      </table>
    </div>`;

  DIAS.forEach((dia) => {
    html += `
      <div class="card" style="margin-top:12px">
        <h3>${dia.nombre} ${dia.opcional ? '<span class="badge ok">Opcional</span>' : ""}</h3>
        <table>
          <thead><tr><th>Ejercicio</th><th>Series x Reps</th><th>Descanso</th><th>Tempo / Nota</th></tr></thead>
          <tbody>
            ${dia.ejercicios.map((ej) => `
              <tr>
                <td>${ej.nombre}</td>
                <td>${ej.sets} x ${ej.reps}</td>
                <td>${ej.descanso}</td>
                <td>${ej.tempo || ""}${ej.nota ? " · " + ej.nota : ""}</td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>`;
  });

  html += `
    <div class="card" style="margin-top:12px">
      <h3>Periodización del Mesociclo 1 (8 semanas)</h3>
      <table>
        <thead><tr><th>Semana</th><th>Tipo de carga</th><th>Volumen</th><th>RIR</th><th>Foco</th></tr></thead>
        <tbody>
          ${PERIODIZACION.map((p) => `
            <tr>
              <td>${p.semana}</td>
              <td>${p.tipo}</td>
              <td>${p.volumen}</td>
              <td>${p.rir}</td>
              <td>${p.foco}</td>
            </tr>`).join("")}
        </tbody>
      </table>
      <p style="color:var(--muted);margin-top:8px">Al finalizar la semana 8, se recomienda rotar los ejercicios para el Mesociclo 2 (semanas 9-16) según el plan original.</p>
    </div>
  `;
  cont.innerHTML = html;
}

// ---- TAB HISTORIAL ----
function renderHistorial() {
  // Asistencia por semana del programa
  const tbodyA = document.querySelector("#tabla-asistencia tbody");
  let filasA = "";
  for (let semana = 1; semana <= SEMANAS_MESOCICLO; semana++) {
    const lunes = addDays(INICIO, (semana - 1) * 7);
    let count = 0;
    for (let i = 0; i < 7; i++) {
      const fechaStr = dateToStr(addDays(lunes, i));
      if (logs[fechaStr] && logs[fechaStr].asistio) count++;
    }
    const periodo = getPeriodizacion(semana);
    filasA += `<tr><td>Semana ${semana}</td><td>${count}</td><td>${periodo.tipo}</td></tr>`;
  }
  tbodyA.innerHTML = filasA;

  // Progresión por ejercicio
  const tbodyP = document.querySelector("#tabla-progresion tbody");
  const todosEjercicios = {};
  DIAS.forEach((d) => d.ejercicios.forEach((e) => (todosEjercicios[e.id] = e.nombre)));
  let filasP = "";
  Object.keys(todosEjercicios).forEach((ejId) => {
    let mejorFecha = null, mejorKg = null;
    Object.keys(logs).sort().forEach((f) => {
      const ejLog = logs[f].ejercicios && logs[f].ejercicios[ejId];
      if (ejLog && ejLog.sets) {
        const valores = ejLog.sets.map((s) => s.kg).filter((v) => v > 0);
        if (valores.length) { mejorFecha = f; mejorKg = Math.max(...valores); }
      }
    });
    if (mejorKg !== null) {
      filasP += `<tr><td>${todosEjercicios[ejId]}</td><td>${mejorKg} kg</td><td>${mejorFecha}</td></tr>`;
    }
  });
  tbodyP.innerHTML = filasP || `<tr><td colspan="3" style="color:var(--muted)">Sin registros aún</td></tr>`;

  // Historial de sesiones
  const tbodyH = document.querySelector("#tabla-historial tbody");
  const fechas = Object.keys(logs).sort().reverse();
  tbodyH.innerHTML = fechas.map((f) => {
    const date = strToDate(f);
    const info = getInfoDia(date);
    return `<tr>
      <td>${f}</td>
      <td>${info.dia ? info.dia.nombre : "-"}</td>
      <td><span class="badge ${logs[f].asistio ? "ok" : "no"}">${logs[f].asistio ? "Sí" : "No"}</span></td>
      <td><button class="secondary" onclick="abrirDiaDesdeHistorial('${f}')">Ver</button></td>
    </tr>`;
  }).join("") || `<tr><td colspan="4" style="color:var(--muted)">Sin registros aún</td></tr>`;
}

function abrirDiaDesdeHistorial(fechaStr) {
  document.querySelector('.tab-btn[data-tab="hoy"]').click();
  abrirDia(fechaStr);
}

// ---- Init ----
renderHoy();
renderCalendario();
renderHistorial();
