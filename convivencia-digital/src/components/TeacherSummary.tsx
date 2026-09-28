import { ChangeEvent, useId, useMemo, useState } from 'react';
import { countBy, countListValues, CsvRow, parseCsv } from '../lib/csv';

function SummaryList({ title, items }: { title: string; items: { label: string; count: number }[] }) {
  const headingId = useId();

  return (
    <section className="summary-block" aria-labelledby={headingId}>
      <h3 id={headingId}>{title}</h3>
      {items.length === 0 ? (
        <p>No hay datos para mostrar.</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.label}>
              <span>{item.label}</span>
              <strong>{item.count}</strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function TeacherSummary() {
  const [rows, setRows] = useState<CsvRow[]>([]);
  const [filter, setFilter] = useState('');
  const [message, setMessage] = useState('Importa un CSV exportado de Google Sheets para ver un resumen local.');

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = parseCsv(text);
      setRows(parsed);
      setMessage(
        parsed.length > 0
          ? `Se cargaron ${parsed.length} respuestas. El análisis permanece en este navegador.`
          : 'El archivo no contiene filas de respuestas.',
      );
    } catch (error) {
      console.error(error);
      setMessage('No fue posible leer el CSV. Revisa el archivo exportado.');
    }
  };

  const filteredRows = useMemo(() => {
    const term = filter.trim().toLocaleLowerCase('es');
    if (!term) return rows;

    return rows.filter((row) => Object.values(row).some((value) => value.toLocaleLowerCase('es').includes(term)));
  }, [filter, rows]);

  return (
    <section className="teacher-view" aria-labelledby="teacher-title">
      <div className="eyebrow">Vista docente local</div>
      <h2 id="teacher-title">Resumen para el docente</h2>
      <p>
        Esta vista ayuda a observar patrones descriptivos de la Actividad 4. No califica decisiones ni reemplaza el
        criterio pedagógico del docente.
      </p>

      <div className="import-row">
        <label className="field file-field">
          <span>Importar CSV de Google Sheets</span>
          <input type="file" accept=".csv,text/csv" onChange={handleFile} />
        </label>
        <label className="field">
          <span>Filtrar respuestas abiertas</span>
          <input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Buscar palabra o código" />
        </label>
      </div>

      <p className="status" role="status">{message}</p>

      <div className="summary-grid">
        <SummaryList title="Decisión inicial" items={countBy(rows, 'firstDecision')} />
        <SummaryList title="Voz del audio" items={countBy(rows, 'audioVoice')} />
        <SummaryList title="Segunda decisión" items={countBy(rows, 'secondDecision')} />
        <SummaryList title="Revisión" items={countBy(rows, 'reviewDecision')} />
        <SummaryList title="Cambio o mantenimiento" items={countBy(rows, 'changedDecision')} />
        <SummaryList title="Apoyos consultados" items={countListValues(rows, 'supportRequests')} />
        <SummaryList title="Perspectivas consultadas" items={countListValues(rows, 'perspectivesViewed')} />
      </div>

      <div className="table-wrap">
        <table>
          <caption>Respuestas abiertas importadas</caption>
          <thead>
            <tr>
              <th>Código</th>
              <th>Problema identificado</th>
              <th>Personas afectadas</th>
              <th>Consecuencia</th>
              <th>Decisión final</th>
              <th>Justificación</th>
              <th>Idea del audio</th>
              <th>Voz del audio</th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={8}>No hay respuestas para mostrar.</td>
              </tr>
            ) : (
              filteredRows.map((row, index) => (
                <tr key={`${row.studentCode ?? 'fila'}-${index}`}>
                  <td>{row.studentCode}</td>
                  <td>{row.mainProblem}</td>
                  <td>{row.affectedPeople}</td>
                  <td>{row.keyConsequence}</td>
                  <td>{row.finalDecision}</td>
                  <td>{row.justification}</td>
                  <td>{row.audioIdea}</td>
                  <td>{row.audioVoice}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
