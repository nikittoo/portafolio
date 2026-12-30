// ===== MI ESTADO =====
// Para actualizar: cada número es el código de una materia (ver la lista de abajo).
// Cuando rindas una regular, pasá su número de REGULARES a APROBADAS.
// Cuando regularices una nueva, agregá su número a REGULARES.
const APROBADAS = [2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 26, 27];
const REGULARES = [1, 10, 30];

// ===== PLAN 2022 - INGENIERÍA EN INFORMÁTICA =====
// aprobada: correlativas que hay que tener APROBADAS para cursar (F en el plan).
// regular:  correlativas que alcanza con tener REGULARES para cursar (D en el plan).
// Para rendir, todas las correlativas tienen que estar aprobadas.
const MATERIAS = [
  { id: 1, nombre: 'Filosofía', en: 'Philosophy' },
  { id: 2, nombre: 'Algoritmos y Programación', en: 'Algorithms and Programming' },
  { id: 3, nombre: 'Álgebra', en: 'Algebra' },
  { id: 4, nombre: 'Cálculo I', en: 'Calculus I' },
  { id: 5, nombre: 'Arquitectura de Computadoras', en: 'Computer Architecture' },
  { id: 6, nombre: 'Comunicación Oral y Escrita', en: 'Oral and Written Communication' },
  { id: 7, nombre: 'Cálculo II', en: 'Calculus II', regular: [4] },
  { id: 8, nombre: 'Álgebra Lineal', en: 'Linear Algebra', regular: [3] },
  { id: 9, nombre: 'Organización Empresarial', en: 'Business Organization' },
  { id: 10, nombre: 'Teología', en: 'Theology' },
  { id: 11, nombre: 'Inglés', en: 'English' },
  { id: 12, nombre: 'Programación I', en: 'Programming I', regular: [2, 5] },
  { id: 13, nombre: 'Estructuras de Datos', en: 'Data Structures', regular: [2] },
  { id: 14, nombre: 'Sistemas de Información I', en: 'Information Systems I', regular: [2, 9] },
  { id: 15, nombre: 'Matemática Discreta', en: 'Discrete Mathematics', regular: [3, 4] },
  { id: 16, nombre: 'Física I', en: 'Physics I', aprobada: [4], regular: [7] },
  { id: 17, nombre: 'Sistemas Operativos I', en: 'Operating Systems I', regular: [5, 13] },
  { id: 18, nombre: 'Base de Datos I', en: 'Databases I', regular: [13, 14] },
  { id: 19, nombre: 'Física II', en: 'Physics II', regular: [7, 16] },
  { id: 20, nombre: 'Programación II', en: 'Programming II', aprobada: [13], regular: [12, 18] },
  { id: 21, nombre: 'Probabilidad y Estadística', en: 'Probability and Statistics', aprobada: [4, 8] },
  { id: 22, nombre: 'Información y Comunicación', en: 'Information and Communication', regular: [17] },
  { id: 23, nombre: 'Legislación y Gestión Ambiental', en: 'Legislation and Environmental Management', aprobada: [9] },
  { id: 24, nombre: 'Sistemas Operativos II', en: 'Operating Systems II', aprobada: [13], regular: [17] },
  { id: 25, nombre: 'Base de Datos II', en: 'Databases II', aprobada: [14], regular: [18] },
  { id: 26, nombre: 'Análisis Numérico', en: 'Numerical Analysis', aprobada: [2, 7] },
  { id: 27, nombre: 'Redes de Computadoras', en: 'Computer Networks', regular: [22] },
  { id: 28, nombre: 'Ingeniería de Software I', en: 'Software Engineering I', aprobada: [17, 18], regular: [22, 25] },
  { id: 29, nombre: 'Estrategias y habilidades digitales (Electiva I)', en: 'Digital Strategies and Skills (Elective I)', aprobada: [6, 9], regular: [18, 22] },
  { id: 30, nombre: 'Servicio Comunitario', en: 'Community Service', regular: [1, 10] },
  { id: 31, nombre: 'Inteligencia Artificial', en: 'Artificial Intelligence', aprobada: [14], regular: [20, 21] },
  { id: 32, nombre: 'Sistemas de Información II', en: 'Information Systems II', aprobada: [14, 17, 18], regular: [20, 25, 27] },
  { id: 33, nombre: 'Ética y Profesión', en: 'Ethics and Professional Practice', regular: [30] },
  { id: 34, nombre: 'Base de Datos III', en: 'Databases III', aprobada: [18], regular: [25] },
  { id: 35, nombre: 'Ingeniería de Software II', en: 'Software Engineering II', aprobada: [13], regular: [27, 28] },
  { id: 36, nombre: 'Lenguajes Formales y Autómatas', en: 'Formal Languages and Automata', aprobada: [15], regular: [20] },
  { id: 37, nombre: 'Modelos y Simulación', en: 'Modeling and Simulation', aprobada: [21], regular: [26] },
  { id: 38, nombre: 'Seguridad Informática', en: 'Information Security', aprobada: [22, 23], regular: [25, 28] },
  { id: 39, nombre: 'Ingeniería Web (Electiva II)', en: 'Web Engineering (Elective II)', aprobada: [12, 14, 18], regular: [20, 25] },
  { id: 40, nombre: 'Innovación e Investigación Tecnológica', en: 'Innovation and Technological Research', regular: [28] },
  { id: 41, nombre: 'Trabajo Final', en: 'Final Project', aprobada: [20, 24, 27, 28], regular: [31, 32, 34, 35, 36, 38, 40] },
  { id: 42, nombre: 'Economía para Ingenieros', en: 'Economics for Engineers', aprobada: [9], regular: [33] },
  { id: 43, nombre: 'Formulación y Evaluación de Proyectos TIC', en: 'ICT Project Formulation and Evaluation', regular: [32, 40] },
  // En el PDF del plan esta figura con el código 39 repetido; uso 44, que estaba libre.
  { id: 44, nombre: 'Tópicos Avanzados en Inteligencia Artificial (Electiva III)', en: 'Advanced Topics in Artificial Intelligence (Elective III)', regular: [25, 31] },
  { id: 45, nombre: 'Emprendedorismo', en: 'Entrepreneurship', regular: [40, 42] },
  { id: 46, nombre: 'Dirección de Proyectos TIC', en: 'ICT Project Management', aprobada: [25], regular: [35, 43] },
  { id: 47, nombre: 'Auditoría y Peritaje', en: 'Auditing and Expert Assessment', aprobada: [24], regular: [38] },
  { id: 48, nombre: 'Práctica Profesional Supervisada', en: 'Supervised Professional Internship' }
];
