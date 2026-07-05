import { ValidationError } from "../../errors";

const MIN_QUANTITY = 0;
const MAX_QUANTITY = 999;

export class Quantity {
  private constructor(private readonly value: number) {}

  static of(value: number): Quantity {
    if (!Number.isInteger(value) || value < MIN_QUANTITY || value > MAX_QUANTITY) {
      throw new ValidationError(
        `A quantidade deve ser um número inteiro entre ${MIN_QUANTITY} e ${MAX_QUANTITY}`,
      );
    }

    return new Quantity(value);
  }

  static zero(): Quantity {
    return new Quantity(0);
  }

  increment(): Quantity {
    return Quantity.of(Math.min(this.value + 1, MAX_QUANTITY));
  }

  decrement(): Quantity {
    return Quantity.of(Math.max(this.value - 1, MIN_QUANTITY));
  }

  isOwned(): boolean {
    return this.value > 0;
  }

  toNumber(): number {
    return this.value;
  }
}
