import { describe, expect, it } from "vitest";
import { Quantity } from "./quantity";

describe("Quantity", () => {
  it("starts at zero and is not owned", () => {
    expect(Quantity.zero().toNumber()).toBe(0);
    expect(Quantity.zero().isOwned()).toBe(false);
  });

  it("increments by one", () => {
    expect(Quantity.of(2).increment().toNumber()).toBe(3);
  });

  it("decrements by one", () => {
    expect(Quantity.of(2).decrement().toNumber()).toBe(1);
  });

  it("clamps decrement at zero instead of going negative", () => {
    expect(Quantity.zero().decrement().toNumber()).toBe(0);
  });

  it("rejects negative or non-integer values", () => {
    expect(() => Quantity.of(-1)).toThrow();
    expect(() => Quantity.of(1.5)).toThrow();
  });

  it("rejects values above the maximum", () => {
    expect(() => Quantity.of(1000)).toThrow();
  });
});
