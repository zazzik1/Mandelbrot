type Numeric = string | number | Decimal;
export class Decimal {
    value: string; // TODO: decide if it is better to store the number internally as string or BigInt (base + exponent as two different numbers)
    constructor(value: Numeric) {
        if (value instanceof Decimal) {
            this.value = value.value;
        } else if (typeof value === 'number') {
            this.value = value.toString(); // TODO: change it so that it transforms 1e-300 to '0.00000000...1' instead of to '1e-300'
        } else {
            this.value = value;
        }
    }

    protected normalize(num: Decimal | number | string): Decimal {
        if (num instanceof Decimal) return num;
        return new Decimal(num);
    }
    // TODO: implement it
    protected _add(num: Decimal): Decimal {
        return new Decimal(num.value);
    }
    // TODO: implement it
    protected _multiply(num: Decimal): Decimal {
        return new Decimal(num.value);
    }
    // TODO: implement it
    protected _divide(num: Decimal): Decimal {
        return new Decimal(num.value);
    }
    protected _substract(num: Decimal): Decimal {
        return this.add(num._multiply(new Decimal(-1)));
    }

    public add(num: Numeric): Decimal {
        return this._add(this.normalize(num));
    }
    public multiply(num: Numeric): Decimal {
        return this._multiply(this.normalize(num));
    }
    public divide(num: Numeric): Decimal {
        return this._divide(this.normalize(num));
    }
    public substract(num: Numeric): Decimal {
        return this._substract(this.normalize(num));
    }
    // TODO: implement it
    public isGreaterThan(num: number): boolean {
        return false;
    }
    public toNumber(): number {
        return Number(this.value);
    }
    public toString(): string {
        return this.value;
    }
}
