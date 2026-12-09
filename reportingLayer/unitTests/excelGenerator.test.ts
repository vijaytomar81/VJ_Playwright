import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { test, expect } from "@playwright/test";
import ExcelJS from "exceljs";

import {
  generateEvidenceExcel,
  type ExcelEvidenceTest,
} from "../excel/excelGenerator";

const EXCEL_CELL_MAX_LENGTH = 32767;
const TRUNCATION_SUFFIX =
  "\n[Truncated for Excel; see native reports for full details]";
const LONE_SURROGATE =
  /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;

const evidenceSchema = [
  { field: "scenarioName", label: "Scenario Name", order: 2 },
  { field: "status", label: "Status", order: 3 },
  { field: "VRN", label: "VRN", order: 1 },
  { field: "CardNumber", label: "Card Number", order: 4 },
  { field: "error", label: "Error", order: 5 },
  {
    field: "screenshot",
    label: "Screenshot",
    order: 6,
    type: "hyperlink" as const,
    linkText: "View Screenshot",
  },
];

const summarySchema = [
  {
    section: "Run",
    order: 1,
    fields: [
      { field: "runId", label: "Run Id", order: 1 },
      { field: "headless", label: "Headless", order: 2 },
    ],
  },
];

function evidenceTest(
  overrides: Partial<ExcelEvidenceTest> & {
    values?: Record<string, unknown>;
  } = {},
): ExcelEvidenceTest {
  return {
    testId: "t1",
    testName: "Test one",
    status: "passed",
    retry: 0,
    annotations: {},
    ...overrides,
    values: {
      scenarioName: "Test one",
      status: "passed",
      VRN: "AB12 CDE",
      CardNumber: "4111111111111111",
      ...overrides.values,
    },
  };
}

