type Numeric = string | number | Decimal;

export function toTheSameFormat(a: string, b: string): [string, string] {
    const [intA, decA = ''] = a.split('.');
    const [intB, decB = ''] = b.split('.');

    const maxIntLength = Math.max(intA.length, intB.length);
    const maxDecLength = Math.max(decA.length, decB.length);

    const format = (intPart: string, decPart: string) => {
        const paddedInt = intPart.padStart(maxIntLength, '0');
        const paddedDec = decPart.padEnd(maxDecLength, '0');

        return maxDecLength > 0 ? `${paddedInt}.${paddedDec}` : paddedInt;
    };

    return [format(intA, decA), format(intB, decB)];
}

export class Decimal {
    protected value: string;
    constructor(value: Numeric) {
        if (value instanceof Decimal) {
            this.value = value.value;
        } else if (typeof value === 'number') {
            this.value = Decimal.expandScientificNotation(value.toString());
        } else {
            this.value = value;
        }
    }

    protected static expandScientificNotation(value: string): string {
        const [coefficient, exponentString] = value.toLowerCase().split('e');

        if (!exponentString) {
            return value;
        }

        const exponent = parseInt(exponentString, 10);
        const negative = coefficient.startsWith('-');

        const unsigned = negative ? coefficient.slice(1) : coefficient;
        const decimalIndex = unsigned.indexOf('.');

        const integerPart = decimalIndex === -1 ? unsigned : unsigned.slice(0, decimalIndex);

        const fractionalPart = decimalIndex === -1 ? '' : unsigned.slice(decimalIndex + 1);

        const digits = integerPart + fractionalPart;
        const position = integerPart.length + exponent;

        let result: string;

        if (position <= 0) {
            result = `0.${'0'.repeat(-position)}${digits}`;
        } else if (position >= digits.length) {
            result = digits + '0'.repeat(position - digits.length);
        } else {
            result = `${digits.slice(0, position)}.${digits.slice(position)}`;
        }

        return `${negative ? '-' : ''}${result}`;
    }

    protected normalize(num: Decimal | number | string): Decimal {
        if (num instanceof Decimal) return num;
        return new Decimal(num);
    }
    protected _add(num: Decimal): Decimal {
        const [a, b] = toTheSameFormat(this.value, num.value);
        let result = '';
        let carry = 0;
        for (let i = b.length - 1; i >= 0; i--) {
            if (b[i] === '.') {
                result = `.${result}`;
                continue;
            }
            const res = Number(a[i]) + Number(b[i]) + carry;
            carry = Math.floor(res / 10);
            result = `${(res % 10).toString()}${result}`;
        }
        return new Decimal(result);
    }
    protected _multiply(num: Decimal): Decimal {
        const [a, b] = toTheSameFormat(this.value, num.value);

        const decimalPlaces = (a.split('.')[1]?.length ?? 0) + (b.split('.')[1]?.length ?? 0);

        const x = a.replace('.', '');
        const y = b.replace('.', '');

        const result = Array(x.length + y.length).fill(0);

        for (let i = x.length - 1; i >= 0; i--) {
            for (let j = y.length - 1; j >= 0; j--) {
                const product = Number(x[i]) * Number(y[j]) + result[i + j + 1];

                result[i + j + 1] = product % 10;
                result[i + j] += Math.floor(product / 10);
            }
        }

        let value = result.join('');

        while (value.length > 1 && value[0] === '0') {
            value = value.slice(1);
        }

        if (decimalPlaces > 0) {
            value = value.padStart(decimalPlaces + 1, '0');

            const position = value.length - decimalPlaces;
            value = `${value.slice(0, position)}.${value.slice(position)}`;

            while (value.endsWith('0')) {
                value = value.slice(0, -1);
            }

            if (value.endsWith('.')) {
                value = value.slice(0, -1);
            }
        }

        return new Decimal(value);
    }

    protected _divide(num: Decimal, precision: number): Decimal {
        const negative = this.value.startsWith('-') !== num.value.startsWith('-');

        const a = this.value.startsWith('-') ? this.value.slice(1) : this.value;

        const b = num.value.startsWith('-') ? num.value.slice(1) : num.value;

        if (b === '0' || b === '0.0') {
            throw new Error('Division by zero');
        }

        const decimalPlacesA = a.split('.')[1]?.length ?? 0;
        const decimalPlacesB = b.split('.')[1]?.length ?? 0;

        let dividend = a.replace('.', '');
        let divisor = b.replace('.', '');

        const scale = decimalPlacesB - decimalPlacesA;

        if (scale > 0) {
            dividend += '0'.repeat(scale);
        } else if (scale < 0) {
            divisor += '0'.repeat(-scale);
        }

        const stripZeros = (value: string): string => {
            while (value.length > 1 && value[0] === '0') {
                value = value.slice(1);
            }
            return value;
        };

        const subtract = (a: string, b: string): string => {
            let result = '';
            let borrow = 0;

            for (let i = a.length - 1; i >= 0; i--) {
                let digit = Number(a[i]) - borrow - Number(b[i - (a.length - b.length)] ?? '0');

                borrow = 0;

                if (digit < 0) {
                    digit += 10;
                    borrow = 1;
                }

                result = digit.toString() + result;
            }

            return stripZeros(result);
        };

        const divideDigit = (remainder: string): [string, string] => {
            let quotient = 0;

            while (
                remainder.length > divisor.length ||
                (remainder.length === divisor.length && remainder >= divisor)
            ) {
                remainder = subtract(remainder, divisor);
                quotient++;
            }

            return [quotient.toString(), remainder];
        };

        let remainder = '0';
        let result = '';

        for (const digit of dividend) {
            remainder = stripZeros(remainder + digit);

            const [quotient, nextRemainder] = divideDigit(remainder);

            result += quotient;
            remainder = nextRemainder;
        }

        if (remainder !== '0') {
            result += '.';

            for (let i = 0; i < precision && remainder !== '0'; i++) {
                remainder += '0';

                const [quotient, nextRemainder] = divideDigit(remainder);

                result += quotient;
                remainder = nextRemainder;
            }
        }

        let [integerPart, fractionalPart = ''] = result.split('.');

        integerPart = stripZeros(integerPart);

        while (fractionalPart.endsWith('0')) {
            fractionalPart = fractionalPart.slice(0, -1);
        }

        const formatted = fractionalPart ? `${integerPart}.${fractionalPart}` : integerPart;

        return new Decimal(negative && formatted !== '0' ? `-${formatted}` : formatted);
    }

    protected _substract(num: Decimal): Decimal {
        return this.add(num._multiply(new Decimal(-1)));
    }

    protected getDivisionPrecision(num: Decimal): number {
        const decimalPlacesA = this.value.split('.')[1]?.length ?? 0;
        const decimalPlacesB = num.value.split('.')[1]?.length ?? 0;

        return Math.max(decimalPlacesA, decimalPlacesB) + 3;
    }

    public add(num: Numeric): Decimal {
        return this._add(this.normalize(num));
    }
    public multiply(num: Numeric): Decimal {
        return this._multiply(this.normalize(num));
    }
    public divide(num: Numeric): Decimal {
        const decimalNum = this.normalize(num);
        const precision = this.getDivisionPrecision(decimalNum);
        return this._divide(decimalNum, precision);
    }
    public substract(num: Numeric): Decimal {
        return this._substract(this.normalize(num));
    }
    public isGreaterThan(num: number): boolean {
        const a = this.toNumber();
        return a > num;
    }
    public toNumber(): number {
        return Number(this.value);
    }
    public toString(): string {
        return this.value;
    }
}
