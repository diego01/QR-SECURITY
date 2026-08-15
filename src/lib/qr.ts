import "server-only";
import QRCode from "qrcode";

const QR_PIXEL_SIZE = 512; // print-ready, well above the 500x500 minimum

export function getProfileUrl(workerId: string): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return `${base.replace(/\/$/, "")}/perfil/${workerId}`;
}

export async function generateProfileQrPng(workerId: string): Promise<Buffer> {
  const url = getProfileUrl(workerId);
  return QRCode.toBuffer(url, {
    type: "png",
    width: QR_PIXEL_SIZE,
    margin: 2,
    errorCorrectionLevel: "M",
  });
}

export async function generateProfileQrSvg(workerId: string): Promise<string> {
  const url = getProfileUrl(workerId);
  return QRCode.toString(url, {
    type: "svg",
    width: QR_PIXEL_SIZE,
    margin: 2,
    errorCorrectionLevel: "M",
  });
}
