// Legacy releases store one text explanation. Only use a complete, checkable
// equation, independent of the editorial label and language before it.
export type CalculationStep = {
  kind: "add" | "subtract" | "multiply" | "divide";
  left: number;
  right: number;
  result: number;
};
const symbols = { add: "+", subtract: "−", multiply: "×", divide: "÷" };

export function equation(step: CalculationStep) {
  const operand = (n: number) => (n < 0 ? "(−" + -n + ")" : String(n));
  return [
    operand(step.left),
    symbols[step.kind],
    operand(step.right),
    "=",
    String(step.result).replace("-", "−"),
  ].join(" ");
}

export function verifiedSteps(
  explanation: string,
  solution: string,
): CalculationStep[] {
  const formula = explanation
    .trim()
    .match(
      /^(?:[^=\n]{1,140}:\s*)?([0-9 ()+−×÷-]{3,80})\s*=\s*([−-]?\d{1,12})\.?$/u,
    );
  if (!formula || !/^[−-]?\d{1,12}$/u.test(solution.trim())) return [];
  const expected = Number(formula[2]!.replace("−", "-"));
  if (Number(solution.trim().replace("−", "-")) !== expected) return [];
  const tokens = formula[1]!.match(/\d+|[()+−×÷-]/gu) ?? [];
  const steps: CalculationStep[] = [];
  let i = 0;
  function primary(): number {
    const token = tokens[i++];
    if (token === "(") {
      const value = sum();
      return tokens[i++] === ")" ? value : NaN;
    }
    return token && /^(0|[1-9]\d{0,8})$/u.test(token) ? Number(token) : NaN;
  }
  function apply(kind: CalculationStep["kind"], left: number, right: number) {
    const result =
      kind === "add"
        ? left + right
        : kind === "subtract"
          ? left - right
          : kind === "multiply"
            ? left * right
            : left / right;
    if (!Number.isSafeInteger(result)) return NaN;
    steps.push({ kind, left, right, result });
    return result;
  }
  function product(): number {
    let value = primary();
    while (tokens[i] === "×" || tokens[i] === "÷") {
      const kind = tokens[i++] === "×" ? "multiply" : "divide";
      value = apply(kind, value, primary());
    }
    return value;
  }
  function sum(): number {
    let value = product();
    while (tokens[i] === "+" || tokens[i] === "−" || tokens[i] === "-") {
      const kind = tokens[i++] === "+" ? "add" : "subtract";
      value = apply(kind, value, product());
    }
    return value;
  }
  const total = sum();
  return total === expected &&
    i === tokens.length &&
    steps.length >= 2 &&
    steps.length <= 5
    ? steps
    : [];
}
