/** Barcode tanaman 5 segmen: INIT + BLOCK(3) + PETAK(4) + JALUR(4) + URUT(4). */

export function pad(n: number, len: number): string {
  return String(Math.trunc(Math.abs(n))).padStart(len, '0');
}

export function generateBarcode(
  initial: string,
  blockId: number,
  petakId: number,
  jalurNumber: number,
  seqNumber: number,
): string {
  return `${initial}${pad(blockId, 3)}${pad(petakId, 4)}${pad(jalurNumber, 4)}${pad(seqNumber, 4)}`;
}

export interface BarcodeSegments {
  initial: string;
  block: string;
  petak: string;
  jalur: string;
  urut: string;
}

export function barcodeSegments(
  initial: string,
  blockId: number,
  petakId: number,
  jalurNumber: number,
  seqNumber: number,
): BarcodeSegments {
  return {
    initial,
    block: pad(blockId, 3),
    petak: pad(petakId, 4),
    jalur: pad(jalurNumber, 4),
    urut: pad(seqNumber, 4),
  };
}
