import { NextRequest, NextResponse } from "next/server";
import {
  PDFDocument,
  StandardFonts,
  rgb,
} from "pdf-lib";

import { templates } from "../../../lib/pdfTemplates";
import type { ReleasePayload } from "../../../lib/types";

import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

// ======================================================
// HELPERS
// ======================================================

function dataUrlToBytes(
  dataUrl: string
) {
  const base64 =
    dataUrl.split(",")[1];

  return Uint8Array.from(
    Buffer.from(
      base64,
      "base64"
    )
  );
}

function drawText(
  page: any,
  text: string,
  placement: {
    x: number;
    y: number;
    size?: number;
  },
  font: any
) {
  if (!text) return;

  if (!page) {
    console.error(
      "Page PDF introuvable pour le champ :",
      placement
    );

    return;
  }

  page.drawText(
    text,
    {
      x: placement.x,
      y: placement.y,
      size:
        placement.size ?? 9,
      font,
      color: rgb(
        0,
        0,
        0
      ),
    }
  );
}

// ======================================================
// POST
// ======================================================

export async function POST(
  req: NextRequest
) {
  try {
    const payload =
      (await req.json()) as ReleasePayload & {
        parent1SignatureDataUrl?: string;
        parent2SignatureDataUrl?: string;
        minorSignatureDataUrl?: string;

        parent1PostalCode?: string;
        parent1City?: string;

        parent2PostalCode?: string;
        parent2City?: string;
      };

    // ==================================================
    // CHOIX DU PDF
    // ==================================================

    const templatePath =
      payload.type === "adult"
        ? path.join(
            process.cwd(),
            "public",
            "templates",
            "adult.pdf"
          )
        : path.join(
            process.cwd(),
            "public",
            "templates",
            "minor.pdf"
          );

    let templateBytes:
      Uint8Array;

    try {
      templateBytes =
        await fs.readFile(
          templatePath
        );
    } catch {
      return new NextResponse(
        `Template manquant : ${templatePath}`,
        {
          status: 500,
        }
      );
    }

    // ==================================================
    // CHARGEMENT PDF
    // ==================================================

    const pdf =
      await PDFDocument.load(
        templateBytes
      );

    const font =
      await pdf.embedFont(
        StandardFonts.Helvetica
      );

    const pages =
      pdf.getPages();

    console.log(
      "Type :",
      payload.type
    );

    console.log(
      "Nombre de pages du PDF :",
      pages.length
    );

    // ==================================================
    // MAJEUR
    // ==================================================

    if (
      payload.type === "adult"
    ) {
      const f =
        templates.adult.fields;

      // ------------------
      // PAGE 1
      // ------------------

      drawText(
        pages[
          f.fullName.page
        ],
        `${payload.lastName} ${payload.firstName}`,
        f.fullName,
        font
      );

      drawText(
        pages[
          f.address.page
        ],
        `${payload.address}, ${payload.postalCode} ${payload.city}`,
        f.address,
        font
      );

      drawText(
        pages[
          f.birthDate.page
        ],
        payload.birthDate,
        f.birthDate,
        font
      );

      drawText(
        pages[
          f.profession.page
        ],
        payload.profession ||
          "",
        f.profession,
        font
      );

      drawText(
        pages[
          f.phone.page
        ],
        payload.phone || "",
        f.phone,
        font
      );

      drawText(
        pages[
          f.email.page
        ],
        payload.email || "",
        f.email,
        font
      );

      drawText(
        pages[
          f.shootDate.page
        ],
        `${payload.shootDate || ""} — ${payload.station || ""}`,
        f.shootDate,
        font
      );

      // ------------------
      // PAGE 2
      // ------------------

      drawText(
        pages[
          f.placeAndDate.page
        ],
        `Paris, le ${new Date().toLocaleDateString(
          "fr-FR"
        )}`,
        f.placeAndDate,
        font
      );

      // ------------------
      // SIGNATURE
      // ------------------

      if (
        payload.signatureDataUrl
      ) {
        const signatureBytes =
          dataUrlToBytes(
            payload.signatureDataUrl
          );

        const signature =
          await pdf.embedPng(
            signatureBytes
          );

        const signaturePage =
          pages[
            f.signature.page
          ];

        if (
          signaturePage
        ) {
          signaturePage.drawImage(
            signature,
            {
              x:
                f.signature.x,
              y:
                f.signature.y,
              width:
                f.signature
                  .width,
              height:
                f.signature
                  .height,
            }
          );
        }
      }

      // ------------------
      // PAGE PHOTO
      // ------------------

      if (
        payload.photoDataUrl
      ) {
        await addPhotoPage({
          pdf,
          font,
          photoDataUrl:
            payload.photoDataUrl,
          firstName:
            payload.firstName,
          lastName:
            payload.lastName,
          shootDate:
            payload.shootDate,
          station:
            payload.station,
          label:
            "MAJEUR",
        });
      }
    }

    // ==================================================
    // MINEUR
    // ==================================================

    else {
      const f =
        templates.minor.fields;

      // ------------------
      // PARENT 1
      // ------------------

      drawText(
        pages[
          f.parent1Name.page
        ],
        payload.parent1Name ||
          "",
        f.parent1Name,
        font
      );

      // ------------------
      // PARENT 2
      // ------------------

      drawText(
        pages[
          f.parent2Name.page
        ],
        payload.parent2Name ||
          "",
        f.parent2Name,
        font
      );

      // ------------------
      // MINEUR
      // ------------------

      drawText(
        pages[
          f.childName.page
        ],
        `${payload.lastName} ${payload.firstName}`,
        f.childName,
        font
      );

      drawText(
        pages[
          f.birthDate.page
        ],
        payload.birthDate ||
          "",
        f.birthDate,
        font
      );

      drawText(
        pages[
          f.childAddress.page
        ],
        `${payload.address}, ${payload.postalCode} ${payload.city}`,
        f.childAddress,
        font
      );

      // ------------------
      // LIEU + DATE
      // ------------------

      drawText(
        pages[
          f.placeAndDate.page
        ],
        `Paris, le ${new Date().toLocaleDateString(
          "fr-FR"
        )}`,
        f.placeAndDate,
        font
      );

      // ------------------
      // SIGNATURE PARENT 1
      // ------------------

      const parent1Signature =
        payload.parent1SignatureDataUrl ||
        payload.signatureDataUrl;

      if (
        parent1Signature
      ) {
        const signatureBytes =
          dataUrlToBytes(
            parent1Signature
          );

        const signature =
          await pdf.embedPng(
            signatureBytes
          );

        const signaturePage =
          pages[
            f
              .signatureParent1
              .page
          ];

        if (
          signaturePage
        ) {
          signaturePage.drawImage(
            signature,
            {
              x:
                f
                  .signatureParent1
                  .x,

              y:
                f
                  .signatureParent1
                  .y,

              width:
                f
                  .signatureParent1
                  .width,

              height:
                f
                  .signatureParent1
                  .height,
            }
          );
        }
      }

      // ==================================================
      // AUTRES SIGNATURES MINEUR
      //
      // Pour le moment on les ajoute sur une page séparée,
      // ce qui évite d'écrire au mauvais endroit tant que
      // les coordonnées exactes du PDF mineur ne sont pas
      // calibrées.
      // ==================================================

      const hasExtraSignatures =
        Boolean(
          payload.parent2SignatureDataUrl ||
            payload.minorSignatureDataUrl
        );

      if (
        hasExtraSignatures
      ) {
        const signaturePage =
          pdf.addPage([
            595.28,
            841.89,
          ]);

        signaturePage.drawText(
          "SIGNATURES COMPLEMENTAIRES - MINEUR",
          {
            x: 105,
            y: 790,
            size: 15,
            font,
            color: rgb(
              0,
              0,
              0
            ),
          }
        );

        signaturePage.drawText(
          `${payload.lastName} ${payload.firstName}`,
          {
            x: 50,
            y: 750,
            size: 12,
            font,
          }
        );

        let yPosition =
          650;

        if (
          payload.parent2SignatureDataUrl
        ) {
          signaturePage.drawText(
            "Representant legal 2",
            {
              x: 50,
              y:
                yPosition +
                100,
              size: 11,
              font,
            }
          );

          const bytes =
            dataUrlToBytes(
              payload.parent2SignatureDataUrl
            );

          const image =
            await pdf.embedPng(
              bytes
            );

          signaturePage.drawImage(
            image,
            {
              x: 50,
              y: yPosition,
              width: 240,
              height: 90,
            }
          );

          yPosition -=
            200;
        }

        if (
          payload.minorSignatureDataUrl
        ) {
          signaturePage.drawText(
            "Signature du mineur",
            {
              x: 50,
              y:
                yPosition +
                100,
              size: 11,
              font,
            }
          );

          const bytes =
            dataUrlToBytes(
              payload.minorSignatureDataUrl
            );

          const image =
            await pdf.embedPng(
              bytes
            );

          signaturePage.drawImage(
            image,
            {
              x: 50,
              y: yPosition,
              width: 240,
              height: 90,
            }
          );
        }
      }

      // ------------------
      // PAGE PHOTO
      // ------------------

      if (
        payload.photoDataUrl
      ) {
        await addPhotoPage({
          pdf,
          font,
          photoDataUrl:
            payload.photoDataUrl,
          firstName:
            payload.firstName,
          lastName:
            payload.lastName,
          shootDate:
            payload.shootDate,
          station:
            payload.station,
          label:
            "MINEUR",
        });
      }
    }

    // ==================================================
    // SAUVEGARDE
    // ==================================================

    const finalBytes =
      await pdf.save();

    const hash =
      crypto
        .createHash(
          "sha256"
        )
        .update(
          finalBytes
        )
        .digest(
          "hex"
        );

    const filename =
      payload.type ===
      "adult"
        ? `autorisation-majeur-${payload.lastName}-${payload.firstName}.pdf`
        : `autorisation-mineur-${payload.lastName}-${payload.firstName}.pdf`;

    return new NextResponse(
      Buffer.from(
        finalBytes
      ),
      {
        status: 200,

        headers: {
          "Content-Type":
            "application/pdf",

          "Content-Disposition":
            `attachment; filename="${filename}"`,

          "X-Document-SHA256":
            hash,
        },
      }
    );
  } catch (
    error
  ) {
    console.error(
      "Erreur génération PDF :",
      error
    );

    return new NextResponse(
      "Erreur lors de la génération du document",
      {
        status: 500,
      }
    );
  }
}

