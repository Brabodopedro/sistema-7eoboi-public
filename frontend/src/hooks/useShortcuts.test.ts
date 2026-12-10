import { describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useShortcuts } from "./useShortcuts";

function renderAtalhos(overrides: Partial<Parameters<typeof useShortcuts>[0]> = {}) {
  const onIniciar = vi.fn();
  const onBoiPassou = vi.fn();
  const onSat = vi.fn();
  renderHook(() =>
    useShortcuts({
      enabled: true,
      iniciarCode: "F7",
      boiPassouCode: "F8",
      satCode: "F9",
      onIniciar,
      onBoiPassou,
      onSat,
      ...overrides,
    }),
  );
  return { onIniciar, onBoiPassou, onSat };
}

describe("useShortcuts", () => {
  it("dispara INICIAR, BOI PASSOU e SAT", () => {
    const { onIniciar, onBoiPassou, onSat } = renderAtalhos();
    window.dispatchEvent(new KeyboardEvent("keydown", { code: "F7", key: "F7" }));
    window.dispatchEvent(new KeyboardEvent("keydown", { code: "F8", key: "F8" }));
    window.dispatchEvent(new KeyboardEvent("keydown", { code: "F9", key: "F9" }));
    expect(onIniciar).toHaveBeenCalledTimes(1);
    expect(onBoiPassou).toHaveBeenCalledTimes(1);
    expect(onSat).toHaveBeenCalledTimes(1);
  });

  it("não dispara quando event.repeat é true", () => {
    const { onBoiPassou } = renderAtalhos();
    window.dispatchEvent(
      new KeyboardEvent("keydown", { code: "F8", key: "F8", repeat: true }),
    );
    expect(onBoiPassou).not.toHaveBeenCalled();
  });

  it("não dispara com campo de primeiro boi focado", () => {
    const input = document.createElement("input");
    input.setAttribute("aria-label", "Primeiro boi");
    document.body.appendChild(input);
    const { onSat } = renderAtalhos();
    input.dispatchEvent(
      new KeyboardEvent("keydown", { code: "F9", key: "F9", bubbles: true }),
    );
    expect(onSat).not.toHaveBeenCalled();
    input.remove();
  });
});
