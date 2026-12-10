import { describe, expect, it } from "vitest";
import { buscar, categoriaDeBusqueda, normalizar } from "@/lib/directorio";
import { DEMO_DIRECTORIO as L } from "@/lib/directorio-demo";

const nombres = (q: string, cat?: string) => buscar(L, q, cat).map((r) => r.nombre);

describe("buscador del directorio", () => {
  it("ignora tildes y mayúsculas", () => {
    expect(normalizar("Cabaña ÉPICA")).toBe("cabana epica");
  });

  it("encuentra un local por un plato de su carta, en plural", () => {
    const r = buscar(L, "hamburguesas");
    expect(r[0].nombre).toContain("Burger Austral");
    expect(r[0].coincidenciaCarta).toBe("Hamburguesa clásica");
  });

  it("entiende búsquedas por categoría con palabras comunes", () => {
    expect(categoriaDeBusqueda("dónde dormir")).toBe("hospedaje");
    expect(categoriaDeBusqueda("cabañas")).toBe("hospedaje");
    const r = nombres("cabañas");
    expect(r).toContain("Hostal Bahía (ejemplo)"); // es hospedaje aunque no diga "cabaña"
    expect(r[0]).toContain("Cabañas Los Coigües"); // el que lo nombra va primero
  });

  it("filtra por categoría", () => {
    expect(nombres("", "restaurantes")).toHaveLength(3);
    expect(nombres("", "experiencias")).toEqual(["Sendero Piedra del Gato (ejemplo)"]);
  });

  it("sin texto ordena por mejor calificación", () => {
    const r = buscar(L, "", "restaurantes");
    expect(r.map((x) => x.promedio)).toEqual([4.8, 4.7, 4.4]);
  });

  it("no devuelve nada si una palabra no aparece", () => {
    expect(nombres("hamburguesa sushi")).toEqual([]);
  });
});

describe("búsquedas específicas", () => {
  it("“café” encuentra solo lo que sirve café, no todos los restaurantes", () => {
    expect(nombres("café")).toEqual(["Café Cisne Negro (ejemplo)"]);
  });
});
