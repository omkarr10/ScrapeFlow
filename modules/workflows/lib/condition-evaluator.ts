/**
 * Shared condition evaluation logic.
 *
 * Every task that evaluates conditions (FilterArray, IF_CONDITION, etc.)
 * MUST use evaluateConditionsGroup() from this module.
 *
 * DO NOT duplicate condition operators elsewhere.
 */

export interface FilterCondition {
  property: string;
  operator: string;
  value: string;
}

export interface FilterConditionsConfig {
  logicOperator: "AND" | "OR";
  conditions: FilterCondition[];
}

// ── Helpers ──────────────────────────────────────────────────────

/** Resolve a dot-separated property path on any object */
export const getNestedValue = (obj: any, path: string): any => {
  return path.split(".").reduce((curr, key) => curr?.[key], obj);
};

/** Coerce an arbitrary value to a number for numeric comparisons */
export const toNumber = (input: any): number => {
  if (typeof input === "number") return input;
  if (!input) return NaN;
  const str = String(input);
  // Strip formatting like commas, currency symbols
  const normalized = str.replace(/,/g, "").replace(/[^\d.-]/g, "");
  return parseFloat(normalized);
};

// ── Core evaluators ──────────────────────────────────────────────

/**
 * Evaluate a single condition against a data item.
 * Returns `true` when the condition is satisfied.
 */
export const evaluateSingleCondition = (
  item: any,
  condition: FilterCondition,
): { result: boolean; error?: string } => {
  const value = getNestedValue(item, condition.property);
  const strValue = String(value ?? "").toLowerCase();
  const compareValue = condition.value.toLowerCase();

  switch (condition.operator) {
    case "equals":
      return { result: strValue === compareValue };

    case "not_equals":
      return { result: strValue !== compareValue };

    case "contains":
      return { result: strValue.includes(compareValue) };

    case "not_contains":
      return { result: !strValue.includes(compareValue) };

    case "starts_with":
      return { result: strValue.startsWith(compareValue) };

    case "ends_with":
      return { result: strValue.endsWith(compareValue) };

    case "is_empty":
      return { result: strValue.trim() === "" };

    case "is_not_empty":
      return { result: strValue.trim() !== "" };

    case "matches_regex":
      try {
        const regex = new RegExp(condition.value, "i");
        return { result: regex.test(String(value ?? "")) };
      } catch {
        return { result: false, error: `Invalid regex: ${condition.value}` };
      }

    case "greater_than":
    case "less_than":
    case "greater_than_or_equal":
    case "less_than_or_equal": {
      const numValue = toNumber(value);
      const numCompare = toNumber(condition.value);

      if (Number.isNaN(numValue) || Number.isNaN(numCompare)) {
        return { result: false };
      }

      if (condition.operator === "greater_than")
        return { result: numValue > numCompare };
      if (condition.operator === "less_than")
        return { result: numValue < numCompare };
      if (condition.operator === "greater_than_or_equal")
        return { result: numValue >= numCompare };
      if (condition.operator === "less_than_or_equal")
        return { result: numValue <= numCompare };
      return { result: false };
    }

    default:
      return {
        result: false,
        error: `Unknown operator: ${condition.operator}`,
      };
  }
};

/**
 * Evaluate a full conditions-group (AND/OR logic) against a data item.
 *
 * @returns `true` when the group condition is satisfied.
 */
export const evaluateConditionsGroup = (
  item: any,
  config: FilterConditionsConfig,
): { result: boolean; errors: string[] } => {
  const errors: string[] = [];

  const results = config.conditions.map((condition) => {
    const { result, error } = evaluateSingleCondition(item, condition);
    if (error) errors.push(error);
    return result;
  });

  const result =
    config.logicOperator === "AND"
      ? results.every(Boolean)
      : results.some(Boolean);

  return { result, errors };
};
