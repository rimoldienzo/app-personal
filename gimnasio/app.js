// ---- Estado ----
let rutina = loadData("gym_rutina", []); // [{id, nombre, ejercicios:[{nombre, series, reps}]}]
let logs = loadData("gym_logs", []);     // [{id, fecha, diaId, asistio, ejercicios:[{nombre, sets:[{peso, reps}]}]}]

// ---- Tabs ----
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
    if (btn.dataset.tab === "historial") renderHistorial();
    if (btn.dataset.tab === "registro") renderRegistroForm();
  });
});

// ---- Import/Export ----
document.getElementById("importFile").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  importAllData(file, (ok) => {
    if (ok) {
      rutina = loadData("gym_rutina", []);
      logs = loadData("gym_logs", []);
      renderDias();
      renderRegistroForm();
      renderHistorial();
      alert("Backup importado correctamente");
    } else {
      alert("Error al importar el archivo");
    }
  });
});

// ---- RUTINA ----
function agregarDia() {
  const input = document.getElementById("nuevo-dia");
  const nombre = input.value.trim();
  if (!nombre) return;
  rutina.push({ id: crypto.randomUUID(), nombre, ejercicios: [] });
  saveData("gym_rutina", rutina);
  input.value = "";
  renderDias();
}

function eliminarDia(diaId) {
  if (!confirm("¿Eliminar este día de rutina y sus ejercicios?")) return;
  rutina = rutina.filter((d) => d.id !== diaId);
  saveData("gym_rutina", rutina);
  renderDias();
  renderRegistroForm();
}

function agregarEjercicio(diaId) {
  const dia = rutina.find((d) => d.id === diaId);
  const nombre = document.getElementById(`ej-nombre-${diaId}`).value.trim();
  const series = parseInt(document.getElementById(`ej-series-${diaId}`).value) || 1;
  const reps = parseInt(document.getElementById(`ej-reps-${diaId}`).value) || 1;
  if (!nombre) return;
  dia.ejercicios.push({ nombre, series, reps });
  saveData("gym_rutina", rutina);
  renderDias();
}

function eliminarEjercicio(diaId, idx) {
  const dia = rutina.find((d) => d.id === diaId);
  dia.ejercicios.splice(idx, 1);
  saveData("gym_rutina", rutina);
  renderDias();
}

function renderDias() {
  const cont = document.getElementById("lista-dias");
  cont.innerHTML = "";
  rutina.forEach((dia) => {
    const div = document.createElement("div");
    div.className = "card";
    div.style.marginTop = "12px";
    div.innerHTML = `
      <div class="row" style="justify-content:space-between">
        <strong>${dia.nombre}</strong>
        <button class="danger" onclick="eliminarDia('${dia.id}')">Eliminar día</button>
      </div>
      <table>
        <thead><tr><th>Ejercicio</th><th>Series</th><th>Reps objetivo</th><th></th></tr></thead>
        <tbody>
          ${dia.ejercicios.map((ej, idx) => `
            <tr>
              <td>${ej.nombre}</td>
              <td>${ej.series}</td>
              <td>${ej.reps}</td>
              <td><button class="danger" onclick="eliminarEjercicio('${dia.id}', ${idx})">x</button></td>
            </tr>`).join("")}
        </tbody>
      </table>
      <div class="row">
        <input type="text" id="ej-nombre-${dia.id}" placeholder="Ejercicio (ej: Press banca)" />
        <input type="number" id="ej-series-${dia.id}" placeholder="Series" min="1" style="width:70px" />
        <input type="number" id="ej-reps-${dia.id}" placeholder="Reps" min="1" style="width:70px" />
        <button onclick="agregarEjercicio('${dia.id}')">Agregar ejercicio</button>
      </div>
    `;
    cont.appendChild(div);
  });
}

// ---- REGISTRO ----
function renderRegistroForm() {
  const fechaInput = document.getElementById("reg-fecha");
  if (!fechaInput.value) fechaInput.value = new Date().toISOString().slice(0, 10);

  const select = document.getElementById("reg-dia");
  select.innerHTML = rutina.map((d) => `<option value="${d.id}">${d.nombre}</option>`).join("");

  renderEjerciciosForm();
  select.onchange = renderEjerciciosForm;
  document.getElementById("reg-asistio").onchange = renderEjerciciosForm;
}

