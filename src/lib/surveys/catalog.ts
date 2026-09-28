export type SurveyId = "student-characterization" | "family-characterization";
export const surveyCatalog = {
  "student-characterization": {
    type: "student_characterization",
    title: "Encuesta de caracterización de estudiantes",
    shortTitle: "Encuesta estudiantil",
    participantPath: "/encuesta",
    preparation: "Antes de aplicar la encuesta al grupo, verifica los acuerdos éticos y la entrega de la tarjeta de apoyo separada prevista en el instrumento. No registres nombres aquí.",
  },
  "family-characterization": {
    type: "family_characterization",
    title: "Encuesta de caracterización de familias",
    shortTitle: "Encuesta de familias",
    participantPath: "/encuesta-familias",
    preparation: "Antes de compartir el acceso, verifica el protocolo institucional de participación de las familias. Esta encuesta permite omitir preguntas o retirarse; no solicita datos de identidad ni se vincula con respuestas estudiantiles.",
  },
} as const;
