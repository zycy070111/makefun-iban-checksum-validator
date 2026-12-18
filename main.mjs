// Fastest Bulk IBAN Checksum Validator in Node.
//
// Reads one candidate IBAN per line and answers "<CC> VALID" or
// "<CC> INVALID" ("XX INVALID" when the first two non-space characters
// are not both ASCII letters) for every line, empty lines included.
//
// Graded runs: the single file in /input (<id>.in) is read and answers
// are written to /output/<id>.out. Locally, with no /input file, stdin
// is read and answers go to stdout:  node main.mjs < sample.txt
//
// A line is valid iff, after removing spaces and upper-casing a-z, it
// is 15..34 characters, matches /^[A-Z]{2}\d{2}[A-Z0-9]+$/, and moving
// the first 4 characters to the end and replacing A-Z with 10..35 gives
// an integer that is 1 mod 97. No country list is consulted.
//
// Method: one pass over the raw bytes. The first four characters are
// accumulated separately from the rest, because the checksum reads the
// rest first and the head last: with a letter/letter/digit/digit head
// expanding to 6 digits, total = tail * 10^6 + head (mod 97), and
// 10^6 mod 97 = 27. Non-ASCII bytes are never letters or digits here,
// which matches the rule that letters outside A-Z neither count as a
// leading letter nor match the pattern; such a line is invalid anyway,
// so counting its UTF-8 bytes instead of characters changes nothing.

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

function solve(buf) {
  const n = buf.length;
  // Answers are written straight into a preallocated buffer (grown by
  // doubling when a run of empty lines outgrows it): no per-line
  // strings, no join at the end.
  let cap = n > 1024 ? n : 1024;
  let out = Buffer.allocUnsafe(cap);
  let o = 0;
  let i = 0;

  // Once a line's answer is known to be INVALID, the rest of the line
  // is skipped with the native memchr behind Buffer.indexOf instead
  // of being walked byte by byte.
  while (i < n) {
    if (o + 11 > cap) {
      const bigger = Buffer.allocUnsafe(cap * 2);
      out.copy(bigger, 0, 0, o);
      out = bigger;
      cap *= 2;
    }

    // First non-space character.
    while (i < n && buf[i] === 32) i++;
    if (i >= n || buf[i] === 10) {
      // Empty line, spaces only, or a trailing run of spaces.
      if (i < n) i++;
      out[o++] = 88; out[o++] = 88; // XX INVALID\n, byte by byte
      out[o++] = 32; out[o++] = 73; out[o++] = 78; out[o++] = 86;
      out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
      continue;
    }
    let b = buf[i++];
    if (b >= 97 && b <= 122) b -= 32;
    if (b < 65 || b > 90) {
      const j = buf.indexOf(10, i);
      i = j < 0 ? n : j + 1;
      out[o++] = 88; out[o++] = 88;
      out[o++] = 32; out[o++] = 73; out[o++] = 78; out[o++] = 86;
      out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
      continue;
    }
    const c0 = b;

    // Second non-space character.
    while (i < n && buf[i] === 32) i++;
    if (i >= n || buf[i] === 10) {
      if (i < n) i++;
      out[o++] = 88; out[o++] = 88;
      out[o++] = 32; out[o++] = 73; out[o++] = 78; out[o++] = 86;
      out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
      continue;
    }
    b = buf[i++];
    if (b >= 97 && b <= 122) b -= 32;
    if (b < 65 || b > 90) {
      const j = buf.indexOf(10, i);
      i = j < 0 ? n : j + 1;
      out[o++] = 88; out[o++] = 88;
      out[o++] = 32; out[o++] = 73; out[o++] = 78; out[o++] = 86;
      out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
      continue;
    }
    const c1 = b;
    // Head value: the two letters expanded to 4 digits so far; the
    // two check digits bring it to 6 digits, far from any overflow.
    let head = (c0 - 55) * 100 + (c1 - 55);
    let tail = 0;
    let pos = 2; // non-space characters seen
    let bad = false;

    while (i < n) {
      b = buf[i++];
      if (b === 10) break;
      if (b === 32) continue;
      if (b >= 97 && b <= 122) b -= 32;
      pos++;
      if (pos <= 4) {
        if (b < 48 || b > 57) { bad = true; break; } // check digits
        head = head * 10 + (b - 48);
      } else if (pos > 34) {
        bad = true; break; // too long, whatever follows
      } else if (b >= 48 && b <= 57) {
        // Deferred reduction: tail is only reduced mod 97 once it
        // passes 1e12, so the hot loop is a multiply-add per digit
        // (a letter appends two digits at once). 1e12 * 100 + 35
        // stays exact in a double, well under 2^53.
        if (tail > 1e12) tail %= 97;
        tail = tail * 10 + (b - 48);
      } else if (b >= 65 && b <= 90) {
        if (tail > 1e12) tail %= 97;
        tail = tail * 100 + (b - 55);
      } else {
        bad = true; break; // punctuation / non-ASCII byte
      }
    }
    if (bad) {
      const j = buf.indexOf(10, i);
      i = j < 0 ? n : j + 1;
    }

    const valid = !bad && pos >= 15 && ((tail % 97) * 27 + head) % 97 === 1;
    out[o++] = c0;
    out[o++] = c1;
    out[o++] = 32;
    if (valid) {
      out[o++] = 86; out[o++] = 65; out[o++] = 76; out[o++] = 73;
      out[o++] = 68; out[o++] = 10; // VALID\n
    } else {
      out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
      out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10; // INVALID\n
    }
  }

  return out.subarray(0, o);
}

// Graded mode when /input holds a .in file; otherwise stdin -> stdout.
let inputPath = null;
try {
  for (const name of readdirSync('/input')) {
    if (name.endsWith('.in')) {
      inputPath = '/input/' + name;
      break;
    }
  }
} catch {
  inputPath = null;
}

if (inputPath !== null) {
  const id = inputPath.slice('/input/'.length, -'.in'.length);
  writeFileSync('/output/' + id + '.out', solve(readFileSync(inputPath)));
} else {
  process.stdout.write(solve(readFileSync(0)));
}
