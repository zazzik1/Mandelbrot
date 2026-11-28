import { expect } from 'vitest';
import { Decimal, toTheSameFormat } from './decimal';

describe('toTheSameFormat', () => {
    test("['2.1', '2'] -> ['2.1', '2.0']", () => {
        expect(toTheSameFormat('2.1', '2')).toEqual(['2.1', '2.0']);
    });
    test("['2', '2.1'] -> ['2.0', '2.1']", () => {
        expect(toTheSameFormat('2', '2.1')).toEqual(['2.0', '2.1']);
    });
    test("['2', '3'] -> ['2', '3']", () => {
        expect(toTheSameFormat('2', '3')).toEqual(['2', '3']);
    });
    test("['2.0', '3.0'] -> ['2.0', '3.0']", () => {
        expect(toTheSameFormat('2.0', '3.0')).toEqual(['2.0', '3.0']);
    });
    test("['0.1', '2.0'] -> ['0.1', '2.0']", () => {
        expect(toTheSameFormat('0.1', '2.0')).toEqual(['0.1', '2.0']);
    });
    test("['0.01', '2.0'] -> ['0.01', '2.00']", () => {
        expect(toTheSameFormat('0.01', '2.0')).toEqual(['0.01', '2.00']);
    });
    test("['0.01', '20.0'] -> ['00.01', '20.00']", () => {
        expect(toTheSameFormat('0.01', '20.0')).toEqual(['00.01', '20.00']);
    });
});

describe('Decimal', () => {
    test('add: 2+3 -> 5', () => {
        expect(new Decimal(2).add(3).toString()).toBe('5');
    });
    test('add: 2.0+3.0 -> 5.0', () => {
        expect(new Decimal('2.0').add('3.0').toString()).toBe('5.0');
    });
    test('add: 0.4+0.9 -> 1.3', () => {
        expect(new Decimal('0.4').add('0.9').toString()).toBe('1.3');
    });
    test('add: 20.04+0.09 -> 20.13', () => {
        expect(new Decimal('20.04').add('0.09').toString()).toBe('20.13');
    });
    test('add: 2 + -1 -> 1', () => {
        expect(new Decimal('2').add('-1').toString()).toBe('1');
    });
    test('isGreaterThan', () => {
        expect(new Decimal('30.123').isGreaterThan(2)).toBe(true);
        expect(new Decimal('2.01').isGreaterThan(2)).toBe(true);
        expect(new Decimal('1.99').isGreaterThan(2)).toBe(false);
        expect(new Decimal('2.00').isGreaterThan(2)).toBe(false);
        expect(new Decimal('2').isGreaterThan(2)).toBe(false);
    });
    test('multiply: 2 * 3 -> 6', () => {
        expect(new Decimal(2).multiply(3).toString()).toBe('6');
    });
    test('multiply: 2.0 * 3.0 -> 6', () => {
        expect(new Decimal('2.0').multiply('3.0').toString()).toBe('6');
    });
    test('multiply: 2.000123 * 30.8 -> 61.6037884', () => {
        expect(new Decimal('2.000123').multiply('30.8').toString()).toBe('61.6037884');
    });
    test('multiply: 2 * -1 -> -2', () => {
        expect(new Decimal('2').multiply('-1').toString()).toBe('-2');
    });
    test('divide: 2 / 3 -> 0.66666666', () => {
        expect(new Decimal(2).divide(3).toString()).toBe('0.666');
    });
    test('divide: 3 / 2 -> 1.5', () => {
        expect(new Decimal(3).divide(2).toString()).toBe('1.5');
    });
    test('divide: 2.000123 / 30.8 -> 61.6037884', () => {
        expect(new Decimal('2.000123').divide('30.8').toString()).toBe('0.064939058');
    });
    test('divide: 2 / -1 -> -2', () => {
        expect(new Decimal('2').divide('-1').toString()).toBe('-2');
    });
});
