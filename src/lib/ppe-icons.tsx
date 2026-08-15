import {
  Ear,
  Footprints,
  Glasses,
  Hand,
  HardHat,
  Shirt,
  ShieldCheck,
  Wind,
  type LucideIcon,
} from "lucide-react";

const DIACRITICS_RE = new RegExp("[\\u0300-\\u036f]", "g");

function normalize(label: string): string {
  return label.normalize("NFD").replace(DIACRITICS_RE, "").toLowerCase().trim();
}

const PPE_ICON_MAP: Record<string, LucideIcon> = {
  casco: HardHat,
  lentes: Glasses,
  guantes: Hand,
  chaleco: Shirt,
  botas: Footprints,
  arnes: ShieldCheck,
  "protector auditivo": Ear,
  respirador: Wind,
};

export function getPpeIcon(label: string): LucideIcon {
  return PPE_ICON_MAP[normalize(label)] ?? ShieldCheck;
}