function renderEjerciciosForm() {
  const cont = document.getElementById("reg-ejercicios");
  const diaId = document.getElementById("reg-dia").value;
  const asistio = document.getElementById("reg-asistio").checked;
  cont.innerHTML = "";
  if (!asistio) return;
  const dia = rutina.find((d) => d.id === diaId);
  if (!dia) {
    cont.innerHTML = `<p style="color:var(--muted)">Primero agregá días y ejercicios en la pestaña "Rutina".</p>`;
    return;
  }
  dia.ejercicios.forEach((ej, idx) => {
    const div = document.createElement("div");
    div.className = "card";
    div.style.marginTop = "8px";
    let setsHtml = "";
    for (let s = 0; s < ej.series; s++) {
      setsHtml += `
        <label>Serie ${s + 1} (kg):
          <input type="number" step="0.5" min="0" class="peso-input" data-ej="${idx}" data-set="${s}" style="width:80px" />
        </label>`;
    }
    div.innerHTML = `<strong>${ej.nombre}</strong> <span style="color:var(--muted)">(${ej.series}x${ej.reps})</span>
      <div class="row" style="margin-top:8px">${setsHtml}</div>`;
    cont.appendChild(div);
  });
}

function guardarRegistro() {
  const fecha = document.getElementById("reg-fecha").value;
  const diaId = document.getElementById("reg-dia").value;
  const asistio = document.getElementById("reg-asistio").checked;
  const dia = rutina.find((d) => d.id === diaId);

  let ejercicios = [];
  if (asistio && dia) {
    ejercicios = dia.ejercicios.map((ej, idx) => {
      const sets = [];
      document.querySelectorAll(`.peso-input[data-ej="${idx}"]`).forEach((input) => {
        sets.push({ peso: parseFloat(input.value) || 0, reps: ej.reps });
      });
      return { nombre: ej.nombre, sets };
    });
  }

  logs.push({
    id: crypto.randomUUID(),
    fecha,
    diaId,
    diaNombre: dia ? dia.nombre : "-",
    asistio,
    ejercicios,
  });
  saveData("gym_logs", logs);
  document.getElementById("reg-msg").textContent = "✔ Guardado";
  setTimeout(() => (document.getElementById("reg-msg").textContent = ""), 2000);
}

// ---- HISTORIAL / ASISTENCIA ----
function getWeekKey(fechaStr) {
  const d = new Date(fechaStr);
  const onejan = new Date(d.getFullYear(), 0, 1);
  const week = Math.ceil((((d - onejan) / 86400000) + onejan.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${String(week).padStart(2, "0")}`;
}

function renderHistorial() {
  // Asistencia por semana
  const porSemana = {};
  logs.forEach((l) => {
    if (!l.asistio) return;
    const key = getWeekKey(l.fecha);
    porSemana[key] = (porSemana[key] || 0) + 1;
  });
  const tbodyA = document.querySelector("#tabla-asistencia tbody");
  tbodyA.innerHTML = Object.entries(porSemana)
    .sort((a, b) => (a[0] > b[0] ? -1 : 1))
    .map(([semana, count]) => `<tr><td>${semana}</td><td>${count}</td></tr>`)
    .join("") || `<tr><td colspan="2" style="color:var(--muted)">Sin registros aún</td></tr>`;

  // Historial detallado
  const tbodyH = document.querySelector("#tabla-historial tbody");
  const ordenados = [...logs].sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
  tbodyH.innerHTML = ordenados.map((l) => `
    <tr>
      <td>${l.fecha}</td>
      <td>${l.diaNombre}</td>
      <td><span class="badge ${l.asistio ? "ok" : "no"}">${l.asistio ? "Sí" : "No"}</span></td>
      <td>${l.asistio ? l.ejercicios.map((e) => `${e.nombre}: ${e.sets.map(s => s.peso + "kg").join(", ")}`).join(" | ") : "-"}</td>
      <td><button class="danger" onclick="eliminarLog('${l.id}')">x</button></td>
    </tr>`).join("") || `<tr><td colspan="5" style="color:var(--muted)">Sin registros aún</td></tr>`;
}

function eliminarLog(id) {
  logs = logs.filter((l) => l.id !== id);
  saveData("gym_logs", logs);
  renderHistorial();
}

// ---- Init ----
renderDias();
renderRegistroForm();
renderHistorial();