async function generate(
  tests: readonly ExcelEvidenceTest[],
): Promise<ExcelJS.Workbook> {
  const directory = mkdtempSync(join(tmpdir(), "reporting-unit-"));

  try {
    const outputFile = join(directory, "evidence.xlsx");

    await generateEvidenceExcel({
      outputFile,
      project: "unit",
      product: "motor",
      evidenceSchema,
      summarySchema,
      summaryData: { runId: "123", headless: true },
      tests,
    });

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(outputFile);

    return workbook;
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

const sheetNames = (workbook: ExcelJS.Workbook): string[] =>
  workbook.worksheets.map((sheet) => sheet.name);

/**
 * Returns a worksheet or fails with a descriptive error.
 */
function getWorksheet(
  workbook: ExcelJS.Workbook,
  sheetName: string,
): ExcelJS.Worksheet {
  const sheet = workbook.getWorksheet(sheetName);

  if (!sheet) {
    throw new Error(`Worksheet not found: ${sheetName}`);
  }

  return sheet;
}

/**
 * Returns the populated headers in worksheet column order.
 */
function getHeaders(workbook: ExcelJS.Workbook, sheetName: string): string[] {
  const headers: string[] = [];

  getWorksheet(workbook, sheetName)
    .getRow(1)
    .eachCell((cell) => {
      headers.push(String(cell.value));
    });

  return headers;
}

/**
 * Resolves a detail cell using its schema-defined header.
 * Avoids hardcoded column positions when unused fields are excluded.
 */
function getDetailCell(
  workbook: ExcelJS.Workbook,
  sheetName: string,
  header: string,
  row: number = 2,
): ExcelJS.Cell {
  const sheet = getWorksheet(workbook, sheetName);

  let column = 0;

  sheet.getRow(1).eachCell((cell, columnNumber) => {
    if (cell.value === header) {
      column = columnNumber;
    }
  });

  if (column === 0) {
    throw new Error(`Column not found: ${header} in worksheet ${sheetName}`);
  }

  return sheet.getCell(row, column);
}

test.describe("generateEvidenceExcel layout", () => {
  test("writes the summary and only the sheet for the status that is present", async () => {
    const workbook = await generate([evidenceTest()]);

    expect(sheetNames(workbook)).toEqual(["Summary", "Passed"]);
  });

  test("adds an All sheet when more than one status is present", async () => {
    const workbook = await generate([
      evidenceTest({ testId: "t1", status: "passed" }),
      evidenceTest({
        testId: "t2",
        testName: "Test two",
        status: "failed",
        values: {
          scenarioName: "Test two",
          status: "failed",
        },
      }),
    ]);

    expect(sheetNames(workbook)).toEqual([
      "Summary",
      "All",
      "Passed",
      "Failed",
    ]);

    expect(workbook.getWorksheet("All")?.rowCount).toBe(3);
  });

  test("orders columns by schema order and uses schema labels as headers", async () => {
    const workbook = await generate([evidenceTest()]);

    expect(getHeaders(workbook, "Passed")).toEqual([
      "VRN",
      "Scenario Name",
      "Status",
    ]);
  });

  test("puts each value under its schema column", async () => {
    const workbook = await generate([evidenceTest()]);

    expect(getDetailCell(workbook, "Passed", "VRN").value).toBe("AB12 CDE");

    expect(getDetailCell(workbook, "Passed", "Scenario Name").value).toBe(
      "Test one",
    );
  });

  test("leaves sensitive fields out of the detail sheet", async () => {
    const workbook = await generate([evidenceTest()]);
    const headers = getHeaders(workbook, "Passed");

    expect(headers).not.toContain("Card Number");

    expect(
      JSON.stringify(workbook.getWorksheet("Passed")?.getSheetValues()),
    ).not.toContain("4111111111111111");
  });

  test("writes summary labels and formatted values", async () => {
    const workbook = await generate([evidenceTest()]);
    const summary = workbook.getWorksheet("Summary");
    const cells = new Map<string, unknown>();

    summary?.eachRow((row) =>
      cells.set(String(row.getCell(1).value), row.getCell(2).value),
    );

    expect(cells.get("Run Id")).toBe("run-123");
    expect(cells.get("Headless")).toBe("Yes");
  });

  test("excludes evidence columns without populated values", async () => {
    const workbook = await generate([
      evidenceTest({
        values: {
          error: "   ",
          screenshot: null,
        },
      }),
    ]);

    expect(getHeaders(workbook, "Passed")).toEqual([
      "VRN",
      "Scenario Name",
      "Status",
    ]);
  });

  test("retains populated evidence columns across all detail worksheets", async () => {
    const workbook = await generate([
      evidenceTest({
        testId: "t1",
        status: "passed",
      }),
      evidenceTest({
        testId: "t2",
        testName: "Test two",
        status: "failed",
        values: {
          scenarioName: "Test two",
          status: "failed",
          error: "Test execution failed",
          screenshot: "screenshots/001-test-failed.png",
        },
      }),
    ]);

    const expectedHeaders = [
      "VRN",
      "Scenario Name",
      "Status",
      "Error",
      "Screenshot",
    ];

    for (const sheetName of ["All", "Passed", "Failed"]) {
      expect(getHeaders(workbook, sheetName)).toEqual(expectedHeaders);
    }

    expect(getDetailCell(workbook, "Failed", "Error").value).toBe(
      "Test execution failed",
    );

    expect(getDetailCell(workbook, "Failed", "Screenshot").value).toMatchObject(
      {
        text: "View Screenshot",
        hyperlink: "screenshots/001-test-failed.png",
      },
    );
  });

  test("retains evidence columns containing zero or false", async () => {
    const workbook = await generate([
      evidenceTest({
        values: {
          VRN: 0,
          error: false,
        },
      }),
    ]);

    expect(getDetailCell(workbook, "Passed", "VRN").value).toBe(0);
    expect(getDetailCell(workbook, "Passed", "Error").value).toBe(false);
  });
});

test.describe("generateEvidenceExcel missing reporting fields", () => {
  test("adds no sheet when every annotation is in the schema", async () => {
    const workbook = await generate([
      evidenceTest({ annotations: { VRN: "AB12 CDE" } }),
    ]);

    expect(sheetNames(workbook)).not.toContain("Missing Reporting Fields");
  });

  test("does not report unused schema fields as missing reporting fields", async () => {
    const workbook = await generate([
      evidenceTest({
        annotations: { error: "" },
        values: { error: "" },
      }),
    ]);

    expect(getHeaders(workbook, "Passed")).not.toContain("Error");
    expect(sheetNames(workbook)).not.toContain("Missing Reporting Fields");
  });

  test("lists annotations that are not in the schema", async () => {
    const workbook = await generate([
      evidenceTest({ annotations: { Surprise: "x" } }),
    ]);

    const sheet = workbook.getWorksheet("Missing Reporting Fields");

    expect(sheet?.getRow(2).getCell(1).value).toBe("Surprise");
    expect(sheet?.getRow(2).getCell(2).value).toBe("x");
    expect(sheet?.getRow(2).getCell(3).value).toBe("Test one");
    expect(sheet?.getRow(2).getCell(4).value).toBe(1);
  });
});

test.describe("generateEvidenceExcel cell length protection", () => {
  const errorCell = async (error: string): Promise<string> => {
    const workbook = await generate([evidenceTest({ values: { error } })]);

    return String(getDetailCell(workbook, "Passed", "Error").value);
  };

  test("leaves text at the Excel limit unchanged", async () => {
    const text = "a".repeat(EXCEL_CELL_MAX_LENGTH);

    expect(await errorCell(text)).toBe(text);
  });

  test("truncates longer text to the limit and appends the notice", async () => {
    const result = await errorCell("a".repeat(EXCEL_CELL_MAX_LENGTH + 5000));

    expect(result).toHaveLength(EXCEL_CELL_MAX_LENGTH);
    expect(result.endsWith(TRUNCATION_SUFFIX)).toBe(true);
  });

  test("does not split a surrogate pair at the cut point", async () => {
    const cut = EXCEL_CELL_MAX_LENGTH - TRUNCATION_SUFFIX.length;

    // The emoji's high surrogate is the last character kept before the notice.
    const text = "a".repeat(cut - 1) + "😀" + "b".repeat(1000);

    const result = await errorCell(text);

    expect(result).not.toMatch(LONE_SURROGATE);
    expect(result.endsWith(TRUNCATION_SUFFIX)).toBe(true);
    expect(result.length).toBeLessThanOrEqual(EXCEL_CELL_MAX_LENGTH);
  });

  test("writes hyperlink fields with the configured link text and a forward-slash target", async () => {
    const target = "C:\\reports\\shot.png";

    const workbook = await generate([
      evidenceTest({ values: { screenshot: target } }),
    ]);

    const link = getDetailCell(workbook, "Passed", "Screenshot").value;

    expect(link).toMatchObject({
      text: "View Screenshot",
      hyperlink: "C:/reports/shot.png",
    });
  });
});
