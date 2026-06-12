// Programa de entrenamiento - Plan Futbolista (Mesociclo 1, 8 semanas)
// Generado a partir del informe "Plan de Gimnasio para Futbolistas"

const FECHA_INICIO = "2026-06-22"; // Lunes
const SEMANAS_MESOCICLO = 8;

// Bloque de preparación del movimiento (20 min) - igual para días 1, 2 y 3
const CALENTAMIENTO = [
  { nombre: "Foam Rolling (glúteos, isquios, pantorrillas, aductores, cuádriceps)", detalle: "1 serie x 30s por zona" },
  { nombre: "Movilidad Activa 90/90", detalle: "1 serie x 5 por lado" },
  { nombre: "Activación en Puente de Glúteo", detalle: "1 serie x 8 reps, isometría 3s arriba" },
  { nombre: "McGill Modified Curl-Up", detalle: "3 series, pirámide 5-3-1, hold 10s" },
  { nombre: "McGill Side Plank", detalle: "3 series por lado, pirámide 5-3-1, hold 10s" },
  { nombre: "McGill Bird-Dog", detalle: "3 series por lado, pirámide 5-3-1, hold 10s" },
];

// Días de entrenamiento (Mesociclo 1, semanas 1-8)
const DIAS = [
  {
    id: "dia1",
    nombre: "Día 1 - Cadena Posterior y Tracción",
    diaSemana: 1, // Lunes
    calentamiento: true,
    ejercicios: [
      { id: "trapbar", nombre: "Trap Bar Deadlift", sets: 4, reps: "6", descanso: "150s", tempo: "2-1-X-0", nota: "RIR 2" },
      { id: "bulgaro", nombre: "Bulgarian Split Squat con Mancuernas", sets: 3, reps: "8 por lado", descanso: "90s", tempo: "3-1-1-0", nota: "RIR 2" },
      { id: "remo", nombre: "Remo Apoyado en Banco con Mancuernas", sets: 3, reps: "8", descanso: "90s", tempo: "2-1-2-0", nota: "RIR 2" },
      { id: "nhe", nombre: "Nordic Hamstring Exercise (NHE)", sets: 3, reps: "8", descanso: "120s", tempo: "4-0-X-0", nota: "RIR 1" },
      { id: "pallof", nombre: "Standing Pallof Press con Polea", sets: 3, reps: "10s sostén por lado", descanso: "60s", tempo: "Isométrico", nota: "" },
    ],
  },
  {
    id: "dia2",
    nombre: "Día 2 - Empuje Plano y Aductores",
    diaSemana: 3, // Miércoles
    calentamiento: true,
    ejercicios: [
      { id: "bench", nombre: "Bench Press Plano con Barra", sets: 4, reps: "8", descanso: "120s", tempo: "2-1-1-0", nota: "RIR 2" },
      { id: "dominadas", nombre: "Dominadas Neutras con Lastre", sets: 4, reps: "6", descanso: "120s", tempo: "3-0-1-0", nota: "RIR 2" },
      { id: "copenhagen", nombre: "Copenhagen Plank en Banco", sets: 3, reps: "15s por lado", descanso: "90s", tempo: "Isométrico", nota: "" },
      { id: "halfkneeling", nombre: "Half-Kneeling Dumbbell Press (1 brazo)", sets: 3, reps: "8 por lado", descanso: "90s", tempo: "2-1-1-0", nota: "RIR 2" },
      { id: "calfraise", nombre: "Seated Calf Raise (Sóleos)", sets: 3, reps: "12", descanso: "60s", tempo: "3-1-1-1", nota: "RIR 1" },
      { id: "hangingknee", nombre: "Hanging Knee Raises", sets: 3, reps: "10", descanso: "60s", tempo: "2-0-2-1", nota: "RIR 2" },
    ],
  },
  {
    id: "dia3",
    nombre: "Día 3 - Fuerza de Rodilla y Rotación",
    diaSemana: 5, // Viernes
    calentamiento: true,
    ejercicios: [
      { id: "backsquat", nombre: "Back Squat (Sentadilla Trasera)", sets: 4, reps: "6", descanso: "150s", tempo: "3-1-1-0", nota: "RIR 2" },
      { id: "rdl", nombre: "Peso Muerto Rumano Unilateral (1 Mancuerna)", sets: 3, reps: "8 por lado", descanso: "90s", tempo: "2-2-1-0", nota: "RIR 2" },
      { id: "dips", nombre: "Fondos en Paralelas (Dips)", sets: 3, reps: "8", descanso: "90s", tempo: "3-1-1-0", nota: "RIR 2" },
      { id: "reversenordic", nombre: "Reverse Nordic Curl", sets: 3, reps: "8", descanso: "90s", tempo: "3-0-1-0", nota: "RIR 1-2" },
      { id: "woodchops", nombre: "Cable Woodchops (Leñador en Polea Alta)", sets: 3, reps: "10 por lado", descanso: "60s", tempo: "1-0-1-0", nota: "RIR 2" },
    ],
  },
  {
    id: "dia4",
    nombre: "Día 4 (Opcional) - Rendimiento, Potencia y Prevención",
    diaSemana: 6, // Sábado
    opcional: true,
    calentamiento: false,
    ejercicios: [
      { id: "boxjump", nombre: "Box Jump con Caída Controlada", sets: 3, reps: "5", descanso: "90s", tempo: "Pliometría", nota: "" },
      { id: "broadjump", nombre: "Broad Jump to Stick", sets: 3, reps: "5", descanso: "90s", tempo: "Fuerza reactiva", nota: "" },
      { id: "sliding", nombre: "Sliding Lateral Lunge", sets: 3, reps: "8 por lado", descanso: "75s", tempo: "", nota: "" },
      { id: "medball", nombre: "Pase de Balón Medicinal en Rotación contra Pared", sets: 3, reps: "8 por lado", descanso: "60s", tempo: "", nota: "Balón de 3-4 kg" },
      { id: "soleounipodal", nombre: "Soporte Unipodal en Superficie Inestable (Sóleo)", sets: 3, reps: "30s por lado", descanso: "60s", tempo: "Isometría", nota: "" },
    ],
  },
];

