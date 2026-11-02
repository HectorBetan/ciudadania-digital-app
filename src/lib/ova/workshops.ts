export type Workshop = { title: string; instructions: string; question: string; cards?: { title: string; detail: string; portrait?: string }[] };
export const mechanics: Record<string, string> = { S01: "sequence", S02: "connections", S03: "investigation", S04: "shield", S05: "bridge", S06: "council" };
export const careActions = ["Escuchar sin exponer", "Detener la difusión", "Reconocer y reparar", "Buscar apoyo seguro", "Acompañar en privado"];
export const shieldZones = ["Información que proteger", "Señales que revisar", "Apoyos para actuar"];
export const workshops: Record<string, Workshop> = {
  S06: { title: "Tablero de prioridades del Consejo", instructions: "Explora los cinco desafíos del festival. Decide cómo repartir la atención del Consejo. Puedes cambiar tus prioridades al escuchar otras perspectivas.", question: "¿Por qué atenderías primero esa situación? ¿Qué apoyo y acuerdos necesita cada desafío?", cards: [
    { title: "Foto sin permiso", detail: "Se publica una foto sin consentimiento. ¿Qué necesita la persona fotografiada y qué debería detenerse?", portrait: "s06_portrait_luna" },
    { title: "Burla digital", detail: "Aparece una burla. ¿Cómo evitar ampliar el daño y acompañar de forma segura?", portrait: "s06_portrait_mariana" },
    { title: "Enlace desconocido", detail: "Llega un enlace de una cuenta desconocida. No es un enlace real ni tienes que abrirlo. ¿Qué conviene proteger y con quién consultar?", portrait: "s06_portrait_iris" },
    { title: "Rumor no verificado", detail: "Circula un rumor. ¿Qué fuente, fecha y evidencia necesita el Consejo antes de compartir?", portrait: "s06_portrait_tomas" },
    { title: "Conflicto de equipo", detail: "Surge un conflicto entre integrantes. ¿Cómo escuchar necesidades y acordar una reparación segura?", portrait: "s06_portrait_zoe" },
  ] },
  S05: { title: "Constructor del Puente del Encuentro", instructions: "Explora las necesidades y organiza piezas para proponer una reparación. El diálogo debe ser voluntario; no necesitas imponer el perdón.", question: "¿Cómo conectarías estas piezas en un acuerdo seguro para Zoe y Samuel?", cards: [
    { title: "Detener la escalada", detail: "La imagen continúa circulando y Samuel respondió con una ofensa. ¿Qué acciones conviene detener primero?" },
    { title: "Escuchar a Samuel", detail: "¿Cómo comprender el daño sin pedirle que vuelva a mostrar el meme ni obligarlo a perdonar?", portrait: "s05_portrait_samuel_afectado" },
    { title: "Escuchar a Zoe", detail: "Zoe compartió la captura. ¿Cómo puede reconocer lo ocurrido y asumir una acción concreta?", portrait: "s05_portrait_zoe_reflexiva" },
    { title: "Respetar límites", detail: "Conversar no es obligatorio. ¿Qué condiciones harían seguro un diálogo y cuándo pedir mediación?" },
    { title: "Reparar el daño", detail: "Retirar el contenido reduce la circulación. ¿Qué más necesita el acuerdo para reparar sin castigar ni exigir olvido?" },
    { title: "Revisar el acuerdo", detail: "¿Cómo comprobar que las acciones se cumplen y prevenir otra difusión?" },
  ] },
  S04: { title: "Escudo de datos y señales", instructions: "Explora las solicitudes ficticias y organiza las señales que revisarías primero. No escribas datos tuyos ni respondas a la cuenta.", question: "¿Qué datos protegerías, qué señales observas y cómo pedirías apoyo para Iris?", cards: [
    { title: "Edad y colegio", detail: "La cuenta pide detalles personales. Combinados pueden revelar más información de la que parece." },
    { title: "Fotografía", detail: "La cuenta pide una foto. ¿Qué podría revelar? Trabaja únicamente con la situación ficticia, sin subir imágenes." },
    { title: "Guardar secreto", detail: "La petición de secreto puede aislar a Iris de personas que podrían ayudarla." },
    { title: "Pasar a otra aplicación", detail: "La cuenta propone cambiar de aplicación. ¿Cómo detener la conversación y buscar orientación sin seguir investigándola?" },
    { title: "Monedas gratis y perfil", detail: "El premio y la foto de perfil no prueban quién está detrás de JugadorExperto.", portrait: "s04_portrait_iris_duda" },
    { title: "Acompañamiento", detail: "Iris puede pedir ayuda sin sentir culpa. ¿Cómo le explicarías a una persona adulta de confianza lo ocurrido?", portrait: "s04_portrait_iris_reflexion" },
  ] },
  S03: { title: "Mesa de pistas", instructions: "Abre cada pista del aviso y compárala con lo que necesitarías comprobar en una fuente. Organiza tu búsqueda; la apariencia no demuestra la verdad.", question: "¿Qué sabes, qué falta comprobar y en qué fuente lo contrastarías? ¿Podría una imagen editada cambiar tu conclusión?", cards: [
    { title: "Fuente y autor", detail: "Aviso recibido: no indica quién lo publicó. Contraste: busca quién responde por la información en un canal que la institución reconozca. No hay una confirmación incluida en esta historia.", portrait: "s03_portrait_andres" },
    { title: "Fecha y contexto", detail: "Aviso recibido: dice mañana, pero no tiene fecha. Contraste: necesitarías la fecha de publicación y saber a qué jornada se refiere." },
    { title: "Escudo y apariencia", detail: "Mateo confía en el escudo. Un símbolo se puede copiar o editar, incluso con IA. ¿Qué evidencia independiente necesitarías?", portrait: "s03_portrait_mateo" },
    { title: "Urgencia y difusión", detail: "El mensaje pide compartir antes de que lo borren. Laura quiere ayudar. ¿Qué efecto tendría reenviar antes de verificar?", portrait: "s03_portrait_laura" },
    { title: "Canal de contraste", detail: "Andrés propone un canal oficial o un adulto responsable. Compara procedencia, fecha y contenido; no inventes que el canal confirmó o desmintió el aviso." },
  ] },
  S01: { title: "Construye la ruta 4P", instructions: "Explora las piezas y ordénalas para pensar antes de compartir. Después compararás tu organización con la ruta.", question: "¿Cómo usarías este orden en la historia?" },
  S02: { title: "Mapa de roles y apoyos", instructions: "Abre las perspectivas. Organiza a quiénes escucharías y cómo les ofrecerías apoyo seguro. No hay un único orden.", question: "Relaciona cada rol con una acción de cuidado. ¿Cómo podría intervenir Mariana sin exponerse?", cards: [
    { title: "Samuel · persona afectada", detail: "Dice que se siente mal y deja de participar. ¿Qué necesita y cómo escuchar sin volver a difundir el audio?", portrait: "s02_portrait_samuel_affected" },
    { title: "Daniel · autor del recorte", detail: "Recorta el error para burlarse. ¿Qué responsabilidad tiene y qué podría reparar sin exponer de nuevo a Samuel?", portrait: "s02_portrait_daniel_reflective" },
    { title: "Mariana · observadora", detail: "Teme que se burlen de ella si interviene. Explora formas de acompañar y buscar ayuda sin confrontarse sola.", portrait: "s02_portrait_mariana_concerned" },
    { title: "Quienes reaccionan y reenvían", detail: "No crearon el recorte, pero sus acciones pueden ampliar su circulación. ¿Cómo pueden detener la cadena?" },
    { title: "Persona adulta de confianza", detail: "¿Qué ayuda podría pedir Mariana sin reproducir el audio ante más personas?" },
  ] },
};
