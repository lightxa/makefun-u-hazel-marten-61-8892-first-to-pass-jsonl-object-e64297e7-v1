// JSONL object filter.
//
// Contract (see README): read the single .in file in the input directory,
// keep exactly the lines that are one whole JSON object (RFC 8259), and
// write those lines byte for byte, each followed by one LF, to the matching
// .out file in the output directory. The output file is always written,
// even when nothing passes or the input is empty.
//
// Design notes:
// - Lines are split on the LF byte (0x0A) and nothing else. A CR stays part
//   of its line, U+2028/U+2029 never split, and a final line without an LF
//   still counts. A trailing LF does not create an extra empty line.
// - The whole input is read as bytes and kept lines are copied as byte
//   slices, so spacing, escapes, number forms, duplicate keys, key order
//   and multi-byte UTF-8 characters survive unchanged. Nothing is ever
//   re-serialised.
// - A cheap byte pre-check skips JSON whitespace (space, tab, CR) and only
//   hands a line to JSON.parse when its first other byte is '{'. Any other
//   first byte cannot start an object, so arrays, strings, numbers,
//   literals, blank lines and plain words are dropped without parsing.
//   Lines that do start with '{' are judged solely by JSON.parse, which
//   implements the RFC 8259 grammar exactly: it rejects trailing commas,
//   single quotes, bare keys, bad numbers, bad escapes, raw control
//   characters in strings, non-JSON whitespace and trailing junk, while
//   accepting duplicate keys, empty keys, "__proto__", huge numbers and
//   lone escaped surrogate halves.
// - Because the pre-check guarantees the parsed value, when parsing
//   succeeds, began with '{', a successful parse is necessarily an object.
//   The explicit type check below keeps that reasoning honest and costs
//   nothing.
// - Reading the file in one go is safe at the stated bounds (at most
//   20,000,000 bytes, 100,000 lines, 1,000,000 bytes per line, nesting
//   depth 1,000) and avoids chunk-boundary decoding hazards entirely.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir: string = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// The input directory holds exactly one file, named <id>.in.
const inputName: string =
  readdirSync(inputDir).find((name: string) => name.endsWith(".in")) ?? "";
const id: string = inputName.slice(0, -".in".length);

const data: Buffer = readFileSync(join(inputDir, inputName));

const LF: number = 0x0a;
const CR: number = 0x0d;
const SPACE: number = 0x20;
const TAB: number = 0x09;
const OPEN_BRACE: number = 0x7b; // '{'

const kept: Buffer[] = [];
const newline: Buffer = Buffer.from([LF]);

let start: number = 0;
while (start < data.length) {
  const lfIndex: number = data.indexOf(LF, start);
  const end: number = lfIndex === -1 ? data.length : lfIndex;

  // First byte that is not JSON whitespace within this line. LF cannot
  // occur inside a line, so only space, tab and CR need skipping.
  let i: number = start;
  while (i < end) {
    const byte: number = data[i];
    if (byte !== SPACE && byte !== TAB && byte !== CR) break;
    i++;
  }

  if (i < end && data[i] === OPEN_BRACE) {
    try {
      const value: unknown = JSON.parse(data.toString("utf8", start, end));
      if (typeof value === "object" && value !== null && !Array.isArray(value)) {
        kept.push(data.subarray(start, end), newline);
      }
    } catch {
      // Malformed JSON: the line is dropped and processing continues.
    }
  }

  if (lfIndex === -1) break;
  start = lfIndex + 1;
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, id + ".out"), Buffer.concat(kept));
