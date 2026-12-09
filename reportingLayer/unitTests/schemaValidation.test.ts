import { test, expect } from '@playwright/test';

import { evidenceFields } from '../schema/evidence-schema';
import { summarySchema } from '../schema/summary-schema';
import { validateReportingSchemas, validateSchemaFields } from '../validator/schemaValidation';

test.describe('validateSchemaFields', () => {
  test('accepts unique identifiers and labels', () => {
    const errors = validateSchemaFields('x.ts', [
      { field: 'a', label: 'A' },
      { field: 'b', label: 'B' },
    ]);

    expect(errors).toEqual([]);
  });

  test('rejects a duplicate field identifier, ignoring case and surrounding whitespace', () => {
    const errors = validateSchemaFields('x.ts', [
      { field: 'Policy', label: 'One' },
      { field: '  policy ', label: 'Two' },
    ]);

    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('Duplicate field identifier');
    expect(errors[0]).toContain('x.ts');
  });

  test('rejects a duplicate label, ignoring case and surrounding whitespace', () => {
    const errors = validateSchemaFields('x.ts', [
      { field: 'a', label: 'Policy Number' },
      { field: 'b', label: ' policy number' },
    ]);

    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('Duplicate label');
  });

  test('reports a field and a label duplicate separately', () => {
    const errors = validateSchemaFields('x.ts', [
      { field: 'a', label: 'A' },
      { field: 'a', label: 'A' },
    ]);

    expect(errors).toHaveLength(2);
  });
});

test.describe('configured reporting schemas', () => {
  test('evidence and summary schemas have no duplicate fields or labels', () => {
    expect(validateReportingSchemas()).toEqual([]);
  });

  test('evidence fields are sorted by order', () => {
    const orders = evidenceFields.map(({ order }) => order);

    expect(orders).toEqual([...orders].sort((a, b) => a - b));
  });

  test('evidence field orders stay within their documented ranges', () => {
    const outOfRange = evidenceFields.filter(({ order }) => order < 1 || order > 999);

    expect(outOfRange).toEqual([]);
  });

  test('summary sections have unique names and orders', () => {
    const names = summarySchema.map(({ section }) => section);
    const orders = summarySchema.map(({ order }) => order);

    expect(new Set(names).size).toBe(names.length);
    expect(new Set(orders).size).toBe(orders.length);
  });
});
