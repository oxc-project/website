const fixEmoji = (fix: string) => {
  switch (fix) {
    case "fixable_fix":
    case "conditional_fix":
      return "🛠️";
    case "fixable_suggestion":
    case "conditional_suggestion":
      return "💡";
    case "fixable_dangerous_fix":
    case "conditional_dangerous_fix":
      return "⚠️ 🛠️";
    case "fixable_dangerous_suggestion":
    case "conditional_dangerous_suggestion":
      return "⚠️ 💡";
    case "conditional_safe_fix_or_suggestion":
    case "fixable_safe_fix_or_suggestion":
      return "🛠️ 💡";
    case "fixable_dangerous_fix_or_suggestion":
    case "conditional_dangerous_fix_or_suggestion":
      return "⚠️ 🛠 💡";
    case "pending":
      return "🚧";
    case "none":
    default:
      return "";
  }
};

export const hasFix = (fix: string) => fix !== "none" && fix !== "pending";

export const fixMessage = (fix: string | undefined) => {
  const f = fix ?? "none";

  if (f === "none") {
    return "No auto-fix is available for this rule.";
  }
  if (f === "pending") {
    return "An auto-fix is planned for this rule, but not implemented at this time.";
  }

  // Parse tokens after the prefix (e.g., "fixable_dangerous_fix_or_suggestion")
  const tokens = f.split("_");
  const prefix = tokens[0];
  const rest = tokens.slice(1);
  const isConditional = prefix === "conditional";
  const hasFix = rest.includes("fix");
  const hasSuggestion = rest.includes("suggestion");
  const isDangerous = rest.includes("dangerous");

  // Determine the noun per Rust logic
  let noun = "auto-fix is available for this rule";
  if (hasFix && hasSuggestion) {
    noun = "auto-fix and a suggestion are available for this rule";
  } else if (hasFix) {
    noun = "auto-fix is available for this rule";
  } else if (hasSuggestion) {
    noun = "suggestion is available for this rule";
  }

  let message = isDangerous ? `dangerous ${noun}` : noun;

  // Article selection
  const first = message.trim().charAt(0).toLowerCase();
  const article = ["a", "e", "i", "o", "u"].includes(first) ? "An" : "A";

  if (isConditional) {
    message += " for some violations";
  }

  return `${article} ${message}.`;
};

export default fixEmoji;
