/**
 * Backend opcional para guardar respuestas en Google Sheets.
 *
 * Despliegue:
 * 1. Crea un Google Sheet para la Actividad 3.
 * 2. Abre Extensiones > Apps Script.
 * 3. Pega este archivo completo.
 * 4. Despliega como Aplicación web.
 *    - Ejecutar como: propietario del documento.
 *    - Acceso: según el contexto institucional.
 * 5. Copia la URL terminada en /exec en VITE_SUBMISSION_ENDPOINT.
 *
 * Nota CORS:
 * La web envía con fetch no-cors para que funcione de forma simple en sitios
 * estáticos. Por eso el navegador no puede leer la respuesta del script; si la
 * llamada no falla por red, la app muestra el envío como completado.
 */

const SHEET_NAME = 'Respuestas';

const HEADERS = [
  'submittedAt',
  'studentCode',
  'audioIdea',
  'audioVoice',
  'firstDecision',
  'usedHint',
  'supportRequests',
  'adaptiveLevel',
  'perspectivesViewed',
  'changedViewAfterNewInfo',
  'secondDecision',
  'reviewDecision',
  'mainProblem',
  'affectedPeople',
  'keyConsequence',
  'finalDecision',
  'justification',
  'changedDecision',
  'changeReason',
  'briefResponseFlags',
];

const REQUIRED_TEXT_FIELDS = [
  'studentCode',
  'audioIdea',
  'firstDecision',
  'changedViewAfterNewInfo',
  'secondDecision',
  'reviewDecision',
  'mainProblem',
  'keyConsequence',
  'finalDecision',
  'justification',
  'changedDecision',
  'changeReason',
];

function doGet() {
  return jsonResponse({
    ok: true,
    message: 'Endpoint activo para la Actividad 3. Usa POST desde la aplicación web.',
  });
}

function doPost(e) {
  try {
    const payload = parsePayload(e);
    const validationErrors = validatePayload(payload);

    if (validationErrors.length > 0) {
      return jsonResponse({ ok: false, errors: validationErrors });
    }

    const sheet = getResponseSheet();
    const headers = ensureHeaders(sheet);
    sheet.appendRow(rowFromPayload(payload, headers));

    return jsonResponse({ ok: true });
  } catch (error) {
    return jsonResponse({
      ok: false,
      error: String(error && error.message ? error.message : error),
    });
  }
}

function parsePayload(e) {
  const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
  const data = JSON.parse(raw);
  return data && typeof data === 'object' ? data : {};
}

function validatePayload(data) {
  const errors = [];

  REQUIRED_TEXT_FIELDS.forEach(function (field) {
    if (!String(data[field] || '').trim()) {
      errors.push('Falta ' + field);
    }
  });

  if (!Array.isArray(data.affectedPeople) || data.affectedPeople.length === 0) {
    errors.push('Falta affectedPeople');
  }

  ['supportRequests', 'perspectivesViewed', 'briefResponseFlags'].forEach(function (field) {
    if (data[field] !== undefined && !Array.isArray(data[field])) {
      errors.push(field + ' debe ser una lista');
    }
  });

  return errors;
}

function getResponseSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
}

function ensureHeaders(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    return HEADERS.slice();
  }

  const currentHeaderRange = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1));
  let currentHeaders = currentHeaderRange.getValues()[0].map(function (value) {
    return String(value || '').trim();
  });
  const missingHeaders = HEADERS.filter(function (header) {
    return currentHeaders.indexOf(header) === -1;
  });

  if (missingHeaders.length > 0) {
    sheet.getRange(1, currentHeaders.length + 1, 1, missingHeaders.length).setValues([missingHeaders]);
    currentHeaders = currentHeaders.concat(missingHeaders);
  }

  return currentHeaders;
}

function rowFromPayload(data, headers) {
  return headers.map(function (header) {
    const value = data[header];

    if (header === 'submittedAt') {
      return value || new Date().toISOString();
    }

    if (Array.isArray(value)) {
      return value.join(' | ');
    }

    if (typeof value === 'boolean') {
      return value ? 'TRUE' : 'FALSE';
    }

    return value === undefined || value === null ? '' : String(value);
  });
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}
