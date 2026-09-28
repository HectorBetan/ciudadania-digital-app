"use client";
import type { SurveyAnswer, SurveyQuestion as Question } from "@/lib/surveys/definition";
import { Button, Input, Textarea } from "@/components/ui";

export function SurveyQuestion({ question: q, answer, onChange, disabled }: { question: Question; answer: SurveyAnswer; onChange: (a: SurveyAnswer) => void; disabled?: boolean }) {
  const selected = answer.status === "omitted" ? [] : answer.optionIds ?? [];
  function select(id: string, checked: boolean) {
    const ids = q.type === "single" ? [id] : checked ? [...selected, id] : selected.filter(x => x !== id);
    if (!ids.length) return onChange({ status: "omitted" });
    const options = q.options.filter(o => ids.includes(o.id));
    onChange({ status: options.some(o => o.nonResponse) ? "declined" : "answered", optionIds: ids,
      ...(options.some(o => o.allowsText) && answer.status !== "omitted" && answer.otherText !== undefined ? { otherText: answer.otherText } : {}) });
  }
  return <fieldset disabled={disabled} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
    <legend className="px-2 text-lg font-semibold">{q.text}</legend>
    {q.type === "text" ? <Textarea aria-label={q.text} rows={4} maxLength={4000} value={answer.status === "omitted" ? "" : answer.text ?? ""} onChange={e => onChange(e.target.value.trim() ? { status: "answered", text: e.target.value } : { status: "omitted" })} /> :
      q.options.map(o => <div key={o.id}>
        <label className="flex min-h-12 cursor-pointer items-start gap-3 rounded-xl bg-slate-50 p-3 focus-within:ring-2 focus-within:ring-sky-600">
          <input className="mt-1 h-5 w-5 shrink-0" type={q.type === "single" ? "radio" : "checkbox"} name={q.id} value={o.id} checked={selected.includes(o.id)} onChange={e => select(o.id, e.target.checked)} />
          <span>{o.label}</span>
        </label>
        {o.allowsText && selected.includes(o.id) ? <div className="mt-2"><label htmlFor={`${q.id}-other`} className="text-sm">Completa esta opción si deseas</label><Input id={`${q.id}-other`} maxLength={1000} value={answer.status === "omitted" ? "" : answer.otherText ?? ""} onChange={e => onChange({ ...answer, status: "answered", optionIds: selected, otherText: e.target.value })} /></div> : null}
      </div>)}
    <Button type="button" variant="ghost" onClick={() => onChange({status: "omitted"})}>Dejar sin responder</Button>
    <p className="text-sm text-slate-600">{answer.status === "omitted" ? "Sin responder. Puedes continuar así." : answer.status === "declined" ? "Marcaste que prefieres no responder." : "Respuesta guardada en el borrador."}</p>
  </fieldset>;
}
