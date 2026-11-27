export class Decimal {
    value: string; // TODO: decide if it is better to store the number internally as string or BigInt (base + exponent as two different numbers)
    constructor(value: string | number) {
        if (typeof value === 'number') {
            this.value = value.toString(); // TODO: change it so that it transforms 1e-300 to '0.00000000...1' instead of to '1e-300'
        } else {
            this.value = value;
        }
    }
    // TODO: implement it
    add(num: Decimal): Decimal {
        return new Decimal(num.value);
    }
    // TODO: implement it
    multiply(num: Decimal): Decimal {
        return new Decimal(num.value);
    }
    // TODO: implement it
    divide(num: Decimal): Decimal {
        return new Decimal(num.value);
    }
    // TODO: implement it
    isGreaterThan(num: Decimal): boolean {
        return false;
    }
    substract(num: Decimal): Decimal {
        return this.add(num.multiply(new Decimal(-1)));
    }
    toNumber(): number {
        return Number(this.value);
    }
    toString(): string {
        return this.value;
    }
}
