import { customAlphabet } from "nanoid";

// Avoids visually ambiguous characters (0/O, 1/l/I) since this id ends up
// printed small on a safety vest QR label. Short (8 chars) and unguessable —
// it is the only key to a worker's public profile URL.
const alphabet = "23456789abcdefghjkmnpqrstuvwxyz";
const generate = customAlphabet(alphabet, 8);

export function generateWorkerId(): string {
  return generate();
}
