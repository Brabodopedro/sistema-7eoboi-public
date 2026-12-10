import { describe, expect, it } from "vitest";
import {
  isTypingTarget,
  resolveShortcutAction,
  shouldHandleShortcut,
  validateShortcutConflict,
} from "./keyboard";

function keyEvent(partial: Partial<KeyboardEvent> & { code: string }): KeyboardEvent {
  return {
    repeat: false,
    target: document.body,
    ...partial,
  } as KeyboardEvent;
}

const codes = { iniciar: "F7", boiPassou: "F8", sat: "F9" };

describe("atalhos", () => {
  it("reconhece INICIAR, BOI PASSOU e SAT", () => {
    expect(resolveShortcutAction(keyEvent({ code: "F7" }), codes)).toBe("INICIAR");
    expect(resolveShortcutAction(keyEvent({ code: "F8" }), codes)).toBe("BOI_PASSOU");
    expect(resolveShortcutAction(keyEvent({ code: "F9" }), codes)).toBe("SAT");
  });

  it("ignora key repeat", () => {
    const event = keyEvent({ code: "F8", repeat: true });
    expect(shouldHandleShortcut(event, true)).toBe(false);
  });

  it("ignora atalho com input focado", () => {
    const input = document.createElement("input");
    document.body.appendChild(input);
    expect(isTypingTarget(input)).toBe(true);
    const event = keyEvent({ code: "F8", target: input });
    expect(shouldHandleShortcut(event, true)).toBe(false);
    input.remove();
  });

  it("ignora atalho em textarea, select e contenteditable", () => {
    const textarea = document.createElement("textarea");
    const select = document.createElement("select");
    const div = document.createElement("div");
    div.setAttribute("contenteditable", "true");
    expect(isTypingTarget(textarea)).toBe(true);
    expect(isTypingTarget(select)).toBe(true);
    expect(isTypingTarget(div)).toBe(true);
  });

  it("rejeita conflito da mesma tecla", () => {
    expect(
      validateShortcutConflict([
        { code: "F8", label: "F8", nome: "INICIAR" },
        { code: "F8", label: "F8", nome: "BOI PASSOU" },
        { code: "F9", label: "F9", nome: "SAT" },
      ]),
    ).toBe("A tecla F8 já está sendo utilizada por INICIAR.");
    expect(
      validateShortcutConflict([
        { code: "F7", label: "F7", nome: "INICIAR" },
        { code: "F8", label: "F8", nome: "BOI PASSOU" },
        { code: "F9", label: "F9", nome: "SAT" },
      ]),
    ).toBeNull();
  });

  it("não executa se o contexto estiver desabilitado", () => {
    expect(shouldHandleShortcut(keyEvent({ code: "F8" }), false)).toBe(false);
  });
});
