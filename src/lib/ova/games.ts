export type OvaGame = { title: string; instructions: string; options: string[]; cards: { id: string; text: string; answer: string; feedback: string }[] };
export const ovaGames: Record<string, OvaGame> = {
  S01: { title: "Clasificador del consentimiento", instructions: "Observa cada tarjeta y decide si hay permiso claro para compartir una imagen.", options: ["Hay permiso claro", "No hay permiso claro", "Necesito preguntar"], cards: [
    { id: "s01a", text: "Luna dijo que no quiere que publiquen la foto.", answer: "No hay permiso claro", feedback: "Un no debe respetarse, incluso en un chat privado." },
    { id: "s01b", text: "Nadie le preguntó a Luna qué prefiere.", answer: "Necesito preguntar", feedback: "La ausencia de respuesta no significa permiso." },
    { id: "s01c", text: "Luna autorizó compartir un dibujo suyo con el curso, solo hoy.", answer: "Hay permiso claro", feedback: "El permiso tiene un uso y un público concretos." }
  ] },
  S02: { title: "Semáforo de apoyo", instructions: "Elige una acción de testigo para cada situación ficticia.", options: ["Detener difusión", "Apoyar en privado", "Pedir ayuda adulta"], cards: [
    { id: "s02a", text: "Un mensaje hiriente empieza a reenviarse.", answer: "Detener difusión", feedback: "No reenviar corta la cadena de daño." },
    { id: "s02b", text: "La persona afectada parece aislada y necesita compañía.", answer: "Apoyar en privado", feedback: "Escuchar sin exponerla puede ayudar." },
    { id: "s02c", text: "Las burlas continúan y el grupo no logra detenerlas.", answer: "Pedir ayuda adulta", feedback: "Buscar apoyo es una forma segura de intervenir." }
  ] },
  S03: { title: "Radar de pistas", instructions: "Identifica qué pista falta antes de confiar en cada mensaje.", options: ["Fuente", "Fecha y contexto", "Evidencia"], cards: [
    { id: "s03a", text: "El mensaje dice «lo confirmó alguien», sin indicar quién.", answer: "Fuente", feedback: "Una fuente identificable permite contrastar." },
    { id: "s03b", text: "Una captura antigua se presenta como noticia de hoy.", answer: "Fecha y contexto", feedback: "La fecha cambia el sentido de una publicación." },
    { id: "s03c", text: "Una afirmación sorprendente no muestra pruebas.", answer: "Evidencia", feedback: "Antes de compartir, busca pruebas verificables." }
  ] },
  S04: { title: "Radar de datos", instructions: "Clasifica qué información conviene proteger.", options: ["Dato privado", "Señal de presión", "Pedir apoyo"], cards: [
    { id: "s04a", text: "Una persona desconocida pide tu contraseña.", answer: "Dato privado", feedback: "La contraseña no se comparte." },
    { id: "s04b", text: "Te dicen «hazlo ya y no se lo cuentes a nadie».", answer: "Señal de presión", feedback: "La urgencia y el secreto son señales para pausar." },
    { id: "s04c", text: "No sabes cómo salir de una conversación incómoda.", answer: "Pedir apoyo", feedback: "Acudir a un adulto de confianza es una opción segura." }
  ] },
  S05: { title: "Puente de perspectivas", instructions: "Distingue hechos, interpretaciones y reparación.", options: ["Hecho", "Perspectiva", "Reparación"], cards: [
    { id: "s05a", text: "Zoe compartió una captura de un error de Samuel convertida en meme.", answer: "Hecho", feedback: "Es un hecho del relato; no hace falta adivinar intenciones." },
    { id: "s05b", text: "«Creo que lo hicieron para excluirme».", answer: "Perspectiva", feedback: "Es una vivencia importante que conviene escuchar." },
    { id: "s05c", text: "Proponer retirar el contenido y conversar si las personas se sienten seguras.", answer: "Reparación", feedback: "La reparación necesita acciones concretas; no obliga a perdonar ni a conversar." }
  ] },
  S06: { title: "Consejo de la Ciudad", instructions: "Elige la primera acción para cada reto del festival digital.", options: ["Pausar", "Verificar", "Proteger datos", "Pedir apoyo", "Acordar"], cards: [
    { id: "s06a", text: "Quieren publicar una foto sin preguntar.", answer: "Pausar", feedback: "Detenerse deja espacio para preguntar por el permiso." },
    { id: "s06b", text: "Circula un rumor sin fuente.", answer: "Verificar", feedback: "Busca fuente, fecha y evidencia." },
    { id: "s06c", text: "Llega un enlace de una cuenta desconocida.", answer: "Proteger datos", feedback: "No abras el enlace ni entregues datos; busca orientación segura." },
    { id: "s06d", text: "Las burlas continúan pese a pedir que se detengan.", answer: "Pedir apoyo", feedback: "Un adulto puede ayudar a proteger al grupo." },
    { id: "s06e", text: "Surge un conflicto entre integrantes del equipo.", answer: "Acordar", feedback: "Escuchar necesidades permite construir acuerdos seguros y voluntarios." }
  ] }
};
