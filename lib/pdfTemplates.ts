export type FieldPlacement = {
  page: number;
  x: number;
  y: number;
  size?: number;
  width?: number;
  height?: number;
};

export const templates = {
  // ==========================================
  // MAJEUR
  // Ton PDF adult.pdf contient 2 pages :
  // page: 0 = première page
  // page: 1 = deuxième page
  // ==========================================

  adult: {
    file: "/templates/adult.pdf",

    fields: {
      // PAGE 1

      fullName: {
        page: 0,
        x: 130,
        y: 700,
        size: 10,
      },

      address: {
        page: 0,
        x: 90,
        y: 680,
        size: 9,
      },

      birthDate: {
        page: 0,
        x: 120,
        y: 660,
        size: 9,
      },

      profession: {
        page: 0,
        x: 390,
        y: 660,
        size: 9,
      },

      phone: {
        page: 0,
        x: 80,
        y: 640,
        size: 9,
      },

      email: {
        page: 0,
        x: 330,
        y: 640,
        size: 9,
      },

      shootDate: {
        page: 0,
        x: 110,
        y: 620,
        size: 9,
      },

      // PAGE 2

      placeAndDate: {
        page: 1,
        x: 120,
        y: 265,
        size: 10,
      },

      signature: {
        page: 1,
        x: 70,
        y: 120,
        width: 230,
        height: 90,
      },

      photo: {
        page: 1,
        x: 380,
        y: 90,
        width: 120,
        height: 150,
      },
    },
  },

  // ==========================================
  // MINEUR
  //
  // ATTENTION :
  // On réglera précisément celui-ci ensuite
  // avec ton PDF mineur vierge.
  // ==========================================

  minor: {
    file: "/templates/minor.pdf",

    fields: {
      // PAGE 1

      parent1Name: {
        page: 0,
        x: 175,
        y: 720,
        size: 9,
      },

      parent2Name: {
        page: 0,
        x: 175,
        y: 635,
        size: 9,
      },

      childName: {
        page: 0,
        x: 175,
        y: 555,
        size: 9,
      },

      birthDate: {
        page: 0,
        x: 130,
        y: 535,
        size: 9,
      },

      childAddress: {
        page: 0,
        x: 100,
        y: 515,
        size: 9,
      },

      // Ces coordonnées seront à calibrer
      // sur ton vrai PDF mineur vierge.

      placeAndDate: {
        page: 1,
        x: 120,
        y: 235,
        size: 10,
      },

      signatureParent1: {
        page: 1,
        x: 80,
        y: 120,
        width: 180,
        height: 60,
      },

      photo: {
        page: 1,
        x: 380,
        y: 80,
        width: 120,
        height: 150,
      },
    },
  },
} as const;