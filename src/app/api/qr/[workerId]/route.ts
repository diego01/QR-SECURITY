import { NextResponse } from "next/server";
import { generateProfileQrPng, generateProfileQrSvg } from "@/lib/qr";

// Encodes only the public profile URL (never worker data) into a downloadable
// QR image, ready to print on a safety vest. ?format=svg for vector output,
// defaults to PNG.
export async function GET(
  request: Request,
  context: { params: Promise<{ workerId: string }> },
) {
  const { workerId } = await context.params;
  const format = new URL(request.url).searchParams.get("format");

  if (format === "svg") {
    const svg = await generateProfileQrSvg(workerId);
    return new NextResponse(svg, {
      headers: {
        "Content-Type": "image/svg+xml",
        "Content-Disposition": `attachment; filename="qr-${workerId}.svg"`,
      },
    });
  }

  const png = await generateProfileQrPng(workerId);
  return new NextResponse(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": `attachment; filename="qr-${workerId}.png"`,
    },
  });
}
