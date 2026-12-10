export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (
    target.isContentEditable ||
    target.contentEditable === "true" ||
    target.getAttribute("contenteditable") === "true"
  ) {
    return true;
  }
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
}

export function shouldHandleShortcut(event: KeyboardEvent, enabled: boolean): boolean {
  if (!enabled) return false;
  if (event.repeat) return false;
  if (isTypingTarget(event.target)) return false;
  return true;
}

export function resolveShortcutAction(
  event: KeyboardEvent,
  codes: { iniciar: string; boiPassou: string; sat: string },
): "INICIAR" | "BOI_PASSOU" | "SAT" | null {
  if (event.code === codes.iniciar) return "INICIAR";
  if (event.code === codes.boiPassou) return "BOI_PASSOU";
  if (event.code === codes.sat) return "SAT";
  return null;
}

export function shortcutLabel(code: string, key: string): string {
  if (code === "Space" || key === " ") return "Espaço";
  if (/^F\d{1,2}$/.test(code)) return code;
  if (code.startsWith("Key")) return code.slice(3);
  if (code.startsWith("Digit")) return code.slice(5);
  if (code.startsWith("Numpad")) return `Num ${code.slice(6)}`;
  return key.length === 1 ? key.toUpperCase() : key || code;
}

export type AtalhoAcao = { code: string; label: string; nome: string };

export function validateShortcutConflict(atalhos: AtalhoAcao[]): string | null {
  const vistos = new Map<string, string>();
  for (const atalho of atalhos) {
    const code = atalho.code.trim();
    const existente = vistos.get(code);
    if (existente) {
      return `A tecla ${atalho.label.trim() || code} já está sendo utilizada por ${existente}.`;
    }
    vistos.set(code, atalho.nome);
  }
  return null;
}
