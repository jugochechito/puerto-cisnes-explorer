import { describe, expect, it } from "vitest";
import { horarioATexto, textoAHorario, textoDias } from "@/lib/horario";

describe("horario", () => {
  it("nombra los días de forma natural", () => {
    expect(textoDias([0, 1, 2, 3, 4])).toBe("Lunes a viernes");
    expect(textoDias([0, 1, 2, 3, 4, 5, 6])).toBe("Todos los días");
    expect(textoDias([0, 2, 4])).toBe("Lunes, miércoles y viernes");
    expect(textoDias([5, 6])).toBe("Sábado y domingo");
    expect(textoDias([5])).toBe("Sábado");
  });

  it("arma el texto y lo vuelve a leer igual", () => {
    const h = {
      filas: [
        { dias: [0, 1, 2, 3, 4], tramos: [{ abre: "09:00", cierra: "13:00" }, { abre: "15:00", cierra: "19:00" }] },
        { dias: [5], tramos: [{ abre: "10:00", cierra: "14:00" }] },
      ],
      nota: "Temporada de octubre a marzo",
    };
    const texto = horarioATexto(h);
    expect(texto).toBe("Lunes a viernes: 09:00 a 13:00 y 15:00 a 19:00 · Sábado: 10:00 a 14:00 · Domingo: cerrado · Temporada de octubre a marzo");
    expect(textoAHorario(texto)).toEqual(h);
  });

  it("no rompe horarios escritos a mano", () => {
    expect(textoAHorario("Abierto casi siempre")).toBeNull();
    expect(textoAHorario("")).toEqual({ filas: [], nota: "" });
  });
});
