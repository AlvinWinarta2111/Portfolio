import { describe, expect, it } from "vitest";
import { checkNumbers, extractNumbers } from "./numberLock";

const zh = "机器总价15万元，需要2台电机，交货期45天。";
const values = (s: string) => extractNumbers(s).filter((n) => !n.word).map((n) => n.values);

describe("number lock", () => {
  it("accepts the same numbers in another format", () => {
    for (const t of ["150,000 yuan, 2 motors, 45 days", "150.000 yuan, 2 motor, 45 hari", "150 ribu yuan, dua motor, 45 hari", "150 thousand yuan, two motors, 45 days"]) expect(checkNumbers(zh, t).ok, t).toBe(true);
  });
  it("catches a lost zero, a missing number and a new number", () => {
    expect(checkNumbers(zh, "15,000 yuan, 2 motors, 45 days")).toMatchObject({ ok: false, extra: ["15,000"], numbers: [{ text: "15万", value: 150000, found: false }, { found: true }, { found: true }] });
    expect(checkNumbers(zh, "150,000 yuan, 2 motors").numbers.at(-1)).toMatchObject({ text: "45", found: false });
    expect(checkNumbers(zh, "150,000 yuan, 2 motors, 45 days, 3 people").extra).toEqual(["3"]);
  });
  it("reads Chinese numerals, but not words that only look like numbers", () => {
    expect(values("三万五千元")).toEqual([[35000]]);
    expect(values("十五台")).toEqual([[15]]);
    expect(values("统一安排，一些")).toEqual([]);
    expect(values("百分之三")).toEqual([[3]]);
  });
  it("knows both ways to write thousands and decimals", () => {
    expect(values("1.500")).toEqual([[1500, 1.5]]);
    expect(values("1.500,5")).toEqual([[1500.5]]);
    expect(values("2.5 m")).toEqual([[2.5]]);
  });
  it("survives empty text", () => {
    expect(checkNumbers(zh, "").numbers.every((n) => !n.found)).toBe(true);
    expect(checkNumbers("", "").ok).toBe(true);
  });
});
