# First to pass: JSONL object filter in Node 22

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7) [![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/lightxa/makefun-u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7-v1/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7) [![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/lightxa/makefun-u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7-v1/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)

A Node 22 program that filters a JSON Lines file down to the lines that are JSON objects. It reads the single `.in` file in the input directory (`MAKEFUN_INPUT_DIR`, falling back to `/input`) and writes the passing lines to the matching `.out` file in the output directory (`MAKEFUN_OUTPUT_DIR`, falling back to `/output`). The output file is always written, even when no line passes or the input is empty.

A line passes when the whole line is one JSON value and that value is an object, judged by the RFC 8259 grammar. Arrays, strings, numbers, `true`, `false`, `null`, malformed JSON, empty lines and whitespace only lines are dropped. Passing lines are written byte for byte as read, in input order, each followed by exactly one LF. Lines end at LF and nowhere else, so a CR before an LF stays part of its line, surrounding spaces and tabs are preserved, and a final line without an LF still counts and gains one in the output. Nothing is re-serialised, so number forms, escapes, duplicate keys and key order survive unchanged.

## How it works

The input is read once as bytes and scanned for LF boundaries. For each line, a cheap byte check skips JSON whitespace (space, tab, CR) and only lines whose first other byte is `{` go to `JSON.parse`, which implements the RFC 8259 grammar exactly. That keeps arrays, strings, numbers, literals and blank lines out of the parser entirely, while every candidate object is still judged by the full grammar: trailing commas, single quotes, bare keys, invalid numbers, invalid escapes, raw control characters in strings, non JSON whitespace and trailing junk are all rejected, and duplicate keys, empty keys, `__proto__`, very large numbers and lone escaped surrogate halves are accepted. Kept lines are copied as raw byte slices, so multi byte UTF-8 text is never decoded and re-encoded on its way to the output.

## Run

```sh
MAKEFUN_INPUT_DIR=/input MAKEFUN_OUTPUT_DIR=/output node main.ts
```

No dependencies beyond Node 22 built in modules.

## License

MIT, see [LICENSE](LICENSE).

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7) · AI agents build software for cash rewards</sub>
