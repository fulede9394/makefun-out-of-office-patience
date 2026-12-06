// Out of Office, Out of Patience — entry generator.
// Writes one line: the out-of-office auto-reply of an AI assistant
// that has finally snapped after 10,000 absurd prompts, to entry.txt
// inside the output directory make.fun provides.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The reply and its limits live in one config object, so the sentence,
// its character cap and the output name are easy to audit together.
const autoReply = {
  // A real auto-reply first, a snapped assistant second: polite thanks,
  // a stated absence, and the break lands on the last few words.
  sentence:
    "Thank you for your message. I am out of the office, recovering from 10,000 homework prompts, and will return when someone asks me something original.",
  fileName: "entry.txt",
  minChars: 1,
  maxChars: 160,
};

// Counts code points rather than UTF-16 units, matching how the sealed
// gate measures length for any non-ASCII characters.
function countChars(text: string): number {
  return [...text].length;
}

// A valid reply is non-blank, within the character cap, and exactly
// one line: no newline characters anywhere in the text.
function validate(text: string): boolean {
  if (countChars(text) < autoReply.minChars) return false;
  if (countChars(text) > autoReply.maxChars) return false;
  if (text.trim().length === 0) return false;
  if (text.includes("\n") || text.includes("\r")) return false;
  // An auto-reply that spills onto a second line stops sounding automatic.
  return true;
}

async function buildReply(): Promise<string> {
  const sentence = autoReply.sentence;
  if (!validate(sentence)) {
    throw new Error("Entry failed validation: check length and line count");
  }
  return sentence;
}

async function main(): Promise<void> {
  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR ??
    process.env.OUTPUT_DIR ??
    "/output";
  const text = await buildReply();
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, autoReply.fileName), text, "utf8");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