// ======================================================
// PAGE PHOTO
// ======================================================

async function addPhotoPage({
  pdf,
  font,
  photoDataUrl,
  firstName,
  lastName,
  shootDate,
  station,
  label,
}: {
  pdf: PDFDocument;
  font: any;
  photoDataUrl: string;
  firstName: string;
  lastName: string;
  shootDate?: string;
  station?: string;
  label: string;
}) {
  const bytes =
    dataUrlToBytes(
      photoDataUrl
    );

  const isPng =
    photoDataUrl.startsWith(
      "data:image/png"
    );

  const image =
    isPng
      ? await pdf.embedPng(
          bytes
        )
      : await pdf.embedJpg(
          bytes
        );

  const page =
    pdf.addPage([
      595.28,
      841.89,
    ]);

  page.drawText(
    "PHOTO D'IDENTIFICATION",
    {
      x: 170,
      y: 790,
      size: 16,
      font,
      color: rgb(
        0,
        0,
        0
      ),
    }
  );

  page.drawText(
    label,
    {
      x: 50,
      y: 755,
      size: 10,
      font,
    }
  );

  page.drawText(
    `${lastName} ${firstName}`,
    {
      x: 50,
      y: 730,
      size: 12,
      font,
    }
  );

  if (
    shootDate
  ) {
    page.drawText(
      `Date de tournage : ${shootDate}`,
      {
        x: 50,
        y: 708,
        size: 10,
        font,
      }
    );
  }

  if (
    station
  ) {
    page.drawText(
      `Station : ${station}`,
      {
        x: 50,
        y: 690,
        size: 10,
        font,
      }
    );
  }

  // On conserve les proportions de la photo
  // au lieu de l'étirer.

  const dimensions =
    image.scale(1);

  const maxWidth =
    430;

  const maxHeight =
    520;

  const scale =
    Math.min(
      maxWidth /
        dimensions.width,
      maxHeight /
        dimensions.height
    );

  const width =
    dimensions.width *
    scale;

  const height =
    dimensions.height *
    scale;

  const x =
    (595.28 -
      width) /
    2;

  const y =
    100 +
    (520 - height) /
      2;

  page.drawImage(
    image,
    {
      x,
      y,
      width,
      height,
    }
  );
}