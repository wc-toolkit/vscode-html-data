import { expect, describe, test } from "vitest";
import {
  getAttributeValues,
  getCssPropertyValues,
  getLiteralValues,
} from "../cem-utilities.js";

describe("getLiteralValues", () => {
  test("given a union of quoted literals, it should return the unquoted values", () => {
    expect(getLiteralValues("'primary' | 'secondary'")).toEqual([
      "primary",
      "secondary",
    ]);
  });

  test("given a single quoted literal, it should return the value", () => {
    expect(getLiteralValues("'auto'")).toEqual(["auto"]);
  });

  test("given a primitive type, it should return no values", () => {
    expect(getLiteralValues("string")).toEqual([]);
    expect(getLiteralValues("string | number")).toEqual([]);
  });

  test("given a single custom type name, it should return no values", () => {
    expect(getLiteralValues("Size")).toEqual([]);
  });

  test("given a generic type, it should return no values", () => {
    expect(getLiteralValues("Array<'a' | 'b'>")).toEqual([]);
  });

  test("given a pipe separated list of CSS values, it should return each value", () => {
    expect(getLiteralValues("--color-primary|4px|#ccc")).toEqual([
      "--color-primary",
      "4px",
      "#ccc",
    ]);
  });
});

describe("getCssPropertyValues with literal types", () => {
  test("given a quoted literal union, it should not keep the quotes", () => {
    const values = getCssPropertyValues("'left' | 'right'");
    expect(values.map((x) => x.name)).toEqual(["left", "right"]);
  });

  test("given a primitive type, it should return no values", () => {
    expect(getCssPropertyValues("string")).toEqual([]);
  });
});

describe("getAttributeValues", () => {
  test("given a custom type name, it should return no values", () => {
    const attr = { name: "size", type: { text: "Size" } };
    expect(getAttributeValues(attr as any)).toEqual([]);
  });

  test("given a literal union, it should return each literal as a value", () => {
    const attr = {
      name: "variant",
      type: { text: "'primary' | 'secondary'" },
    };
    expect(getAttributeValues(attr as any).map((x) => x.name)).toEqual([
      "primary",
      "secondary",
    ]);
  });
});
