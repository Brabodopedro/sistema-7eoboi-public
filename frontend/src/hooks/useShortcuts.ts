import { useEffect } from "react";
import { resolveShortcutAction, shouldHandleShortcut } from "../utils/keyboard";

type Options = {
  enabled: boolean;
  iniciarCode: string;
  boiPassouCode: string;
  satCode: string;
  onIniciar: () => void;
  onBoiPassou: () => void;
  onSat: () => void;
};

export function useShortcuts({
  enabled,
  iniciarCode,
  boiPassouCode,
  satCode,
  onIniciar,
  onBoiPassou,
  onSat,
}: Options) {
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (!shouldHandleShortcut(event, enabled)) return;
      const action = resolveShortcutAction(event, {
        iniciar: iniciarCode,
        boiPassou: boiPassouCode,
        sat: satCode,
      });
      if (!action) return;
      event.preventDefault();
      if (action === "INICIAR") onIniciar();
      if (action === "BOI_PASSOU") onBoiPassou();
      if (action === "SAT") onSat();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [enabled, iniciarCode, boiPassouCode, satCode, onIniciar, onBoiPassou, onSat]);
}
