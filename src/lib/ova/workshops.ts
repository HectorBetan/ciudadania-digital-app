export type Workshop = { title: string; instructions: string; question: string; cards?: { title: string; detail: string; summary?: string; portrait?: string }[] };
export const mechanics: Record<string, string> = { S01: "sequence", S02: "connections", S03: "investigation", S04: "shield", S05: "bridge", S06: "council" };
export const careActions = ["Escuchar sin exponer", "Detener la difusión", "Reconocer y reparar", "Buscar apoyo seguro", "Acompañar en privado"];
export const shieldZones = ["Datos que no comparto", "Señales de alerta", "Personas que pueden ayudar"];
export const workshops: Record<string, Workshop> = {
  S06: { title: "El Consejo decide por dónde empezar", instructions: "Hay cinco retos y solo tres fichas de atención. Lee los retos y da las fichas a los que atenderías primero. Puedes dar más de una a un mismo reto y cambiar tu decisión. Los demás también necesitan ayuda.", question: "¿Qué reto atenderías primero y por qué? ¿Quién podría ayudar con los retos que quedan sin ficha?", cards: [
    { title: "Foto sin permiso", summary: "Se comparte la foto de una persona sin pedirle permiso.", detail: "Se publica una foto sin consentimiento. ¿Qué necesita la persona fotografiada y qué debería detenerse?", portrait: "s06_portrait_luna" },
    { title: "Burla digital", summary: "Una burla circula y puede seguir lastimando.", detail: "Aparece una burla. ¿Cómo evitar ampliar el daño y acompañar de forma segura?", portrait: "s06_portrait_mariana" },
    { title: "Enlace desconocido", summary: "Una cuenta desconocida envía un enlace que nadie debe abrir aquí.", detail: "Llega un enlace de una cuenta desconocida. No es un enlace real ni tienes que abrirlo. ¿Qué conviene proteger y con quién consultar?", portrait: "s06_portrait_iris" },
    { title: "Rumor no verificado", summary: "Circula un aviso sin fuente ni fecha confirmadas.", detail: "Circula un rumor. ¿Qué fuente, fecha y evidencia necesita el Consejo antes de compartir?", portrait: "s06_portrait_tomas" },
    { title: "Conflicto de equipo", summary: "El grupo necesita escucharse y acordar cómo reparar el daño.", detail: "Surge un conflicto entre integrantes. ¿Cómo escuchar necesidades y acordar una reparación segura?", portrait: "s06_portrait_zoe" },
  ] },
  S05: { title: "Construye un puente de reparación", instructions: "Lee las piezas y añádelas al puente en el orden que propones. Puedes retirar la última y cambiarlo. Nadie está obligado a perdonar ni a conversar.", question: "¿Qué harían primero Zoe y Samuel para detener el daño? Explica tu propuesta de reparación.", cards: [
    { title: "Detener la escalada", detail: "La imagen continúa circulando y Samuel respondió con una ofensa. ¿Qué acciones conviene detener primero?" },
    { title: "Escuchar a Samuel", detail: "¿Cómo comprender el daño sin pedirle que vuelva a mostrar el meme ni obligarlo a perdonar?", portrait: "s05_portrait_samuel_afectado" },
    { title: "Escuchar a Zoe", detail: "Zoe compartió la captura. ¿Cómo puede reconocer lo ocurrido y asumir una acción concreta?", portrait: "s05_portrait_zoe_reflexiva" },
    { title: "Respetar límites", detail: "Conversar no es obligatorio. ¿Qué condiciones harían seguro un diálogo y cuándo pedir mediación?" },
    { title: "Reparar el daño", detail: "Retirar el contenido reduce la circulación. ¿Qué más necesita el acuerdo para reparar sin castigar ni exigir olvido?" },
    { title: "Revisar el acuerdo", detail: "¿Cómo comprobar que las acciones se cumplen y prevenir otra difusión?" },
  ] },
  S04: { title: "Organiza el escudo de Iris", instructions: "Elige una tarjeta de la historia y colócala en una de las tres zonas del escudo. Repite con todas. No escribas datos tuyos ni respondas a la cuenta.", question: "¿Qué debe dejar de compartir Iris? ¿Qué señal le indica que debe pedir ayuda?", cards: [
    { title: "Edad y colegio", detail: "La cuenta pide detalles personales. Combinados pueden revelar más información de la que parece." },
    { title: "Fotografía", detail: "La cuenta pide una foto. ¿Qué podría revelar? Trabaja únicamente con la situación ficticia, sin subir imágenes." },
    { title: "Guardar secreto", detail: "La petición de secreto puede aislar a Iris de personas que podrían ayudarla." },
    { title: "Pasar a otra aplicación", detail: "La cuenta propone cambiar de aplicación. ¿Cómo detener la conversación y buscar orientación sin seguir investigándola?" },
    { title: "Monedas gratis y perfil", detail: "El premio y la foto de perfil no prueban quién está detrás de JugadorExperto.", portrait: "s04_portrait_iris_duda" },
    { title: "Pedir acompañamiento", detail: "Iris puede pedir ayuda sin sentir culpa. ¿Cómo le explicarías a una persona adulta de confianza lo ocurrido?", portrait: "s04_portrait_iris_reflexion" },
  ] },
  S03: { title: "Investiga antes de compartir", instructions: "Abre las cinco pistas del aviso. Busca quién lo publicó, cuándo y qué pruebas hay. Que tenga un escudo dibujado no demuestra que sea verdadero.", question: "¿Qué dato falta para saber si el aviso es real? Di dónde lo comprobarías antes de compartirlo.", cards: [
    { title: "Fuente y autor", detail: "Aviso recibido: no indica quién lo publicó. Contraste: busca quién responde por la información en un canal que la institución reconozca. No hay una confirmación incluida en esta historia.", portrait: "s03_portrait_andres" },
    { title: "Fecha y contexto", detail: "Aviso recibido: dice mañana, pero no tiene fecha. Contraste: necesitarías la fecha de publicación y saber a qué jornada se refiere." },
    { title: "Escudo y apariencia", detail: "Mateo confía en el escudo. Un símbolo se puede copiar o editar, incluso con IA. ¿Qué evidencia independiente necesitarías?", portrait: "s03_portrait_mateo" },
    { title: "Urgencia y difusión", detail: "El mensaje pide compartir antes de que lo borren. Laura quiere ayudar. ¿Qué efecto tendría reenviar antes de verificar?", portrait: "s03_portrait_laura" },
    { title: "Canal de contraste", detail: "Andrés propone un canal oficial o un adulto responsable. Compara procedencia, fecha y contenido; no inventes que el canal confirmó o desmintió el aviso." },
  ] },
  S01: { title: "Ordena la ruta 4P", instructions: "Abre las cuatro tarjetas: Pausa, Pregunta, Protege y Propón una reparación. Usa Subir y Bajar para probar un orden. La reparación se propone si la foto ya circuló.", question: "¿Qué le aconsejarías a Tomás antes de compartir y qué reparación propondrías si la foto ya circula?", cards: [
    { title: "Pausa", detail: "Antes de tocar Compartir, detente. Luna puede necesitar tiempo para decir qué quiere." },
    { title: "Pregunta", detail: "Pregunta a Luna si quiere que usen esa foto y con quién. Si dice que no, no se comparte." },
    { title: "Protege", detail: "Piensa en la privacidad y los sentimientos de Luna. Elige una acción que la cuide." },
    { title: "Propón una reparación", detail: "Si la foto ya se difundió, propón cómo detener los reenvíos, retirarla si es posible y apoyar a Luna sin mostrarla otra vez." },
  ] },
  S02: { title: "Conecta personas con apoyos", instructions: "Elige una persona de la historia y luego una acción de cuidado. Repite con las demás. Puedes cambiar cada conexión.", question: "¿Cómo ayudarías a Samuel sin reenviar el audio ni enfrentarte solo al grupo?", cards: [
    { title: "Samuel · persona afectada", detail: "Dice que se siente mal y deja de participar. ¿Qué necesita y cómo escuchar sin volver a difundir el audio?", portrait: "s02_portrait_samuel_affected" },
    { title: "Daniel · autor del recorte", detail: "Recorta el error para burlarse. ¿Qué responsabilidad tiene y qué podría reparar sin exponer de nuevo a Samuel?", portrait: "s02_portrait_daniel_reflective" },
    { title: "Mariana · observadora", detail: "Teme que se burlen de ella si interviene. Explora formas de acompañar y buscar ayuda sin confrontarse sola.", portrait: "s02_portrait_mariana_concerned" },
    { title: "Quienes reaccionan y reenvían", detail: "No crearon el recorte, pero sus acciones pueden ampliar su circulación. ¿Cómo pueden detener la cadena?" },
    { title: "Persona adulta de confianza", detail: "¿Qué ayuda podría pedir Mariana sin reproducir el audio ante más personas?" },
  ] },
};
