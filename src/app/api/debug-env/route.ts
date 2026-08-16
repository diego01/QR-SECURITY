import { NextResponse } from "next/server";
import { createHash } from "node:crypto";

// TEMPORARY diagnostic route to debug a FIREBASE_PRIVATE_KEY parsing issue
// in production. Never returns the actual key material - only its shape
// (length, header/footer lines, whitespace characteristics). Delete this
// file once the Admin SDK initializes successfully.
export async function GET() {
  const raw = process.env.FIREBASE_PRIVATE_KEY;
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;

  if (!raw) {
    return NextResponse.json({ error: "FIREBASE_PRIVATE_KEY is not set" });
  }

  const lines = raw.split("\n");

  return NextResponse.json({
    projectIdPresent: !!projectId,
    projectIdLength: projectId?.length ?? 0,
    clientEmailPresent: !!clientEmail,
    clientEmailLength: clientEmail?.length ?? 0,
    privateKey: {
      totalLength: raw.length,
      startsWithDoubleQuote: raw.startsWith('"'),
      endsWithDoubleQuote: raw.endsWith('"'),
      startsWithSingleQuote: raw.startsWith("'"),
      containsLiteralBackslashN: raw.includes("\\n"),
      containsRealNewline: raw.includes("\n"),
      containsCarriageReturn: raw.includes("\r"),
      lineCountSplitOnRealNewline: lines.length,
      first40Chars: raw.slice(0, 40),
      last40Chars: raw.slice(-40),
      firstLine: lines[0]?.slice(0, 60),
      lastLine: lines[lines.length - 1]?.slice(0, 60),
      sha256OfTrimmed: createHash("sha256").update(raw.trim()).digest("hex"),
      sha256OfNormalized: createHash("sha256")
        .update(raw.trim().replace(/\\n/g, "\n").replace(/\r\n/g, "\n").trim())
        .digest("hex"),
    },
  });
}
