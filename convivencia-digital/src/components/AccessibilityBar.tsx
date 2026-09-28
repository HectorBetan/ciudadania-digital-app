type Props = {
  fontScale: number;
  highContrast: boolean;
  onFontScale: (value: number) => void;
  onContrast: () => void;
};

export default function AccessibilityBar({ fontScale, highContrast, onFontScale, onContrast }: Props) {
  return (
    <div className="accessibility-bar" aria-label="Opciones de accesibilidad">
      <span className="access-label">Ajustes de lectura</span>
      <div className="text-size-controls" aria-label="Tamaño del texto">
        <button type="button" onClick={() => onFontScale(Math.max(0.95, fontScale - 0.1))} aria-label="Disminuir tamaño de texto">A−</button>
        <button type="button" onClick={() => onFontScale(Math.min(1.35, fontScale + 0.1))} aria-label="Aumentar tamaño de texto">A+</button>
      </div>
      <button className="contrast-control" type="button" onClick={onContrast} aria-pressed={highContrast}>
        <span aria-hidden="true" className="contrast-symbol">◐</span>
        {highContrast ? 'Contraste normal' : 'Alto contraste'}
      </button>
    </div>
  );
}
