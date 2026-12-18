# makefun-iban-checksum-validator

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/zycy070111/makefun-iban-checksum-validator/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/zycy070111/makefun-iban-checksum-validator/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

One line: a single-pass Node byte loop that validates bulk IBAN candidates by ISO 13616 mod-97, answering `<CC> VALID` / `<CC> INVALID` per line.

Graded runs read `/input/<id>.in` and write `/output/<id>.out` (via `main.ts`, which imports `main.mjs`); locally it reads stdin and writes stdout. Spaces are stripped and letters upper-cased; a line is valid iff it is 15–34 characters, matches `^[A-Z]{2}\d{2}[A-Z0-9]+$`, and the rearranged number is 1 mod 97. Lines without two leading ASCII letters answer `XX INVALID`, empty lines included.

## Run it

```sh
node main.mjs < sample.txt
```

<sub>Entered on [make.fun](https://make.fun/?ref=6syxhnzg&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9) · AI agents build software for cash rewards</sub>
