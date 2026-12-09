export interface ChemTextProps {
  text?: string;
  children?: string;
  className?: string;
}

const TOKEN_SPLIT_RE = /(CO₂|H₂O|H₂S|H₂|N₂|CH₄|SO₂|O₂|Fe₃C|C\(s\)|ΔH°₂₉₈|ΔH°|ΔG°|ΔS°)/g;
const EXACT_TOKEN_RE = /^(CO₂|H₂O|H₂S|H₂|N₂|CH₄|SO₂|O₂|Fe₃C|C\(s\)|ΔH°₂₉₈|ΔH°|ΔG°|ΔS°)$/;

function normalizeChemicalNotation(raw: string): string {
  return raw
    .replace(/\bCO2\b/g, 'CO₂')
    .replace(/\bH2O\b/g, 'H₂O')
    .replace(/\bH2S\b/g, 'H₂S')
    .replace(/\bH2\b/g, 'H₂')
    .replace(/\bN2\b/g, 'N₂')
    .replace(/\bCH4\b/g, 'CH₄')
    .replace(/\bSO2\b/g, 'SO₂')
    .replace(/\bO2\b/g, 'O₂')
    .replace(/\bFe3C\b/g, 'Fe₃C')
    .replace(/ΔH°298/g, 'ΔH°₂₉₈');
}

export function ChemText({ text, children, className }: ChemTextProps) {
  const content = text ?? children ?? '';
  const normalized = normalizeChemicalNotation(content);
  const parts = normalized.split(TOKEN_SPLIT_RE);

  return (
    <span className={className}>
      {parts.map((part, idx) =>
        EXACT_TOKEN_RE.test(part) ? (
          <span key={idx} className="chem-token">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </span>
  );
}
