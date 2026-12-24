import { describe, it, expect } from 'vitest';

import { colorize, colorizeToArray } from '../lib/colorize.js';

describe('colorizeToArray', () => {
  it("should return ' <value>' for a scalar value", () => {
    expect(colorizeToArray(42)).toEqual([' 42']);
  });

  it("should return ' <value>' for 'null' value", () => {
    expect(colorizeToArray(null)).toEqual([' null']);
  });

  it("should return ' <value>' for 'false' value", () => {
    expect(colorizeToArray(false)).toEqual([' false']);
  });

  it("should return '-<old value>', '+<new value>' for a scalar diff", () => {
    expect(['-42', '+10']).toEqual(colorizeToArray({ __old: 42, __new: 10 }));
  });

  it("should return '-<old value>', '+<new value>' for 'null' and 'false' diff", () => {
    console.log(colorizeToArray({ __old: false, __new: null }));
    expect(colorizeToArray({ __old: false, __new: null })).toEqual(['-false', '+null']);
  });

  it("should return '-<removed key>: <removed value>' for an object diff with a removed key", () => {
    expect([' {', '-  foo: 42', ' }']).toEqual(colorizeToArray({ foo__deleted: 42 }));
  });

  it("should return '+<added key>: <added value>' for an object diff with an added key", () => {
    expect(colorizeToArray({ foo__added: 42 })).toEqual([' {', '+  foo: 42', ' }']);
  });

  it("should return '+<added key>: <added value>' for an object diff with an added key with 'null' value", () => {
    expect(colorizeToArray({ foo__added: null })).toEqual([' {', '+  foo: null', ' }']);
  });

  it("should return '+<added key>: <added value>' for an object diff with an added key with 'false' value", () => {
    expect(colorizeToArray({ foo__added: false })).toEqual([' {', '+  foo: false', ' }']);
  });

  it("should return '+<added key>: <added stringified value>' for an object diff with an added key and a non-scalar value", () => {
    expect(colorizeToArray({ foo__added: { bar: 42 } })).toEqual([' {', '+  foo: {', '+    bar: 42', '+  }', ' }']);
  });

  it("should return ' <modified key>: <colorized diff>' for an object diff with a modified key", () => {
    expect([' {', '-  foo: 42', '+  foo: 10', ' }']).toEqual(colorizeToArray({ foo: { __old: 42, __new: 10 } }));
  });

  it("should return '+<inserted item>' for an array diff", () => {
    expect(
      colorizeToArray([
        [' ', 10],
        ['+', 20],
        [' ', 30],
      ])
    ).toEqual([' [', '   10', '+  20', '   30', ' ]']);
  });

  it("should return '-<deleted item>' for an array diff", () => {
    expect(
      colorizeToArray([
        [' ', 10],
        ['-', 20],
        [' ', 30],
      ])
    ).toEqual([' [', '   10', '-  20', '   30', ' ]']);
  });

  it('should handle an array diff with subobject diff', () => {
    const input = [[' '], ['~', { foo__added: 42 }], [' ']];
    const expected = [' [', '   ...', '   {', '+    foo: 42', '   }', '   ...', ' ]'];
    expect(colorizeToArray(input)).toEqual(expected);
  });

  it("should collapse long sequences of identical subobjects into one '...'", () => {
    const input = [[' '], [' '], [' '], [' '], [' '], [' '], [' '], ['~', { foo__added: 42 }], [' ']];
    const expected = [' [', '   ... (7 entries)', '   {', '+    foo: 42', '   }', '   ...', ' ]'];
    expect(colorizeToArray(input, { maxElisions: 5 })).toEqual(expected);
  });
});

describe('colorize', () => {
  it('should return a string with ANSI escapes', () => {
    expect(colorize({ foo: { __old: 42, __new: 10 } })).toBe(' {\n\u001b[31m-  foo: 42\u001b[39m\n\u001b[32m+  foo: 10\u001b[39m\n }\n');
  });

  it('should return a string without ANSI escapes on { color: false }', () => {
    expect(colorize({ foo: { __old: 42, __new: 10 } }, { color: false })).toBe(' {\n-  foo: 42\n+  foo: 10\n }\n');
  });
});
