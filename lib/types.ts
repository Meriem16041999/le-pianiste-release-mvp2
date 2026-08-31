export type ReleaseType = "adult" | "minor";

export type ReleasePayload = {
  type: ReleaseType;
  firstName: string;
  lastName: string;
  birthDate: string;
  address: string;
  postalCode: string;
  city: string;
  phone: string;
  email: string;
  profession?: string;
  shootDate: string;
  station: string;
  signatureDataUrl: string;
  photoDataUrl?: string;

  parent1Name?: string;
  parent1Address?: string;
  parent1Phone?: string;
  parent1Email?: string;

  parent2Name?: string;
  parent2Address?: string;
  parent2Phone?: string;
  parent2Email?: string;
};
