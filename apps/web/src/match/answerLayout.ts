// Keep the same grid after submission, including when the 50:50 joker masks options.
export function compactAnswers(options: readonly { text: string }[]) {
  return options.every(
    ({ text }) => text.length <= 7 && !/[□■◆≺\n]/u.test(text),
  );
}
