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
        const negativeA = this.value.startsWith('-');
        const negativeB = num.value.startsWith('-');

        const a = negativeA ? this.value.slice(1) : this.value;
        const b = negativeB ? num.value.slice(1) : num.value;

        const [x, y] = toTheSameFormat(a, b);

        let result = '';
        let carry = 0;

        // Same signs: addition
        if (negativeA === negativeB) {
            for (let i = y.length - 1; i >= 0; i--) {
                if (y[i] === '.') {
                    result = `.${result}`;
                    continue;
                }

                const sum = Number(x[i]) + Number(y[i]) + carry;

                carry = Math.floor(sum / 10);
                result = `${sum % 10}${result}`;
            }

            if (carry) {
                result = `${carry}${result}`;
            }

            return new Decimal(negativeA ? `-${result}` : result);
        }

        // Different signs: subtraction
        let larger = x;
        let smaller = y;
        let negative = negativeA;

        const compare = (first: string, second: string): number => {
            const firstDigits = first.replace('.', '');
            const secondDigits = second.replace('.', '');

            if (firstDigits.length !== secondDigits.length) {
                return firstDigits.length > secondDigits.length ? 1 : -1;
            }

            return firstDigits === secondDigits ? 0 : firstDigits > secondDigits ? 1 : -1;
        };

        const comparison = compare(x, y);

        if (comparison === 0) {
            return new Decimal('0');
        }

        if (comparison < 0) {
            larger = y;
            smaller = x;
            negative = negativeB;
        }

        const [first, second] = toTheSameFormat(larger, smaller);

        result = '';
        let borrow = 0;

        for (let i = second.length - 1; i >= 0; i--) {
            if (second[i] === '.') {
                result = `.${result}`;
                continue;
            }

            let difference = Number(first[i]) - Number(second[i]) - borrow;

            borrow = 0;

            if (difference < 0) {
                difference += 10;
                borrow = 1;
            }

            result = `${difference}${result}`;
        }

        while (result.length > 1 && result[0] === '0' && result[1] !== '.') {
            result = result.slice(1);
        }

        return new Decimal(negative ? `-${result}` : result);
    }

    protected _multiply(num: Decimal, precision?: number): Decimal {
        const negative = this.value.startsWith('-') !== num.value.startsWith('-');

        const a = this.value.startsWith('-') ? this.value.slice(1) : this.value;
        const b = num.value.startsWith('-') ? num.value.slice(1) : num.value;

        const [formattedA, formattedB] = toTheSameFormat(a, b);

        const decimalPlaces =
            (formattedA.split('.')[1]?.length ?? 0) + (formattedB.split('.')[1]?.length ?? 0);

        const x = formattedA.replace('.', '');
        const y = formattedB.replace('.', '');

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
        }

        if (precision !== undefined) {
            const [integerPart, fractionalPart = ''] = value.split('.');

            if (fractionalPart.length > precision) {
                const kept = fractionalPart.slice(0, precision);
                const nextDigit = Number(fractionalPart[precision]);

                const digits = (integerPart + kept).split('').map(Number);

                if (nextDigit >= 5) {
                    for (let i = digits.length - 1; i >= 0; i--) {
                        digits[i]++;

                        if (digits[i] < 10) break;

                        digits[i] = 0;

                        if (i === 0) digits.unshift(0);
                    }
                }

                const rounded = digits.join('');

                if (precision === 0) {
                    value = rounded;
                } else {
                    const padded = rounded.padStart(precision + 1, '0');
                    value = `${padded.slice(0, -precision)}.${padded.slice(-precision)}`;
                }
            }
        }

        if (value.includes('.')) {
            value = value.replace(/0+$/, '').replace(/\.$/, '');
        }

        if (negative && value !== '0') {
            value = `-${value}`;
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

    // TODO: optimize instead of using add(multiply(-1))
    protected _substract(num: Decimal): Decimal {
        return this.add(num._multiply(new Decimal(-1)));
    }

    public static getPrecisionSuggestion(a: Decimal, b: Decimal): number {
        const decimalPlacesA = a.value.split('.')[1]?.length ?? 0;
        const decimalPlacesB = b.value.split('.')[1]?.length ?? 0;

        return Math.max(decimalPlacesA, decimalPlacesB) + 3;
    }

    public add(num: Numeric): Decimal {
        return this._add(this.normalize(num));
    }
    public multiply(num: Numeric, precision?: number): Decimal {
        const decimalNum = this.normalize(num);
        return this._multiply(
            decimalNum,
            precision ?? Decimal.getPrecisionSuggestion(decimalNum, this),
        );
    }
    public divide(num: Numeric): Decimal {
        const decimalNum = this.normalize(num);
        const precision = Decimal.getPrecisionSuggestion(decimalNum, this);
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
