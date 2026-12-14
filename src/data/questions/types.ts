/**
 * Compact question source format. For multiple choice the CORRECT option is
 * always written first; the quiz builder shuffles options deterministically.
 * For true/false, the second element is the truth of the statement.
 */
export type RawQuestion = [question: string, answer: string[] | boolean, explanation: string];

/** Banks keyed by `${subject}|${grade}`. */
export type Bank = Record<string, RawQuestion[]>;
