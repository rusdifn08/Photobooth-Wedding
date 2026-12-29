export interface SignaturePoint {
  x: number;
  y: number;
  pressure?: number;
}

export interface SignatureStroke {
  id: string;
  color: string;
  size: number;
  points: SignaturePoint[];
}

export interface GuestWishDraft {
  wishText: string;
  strokes: SignatureStroke[];
}
