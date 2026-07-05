import type { ExportRow } from "@pokemanager/domain";
import { describe, expect, it } from "vitest";
import { buildMyp } from "./myp";

function row(overrides: Partial<ExportRow> = {}): ExportRow {
  return {
    collectionName: "Perfect Order",
    name: "Meowth ex",
    code: "121/88",
    owned: false,
    setCode: "POR",
    number: "121",
    printedTotal: 88,
    ...overrides,
  };
}

describe("buildMyp", () => {
  it("formats a line as `1 #<name> <CODE> <number>/<total>`", () => {
    expect(buildMyp([row()])).toBe("1 #Meowth ex POR 121/088");
  });

  it("always uses quantity 1 regardless of ownership", () => {
    expect(buildMyp([row({ owned: true })])).toBe("1 #Meowth ex POR 121/088");
  });

  it("zero-pads low numbers to at least three digits", () => {
    expect(buildMyp([row({ name: "Pikachu", number: "7" })])).toBe("1 #Pikachu POR 007/088");
  });

  it("widens padding to fit numbers longer than the total (secret rares)", () => {
    expect(buildMyp([row({ number: "121", printedTotal: 88 })])).toBe("1 #Meowth ex POR 121/088");
  });

  it("pads to the total width when the total has more than three digits", () => {
    expect(buildMyp([row({ name: "Iron Hands ex", setCode: "DRI", number: "70", printedTotal: 182 })])).toBe(
      "1 #Iron Hands ex DRI 070/182",
    );
  });

  it("leaves non-numeric numbers untouched while still padding the total", () => {
    expect(buildMyp([row({ name: "Radiant Charizard", setCode: "TG", number: "TG12", printedTotal: 30 })])).toBe(
      "1 #Radiant Charizard TG TG12/030",
    );
  });

  it("skips rows whose set has no MYP code", () => {
    const rows = [row(), row({ name: "No Code", setCode: null })];
    expect(buildMyp(rows)).toBe("1 #Meowth ex POR 121/088");
  });

  it("joins multiple rows with newlines", () => {
    const rows = [row(), row({ name: "Pikachu", number: "7" })];
    expect(buildMyp(rows)).toBe("1 #Meowth ex POR 121/088\n1 #Pikachu POR 007/088");
  });

  it("returns an empty string when there are no rows", () => {
    expect(buildMyp([])).toBe("");
  });
});
