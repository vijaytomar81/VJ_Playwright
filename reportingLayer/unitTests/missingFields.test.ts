import { test, expect } from '@playwright/test';

import { findMissingReportingFields } from '../excel/missingFields';
import { evidenceFields } from '../schema/evidence-schema';

const schema = [{ field: 'VRN' }, { field: 'Email' }];

const testWith = (testName: string, annotations: Record<string, string>) => ({
  testName,
  annotations,
});

test.describe('findMissingReportingFields', () => {
  test('returns nothing when every annotation is in the schema', () => {
    const missing = findMissingReportingFields(
      [testWith('A', { VRN: 'AB12 CDE', Email: 'a@example.invalid' })],
      schema
    );

    expect(missing).toEqual([]);
  });

  test('reports an annotation that is not in the schema', () => {
    const missing = findMissingReportingFields([testWith('A', { Surprise: 'x' })], schema);

    expect(missing).toEqual([
      { field: 'Surprise', value: 'x', affectedTests: ['A'], occurrences: 1 },
    ]);
  });

  test('groups identical field and value pairs across tests, sorted and de-duplicated', () => {
    const missing = findMissingReportingFields(
      [
        testWith('Zeta', { Surprise: 'x' }),
        testWith('Alpha', { Surprise: 'x' }),
        testWith('Alpha', { Surprise: 'x' }),
      ],
      schema
    );

    expect(missing).toEqual([
      { field: 'Surprise', value: 'x', affectedTests: ['Alpha', 'Zeta'], occurrences: 3 },
    ]);
  });

  test('keeps different values of the same field as separate entries', () => {
    const missing = findMissingReportingFields(
      [testWith('A', { Surprise: 'x' }), testWith('B', { Surprise: 'y' })],
      schema
    );

    expect(missing.map(({ field, value }) => [field, value])).toEqual([
      ['Surprise', 'x'],
      ['Surprise', 'y'],
    ]);
  });

  test('sorts entries by field name', () => {
    const missing = findMissingReportingFields(
      [testWith('A', { Zulu: '1', Alpha: '2', Mike: '3' })],
      schema
    );

    expect(missing.map(({ field }) => field)).toEqual(['Alpha', 'Mike', 'Zulu']);
  });

  test('never reports sensitive fields, even when they are not in the schema', () => {
    const missing = findMissingReportingFields(
      [
        testWith('A', {
          CardNumber: '4111111111111111',
          password: 'hunter2',
          ApiKey: 'k',
          AuthToken: 't',
          Visible: 'v',
        }),
      ],
      schema
    );

    expect(missing.map(({ field }) => field)).toEqual(['Visible']);
  });

  // Guards against renaming an evidence key without updating the specs that attach it.
  // A renamed key silently moves its values from the main columns to the missing-fields report.
  test('keys attached by the Athena and insurance specs are all in the evidence schema', () => {
    const attachedBySpecs = {
      AnnualCoverPolicyNumber: 'BRI123', // fetchAndAttach(getPolicyNumber, page, ...) in Athena specs
      AnnualCoverStartDate: '01/01/2026', // attachValueInTestReport in Athena specs
      InteractionID: '0123456789abcdef01234567',
      Email: 'a@example.invalid',
      NBStartTime: '12:00',
      Premium: '100.00', // insurance framework journeys
      VRN: 'AB12 CDE',
    };

    const missing = findMissingReportingFields([testWith('Spec', attachedBySpecs)], evidenceFields);

    expect(missing).toEqual([]);
  });
});
