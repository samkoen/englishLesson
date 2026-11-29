export function Instruction({ text }: { text?: string }) {
  if (!text) return null;
  return <p className="instruction">{text}</p>;
}
