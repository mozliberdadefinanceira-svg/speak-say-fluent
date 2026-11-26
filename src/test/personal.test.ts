import { beforeEach, describe, expect, it } from "vitest";
import {
  DEFAULT_PERSONAL_ITEMS, clearCustomPersonalItems, dailyPersonalItems,
  localDay, translateObjectName,
} from "@/lib/personal";

beforeEach(() => {
  localStorage.clear();
  clearCustomPersonalItems();
});

describe("personal objects", () => {
  it("starts with the four requested practical objects", () => {
    expect(DEFAULT_PERSONAL_ITEMS.map((item) => [item.en, item.pt])).toEqual([
      ["Cell phone", "Telemóvel"], ["Water", "Água"], ["Key", "Chave"], ["Bed", "Cama"],
    ]);
    expect(DEFAULT_PERSONAL_ITEMS[0]?.br).toBe("Celular");
  });

  it("suggests American English offline for Mozambican and Brazilian names", () => {
    expect(translateObjectName("telemóvel")).toBe("Cell phone");
    expect(translateObjectName("Celular")).toBe("Cell phone");
    expect(translateObjectName("água")).toBe("Water");
    expect(translateObjectName("objeto sem tradução conhecida")).toBeNull();
  });

  it("keeps the same one-to-two-object warm-up throughout the local day", () => {
    const day = localDay(new Date(2026, 10, 26));
    const first = dailyPersonalItems(DEFAULT_PERSONAL_ITEMS, day);
    expect(first).toHaveLength(2);
    expect(dailyPersonalItems(DEFAULT_PERSONAL_ITEMS, day)).toEqual(first);
  });
});