// Periodización del Mesociclo 1 (8 semanas)
const PERIODIZACION = [
  { semana: 1, tipo: "Adaptación", volumen: "3 series por ejercicio (límite inferior)", rir: "3", foco: "Familiarización y automatización del tempo excéntrico." },
  { semana: 2, tipo: "Sobrecarga", volumen: "3 series por ejercicio (límite inferior)", rir: "2", foco: "Incremento lineal de peso manteniendo el RIR." },
  { semana: 3, tipo: "Acumulación", volumen: "+1 serie en multiarticulares (A1)", rir: "2", foco: "Aumento del volumen de trabajo específico." },
  { semana: 4, tipo: "Intensificación", volumen: "Igual que semana 3", rir: "1-2", foco: "Sobrecarga de tensión mecánica máxima." },
  { semana: 5, tipo: "Máximo Volumen", volumen: "4 series en multiarticulares, 3 en secundarios", rir: "2", foco: "Pico de volumen del bloque de hipertrofia." },
  { semana: 6, tipo: "Sobrecarga Pico", volumen: "Igual que semana 5", rir: "1", foco: "Series secundarias a esfuerzo límite con técnica impoluta." },
  { semana: 7, tipo: "Consolidación", volumen: "-1 serie secundaria", rir: "2", foco: "Reducción de volumen y consolidación de ganancias." },
  { semana: 8, tipo: "Descarga Activa", volumen: "50% menos de series. Omitir NHE y Copenhagen Plank", rir: "3-4", foco: "Recuperación y supercompensación." },
];
