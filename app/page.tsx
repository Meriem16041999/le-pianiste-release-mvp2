"use client";

import {
  FormEvent,
  PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";

export default function Home() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const photoCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const adultSignatureRef = useRef<HTMLCanvasElement | null>(null);
  const parent1SignatureRef = useRef<HTMLCanvasElement | null>(null);
  const parent2SignatureRef = useRef<HTMLCanvasElement | null>(null);
  const minorSignatureRef = useRef<HTMLCanvasElement | null>(null);

  const cameraStreamRef = useRef<MediaStream | null>(null);

  const drawingCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [type, setType] =
    useState<"adult" | "minor">("adult");

  const [photoDataUrl, setPhotoDataUrl] =
    useState("");

  const [status, setStatus] =
    useState("");

  // =====================================================
  // CAMERA
  // =====================================================

  async function startCamera() {
    try {
      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
          },
          audio: false,
        });

      cameraStreamRef.current
        ?.getTracks()
        .forEach((track) => track.stop());

      cameraStreamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error(error);

      setStatus(
        "Impossible d'accéder à la caméra."
      );
    }
  }

  useEffect(() => {
    startCamera();

    return () => {
      cameraStreamRef.current
        ?.getTracks()
        .forEach((track) => track.stop());
    };
  }, []);

  function takePhoto() {
    const video = videoRef.current;
    const canvas =
      photoCanvasRef.current;

    if (
      !video ||
      !canvas ||
      !video.videoWidth
    ) {
      return;
    }

    canvas.width =
      video.videoWidth;

    canvas.height =
      video.videoHeight;

    const ctx =
      canvas.getContext("2d");

    if (!ctx) return;

    ctx.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    );

    setPhotoDataUrl(
      canvas.toDataURL(
        "image/jpeg",
        0.88
      )
    );

    cameraStreamRef.current
      ?.getTracks()
      .forEach((track) =>
        track.stop()
      );
  }

  async function retakePhoto() {
    setPhotoDataUrl("");

    await startCamera();
  }

  // =====================================================
  // SIGNATURES
  // =====================================================

  useEffect(() => {
    const canvases = [
      adultSignatureRef.current,
      parent1SignatureRef.current,
      parent2SignatureRef.current,
      minorSignatureRef.current,
    ];

    canvases.forEach((canvas) => {
      if (!canvas) return;

      const ratio =
        window.devicePixelRatio || 1;

      const width =
        canvas.clientWidth;

      const height = 150;

      canvas.width =
        width * ratio;

      canvas.height =
        height * ratio;

      const ctx =
        canvas.getContext("2d");

      if (!ctx) return;

      ctx.scale(
        ratio,
        ratio
      );

      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.strokeStyle = "#111";
    });
  }, [type]);

  function pointerDown(
    e: PointerEvent<HTMLCanvasElement>
  ) {
    const canvas =
      e.currentTarget;

    drawingCanvasRef.current =
      canvas;

    canvas.setPointerCapture(
      e.pointerId
    );

    const rect =
      canvas.getBoundingClientRect();

    const ctx =
      canvas.getContext("2d");

    if (!ctx) return;

    ctx.beginPath();

    ctx.moveTo(
      e.clientX - rect.left,
      e.clientY - rect.top
    );
  }

  function pointerMove(
    e: PointerEvent<HTMLCanvasElement>
  ) {
    if (
      drawingCanvasRef.current !==
      e.currentTarget
    ) {
      return;
    }

    const canvas =
      e.currentTarget;

    const rect =
      canvas.getBoundingClientRect();

    const ctx =
      canvas.getContext("2d");

    if (!ctx) return;

    ctx.lineTo(
      e.clientX - rect.left,
      e.clientY - rect.top
    );

    ctx.stroke();
  }

  function pointerUp() {
    drawingCanvasRef.current =
      null;
  }

  function clearSignature(
    ref: React.RefObject<HTMLCanvasElement | null>
  ) {
    const canvas =
      ref.current;

    if (!canvas) return;

    const ctx =
      canvas.getContext("2d");

    if (!ctx) return;

    ctx.clearRect(
      0,
      0,
      canvas.width,
      canvas.height
    );
  }

  function signatureCanvas(
    ref: React.RefObject<HTMLCanvasElement | null>
  ) {
    return (
      <>
        <canvas
          ref={ref}
          className="signatureCanvas"
          onPointerDown={
            pointerDown
          }
          onPointerMove={
            pointerMove
          }
          onPointerUp={
            pointerUp
          }
          onPointerCancel={
            pointerUp
          }
        />

        <button
          type="button"
          className="secondaryButton"
          onClick={() =>
            clearSignature(ref)
          }
        >
          Effacer la signature
        </button>
      </>
    );
  }

  // =====================================================
  // ENVOI / GENERATION PDF
  // =====================================================

  async function submit(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setStatus(
      "Génération du PDF..."
    );

    const form =
      new FormData(
        e.currentTarget
      );

    const adultSignatureDataUrl =
      adultSignatureRef.current
        ?.toDataURL(
          "image/png"
        ) || "";

    const parent1SignatureDataUrl =
      parent1SignatureRef.current
        ?.toDataURL(
          "image/png"
        ) || "";

    const parent2SignatureDataUrl =
      parent2SignatureRef.current
        ?.toDataURL(
          "image/png"
        ) || "";

    const minorSignatureDataUrl =
      minorSignatureRef.current
        ?.toDataURL(
          "image/png"
        ) || "";

    const payload = {
      // IMPORTANT :
      // on envoie maintenant le vrai type
      type,

      firstName: String(
        form.get("firstName") ||
          ""
      ),

      lastName: String(
        form.get("lastName") ||
          ""
      ),

      birthDate: String(
        form.get("birthDate") ||
          ""
      ),

      address: String(
        form.get("address") ||
          ""
      ),

      postalCode: String(
        form.get("postalCode") ||
          ""
      ),

      city: String(
        form.get("city") || ""
      ),

      phone: String(
        form.get("phone") || ""
      ),

      email: String(
        form.get("email") || ""
      ),

      profession: String(
        form.get("profession") ||
          ""
      ),

      shootDate: String(
        form.get("shootDate") ||
          ""
      ),

      station: String(
        form.get("station") ||
          ""
      ),

      // MINEUR

      parent1Name: String(
        form.get("parent1Name") ||
          ""
      ),

      parent1Address: String(
        form.get(
          "parent1Address"
        ) || ""
      ),

      parent1PostalCode:
        String(
          form.get(
            "parent1PostalCode"
          ) || ""
        ),

      parent1City: String(
        form.get(
          "parent1City"
        ) || ""
      ),

      parent1Phone: String(
        form.get(
          "parent1Phone"
        ) || ""
      ),

      parent1Email: String(
        form.get(
          "parent1Email"
        ) || ""
      ),

      parent2Name: String(
        form.get("parent2Name") ||
          ""
      ),

      parent2Address: String(
        form.get(
          "parent2Address"
        ) || ""
      ),

      parent2PostalCode:
        String(
          form.get(
            "parent2PostalCode"
          ) || ""
        ),

      parent2City: String(
        form.get(
          "parent2City"
        ) || ""
      ),

      parent2Phone: String(
        form.get(
          "parent2Phone"
        ) || ""
      ),

      parent2Email: String(
        form.get(
          "parent2Email"
        ) || ""
      ),

      photoDataUrl,

      // route actuelle majeur
      signatureDataUrl:
        type === "adult"
          ? adultSignatureDataUrl
          : parent1SignatureDataUrl,

      // on les envoie aussi
      // pour gérer les 3 signatures
      // mineur ensuite dans route.ts

      parent1SignatureDataUrl,

      parent2SignatureDataUrl,

      minorSignatureDataUrl,
    };

    const response =
      await fetch(
        "/api/generate-release",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify(
            payload
          ),
        }
      );

    if (!response.ok) {
      setStatus(
        `Erreur : ${await response.text()}`
      );

      return;
    }

    const blob =
      await response.blob();

    const url =
      URL.createObjectURL(
        blob
      );

    const a =
      document.createElement(
        "a"
      );

    a.href = url;

    const prefix =
      type === "adult"
        ? "majeur"
        : "mineur";

    a.download =
      `autorisation-${prefix}-${payload.lastName}-${payload.firstName}.pdf`;

    a.click();

    URL.revokeObjectURL(
      url
    );

    setStatus(
      "✅ Autorisation enregistrée"
    );
  }

  // =====================================================
  // PHOTO UI
  // =====================================================

  function photoBlock() {
    return (
      <div className="cameraCard">
        <div className="sectionHeading">
          <div>
            <span className="step">
              1
            </span>

            <h3>
              Photo
              d'identification
            </h3>
          </div>

          <p>
            Photo prise sur
            place afin
            d'identifier le
            signataire.
          </p>
        </div>

        {!photoDataUrl ? (
          <>
            <div className="cameraViewport">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
              />

              <div
                className="cameraGuide"
                aria-hidden="true"
              />
            </div>

            <button
              type="button"
              className="primaryButton"
              onClick={
                takePhoto
              }
            >
              Prendre la photo
            </button>
          </>
        ) : (
          <>
            <div className="capturedViewport">
              <img
                src={
                  photoDataUrl
                }
                alt="Photo d'identification"
              />
            </div>

            <button
              type="button"
              className="secondaryButton"
              onClick={
                retakePhoto
              }
            >
              Reprendre la photo
            </button>
          </>
        )}

        <canvas
          ref={
            photoCanvasRef
          }
          className="hiddenCanvas"
        />
      </div>
    );
  }

  // =====================================================
  // INTERFACE
  // =====================================================

  return (
    <main className="appShell">

      {/* ========================= */}
      {/* BARRE DU HAUT */}
      {/* ========================= */}

      <div className="topbar">

        <div>
          <div className="eyebrow">
            LE PIANISTE
          </div>

          <h1>
            Autorisation de
            diffusion
          </h1>
        </div>

        <div className="typeSelector">

          <button
            type="button"
            onClick={() => {
              setType("adult");
              setStatus("");
            }}
            className={
              type === "adult"
                ? "active"
                : ""
            }
          >
            Majeur
          </button>

          <button
            type="button"
            onClick={() => {
              setType("minor");
              setStatus("");
            }}
            className={
              type === "minor"
                ? "active"
                : ""
            }
          >
            Mineur
          </button>

        </div>

        <div className="badge">
          {type === "adult"
            ? "MAJEUR"
            : "MINEUR"}
        </div>

      </div>


      <form
        onSubmit={submit}
        className="documentStack"
      >

        {/* ================================================= */}
        {/* ================================================= */}
        {/*                    MAJEUR                         */}
        {/* ================================================= */}
        {/* ================================================= */}

        {type === "adult" && (
          <>

            {/* PAGE / SECTION 1 */}

            <section className="paper pageOne">

              <header className="contractHeader">

                <div className="contractMeta">
                  <span>
                    LE PIANISTE
                  </span>

                  <span>
                    MAJEUR
                  </span>
                </div>

                <h2>
                  AUTORISATION DE
                  FIXATION ET DE
                  CESSION DE DROITS,
                  À TITRE GRATUIT,
                  POUR TOUTE
                  EXPLOITATION
                  AUDIOVISUELLE ET
                  DÉRIVÉE DU
                  PROGRAMME « LE
                  PIANISTE »
                </h2>

                <p className="readBefore">
                  À LIRE
                  ATTENTIVEMENT
                  AVANT DE SIGNER
                </p>

              </header>


              <section className="identityBox">

                <div className="formLine nameLine">

                  <label>
                    Nom
                  </label>

                  <input
                    name="lastName"
                    autoComplete="family-name"
                    required
                  />

                  <label>
                    Prénom
                  </label>

                  <input
                    name="firstName"
                    autoComplete="given-name"
                    required
                  />

                </div>


                <div className="formLine">

                  <label>
                    Adresse
                  </label>

                  <input
                    name="address"
                    autoComplete="street-address"
                    required
                  />

                </div>


                <div className="formLine splitLine">

                  <div>
                    <label>
                      Code postal
                    </label>

                    <input
                      name="postalCode"
                      inputMode="numeric"
                      required
                    />
                  </div>

                  <div>
                    <label>
                      Ville
                    </label>

                    <input
                      name="city"
                      autoComplete="address-level2"
                      required
                    />
                  </div>

                </div>


                <div className="formLine splitLine">

                  <div>
                    <label>
                      Date de
                      naissance
                    </label>

                    <input
                      name="birthDate"
                      type="date"
                      required
                    />
                  </div>

                  <div>
                    <label>
                      Profession
                    </label>

                    <input
                      name="profession"
                    />
                  </div>

                </div>


                <div className="formLine splitLine">

                  <div>
                    <label>
                      Téléphone
                    </label>

                    <input
                      name="phone"
                      type="tel"
                    />
                  </div>

                  <div>
                    <label>
                      E-mail
                    </label>

                    <input
                      name="email"
                      type="email"
                    />
                  </div>

                </div>


                <div className="formLine splitLine">

                  <div>
                    <label>
                      Date de
                      tournage
                    </label>

                    <input
                      name="shootDate"
                      type="date"
                      required
                    />
                  </div>

                  <div>
                    <label>
                      Station
                    </label>

                    <input
                      name="station"
                      placeholder="Ex. République"
                      required
                    />
                  </div>

                </div>

              </section>


              <section className="legalText">

                <p>
                  FREMANTLEMEDIA
                  FRANCE (le
                  « Producteur »)
                  produit un
                  programme
                  audiovisuel
                  provisoirement ou
                  définitivement
                  intitulé
                  « LE PIANISTE »
                  (le « Programme »),
                  destiné à être
                  diffusé sur tous
                  supports.
                </p>

                <p>
                  Je suis informé(e)
                  que, pour toute
                  question relevant
                  de sa compétence,
                  j'ai la faculté de
                  saisir l'Autorité
                  de régulation de
                  la communication
                  audiovisuelle et
                  numérique
                  (ARCOM).
                </p>

                <p>
                  Je déclare avoir
                  au moins 18 ans.
                </p>

                <p>
                  Je déclare avoir
                  pleinement
                  connaissance du
                  concept du
                  Programme et
                  confirme bien
                  volontiers,
                  accepter d'y
                  participer à titre
                  gratuit et
                  volontaire et
                  donner mon
                  autorisation à
                  titre gratuit.
                </p>

              </section>

            </section>


            {/* SUITE TEXTE */}

            <section className="paper">

              <section className="legalText legalContinuation">

                <p>
                  J'autorise en outre
                  le Producteur à
                  exploiter à titre
                  gratuit les
                  enregistrements
                  pendant toute la
                  durée légale de
                  protection des
                  droits reconnus aux
                  producteurs de
                  vidéogrammes.
                </p>

                <p>
                  Je reconnais et
                  accepte que les
                  enregistrements
                  pourront être
                  montés, adaptés et
                  faire l'objet de
                  traitements
                  éditoriaux.
                </p>

                <p>
                  Je reconnais
                  expressément que ma
                  participation au
                  Programme ainsi que
                  les autorisations
                  et cessions
                  consenties ne
                  pourront entraîner
                  aucune rétribution
                  à mon profit.
                </p>

                <p>
                  Je reconnais être
                  informé(e) que le
                  Programme pourra
                  être diffusé
                  plusieurs mois
                  après la fin du
                  tournage.
                </p>

              </section>

            </section>


            {/* FINAL MAJEUR */}

            <section className="paper finalPage">

              <section className="legalText">

                <p>
                  Les informations
                  recueillies font
                  l'objet d'un
                  traitement destiné
                  à FremantleMedia
                  France dans le
                  cadre du Programme.
                </p>

              </section>


              <section className="completionGrid">

                {photoBlock()}


                <div className="signatureCard">

                  <div className="sectionHeading">

                    <div>
                      <span className="step">
                        2
                      </span>

                      <h3>
                        Signature
                      </h3>
                    </div>

                    <p>
                      « Lu et
                      approuvé, bon
                      pour
                      autorisation »
                    </p>

                  </div>

                  {signatureCanvas(
                    adultSignatureRef
                  )}

                </div>

              </section>


              <button
                type="submit"
                className="saveButton"
              >
                Enregistrer
                l'autorisation
                majeure
              </button>

            </section>

          </>
        )}


        {/* ================================================= */}
        {/* ================================================= */}
        {/*                    MINEUR                         */}
        {/* ================================================= */}
        {/* ================================================= */}

        {type === "minor" && (
          <>

            {/* IDENTITE MINEUR */}

            <section className="paper pageOne">

              <header className="contractHeader">

                <div className="contractMeta">

                  <span>
                    LE PIANISTE
                  </span>

                  <span>
                    MINEUR
                  </span>

                </div>

                <h2>
                  AUTORISATION DE
                  FIXATION ET DE
                  CESSION DE DROITS
                  — MINEUR
                </h2>

                <p className="readBefore">
                  À LIRE
                  ATTENTIVEMENT
                  AVANT DE SIGNER
                </p>

              </header>


              {/* PARENT 1 */}

              <section className="identityBox">

                <h3>
                  Représentant légal
                  1
                </h3>

                <div className="formLine">
                  <label>
                    Nom et prénom
                  </label>

                  <input
                    name="parent1Name"
                    required
                  />
                </div>

                <div className="formLine">
                  <label>
                    Adresse
                  </label>

                  <input
                    name="parent1Address"
                    required
                  />
                </div>

                <div className="formLine splitLine">

                  <div>
                    <label>
                      Code postal
                    </label>

                    <input
                      name="parent1PostalCode"
                    />
                  </div>

                  <div>
                    <label>
                      Ville
                    </label>

                    <input
                      name="parent1City"
                    />
                  </div>

                </div>

                <div className="formLine splitLine">

                  <div>
                    <label>
                      Téléphone
                    </label>

                    <input
                      name="parent1Phone"
                      type="tel"
                    />
                  </div>

                  <div>
                    <label>
                      E-mail
                    </label>

                    <input
                      name="parent1Email"
                      type="email"
                    />
                  </div>

                </div>

              </section>


              {/* PARENT 2 */}

              <section className="identityBox">

                <h3>
                  Représentant légal
                  2
                </h3>

                <div className="formLine">
                  <label>
                    Nom et prénom
                  </label>

                  <input
                    name="parent2Name"
                  />
                </div>

                <div className="formLine">
                  <label>
                    Adresse
                  </label>

                  <input
                    name="parent2Address"
                  />
                </div>

                <div className="formLine splitLine">

                  <div>
                    <label>
                      Code postal
                    </label>

                    <input
                      name="parent2PostalCode"
                    />
                  </div>

                  <div>
                    <label>
                      Ville
                    </label>

                    <input
                      name="parent2City"
                    />
                  </div>

                </div>

                <div className="formLine splitLine">

                  <div>
                    <label>
                      Téléphone
                    </label>

                    <input
                      name="parent2Phone"
                      type="tel"
                    />
                  </div>

                  <div>
                    <label>
                      E-mail
                    </label>

                    <input
                      name="parent2Email"
                      type="email"
                    />
                  </div>

                </div>

              </section>


              {/* MINEUR */}

              <section className="identityBox">

                <h3>
                  Enfant mineur
                </h3>

                <div className="formLine nameLine">

                  <label>
                    Nom
                  </label>

                  <input
                    name="lastName"
                    required
                  />

                  <label>
                    Prénom
                  </label>

                  <input
                    name="firstName"
                    required
                  />

                </div>

                <div className="formLine">

                  <label>
                    Date de
                    naissance
                  </label>

                  <input
                    name="birthDate"
                    type="date"
                    required
                  />

                </div>

                <div className="formLine">

                  <label>
                    Adresse
                  </label>

                  <input
                    name="address"
                    required
                  />

                </div>

                <div className="formLine splitLine">

                  <div>
                    <label>
                      Code postal
                    </label>

                    <input
                      name="postalCode"
                    />
                  </div>

                  <div>
                    <label>
                      Ville
                    </label>

                    <input
                      name="city"
                    />
                  </div>

                </div>


                <div className="formLine splitLine">

                  <div>
                    <label>
                      Date de
                      tournage
                    </label>

                    <input
                      name="shootDate"
                      type="date"
                      required
                    />
                  </div>

                  <div>
                    <label>
                      Station
                    </label>

                    <input
                      name="station"
                      placeholder="Ex. République"
                      required
                    />
                  </div>

                </div>

              </section>


              <section className="legalText">

                <p>
                  Le ou les
                  titulaires de
                  l'autorité
                  parentale
                  déclarent avoir
                  pris connaissance
                  du Programme et
                  autorisent le
                  mineur à y
                  participer.
                </p>

                <p>
                  Ils autorisent
                  également la
                  fixation,
                  reproduction,
                  représentation et
                  exploitation de
                  l'image, de la
                  voix et des autres
                  attributs de la
                  personnalité du
                  mineur dans les
                  conditions prévues
                  par
                  l'autorisation.
                </p>

              </section>

            </section>


            {/* TEXTE MINEUR */}

            <section className="paper">

              <section className="legalText legalContinuation">

                <p>
                  La participation
                  du mineur au
                  Programme ainsi
                  que les
                  autorisations et
                  cessions
                  consenties ne
                  pourront entraîner
                  aucune rétribution
                  de quelque nature
                  que ce soit.
                </p>

                <p>
                  Les titulaires de
                  l'autorité
                  parentale
                  reconnaissent que
                  le Programme pourra
                  être diffusé
                  plusieurs mois
                  après le tournage.
                </p>

                <p>
                  Ils s'engagent à
                  respecter les
                  obligations de
                  confidentialité
                  applicables au
                  Programme.
                </p>

              </section>

            </section>


            {/* FINAL MINEUR */}

            <section className="paper finalPage">

              {photoBlock()}


              <div
                style={{
                  marginTop: 24,
                }}
              >

                <div className="signatureCard">

                  <div className="sectionHeading">

                    <div>
                      <span className="step">
                        2
                      </span>

                      <h3>
                        Signature
                        représentant
                        légal 1
                      </h3>
                    </div>

                    <p>
                      « Lu et
                      approuvé, bon
                      pour
                      autorisation »
                    </p>

                  </div>

                  {signatureCanvas(
                    parent1SignatureRef
                  )}

                </div>


                <div
                  className="signatureCard"
                  style={{
                    marginTop: 16,
                  }}
                >

                  <div className="sectionHeading">

                    <div>
                      <span className="step">
                        3
                      </span>

                      <h3>
                        Signature
                        représentant
                        légal 2
                      </h3>
                    </div>

                  </div>

                  {signatureCanvas(
                    parent2SignatureRef
                  )}

                </div>


                <div
                  className="signatureCard"
                  style={{
                    marginTop: 16,
                  }}
                >

                  <div className="sectionHeading">

                    <div>
                      <span className="step">
                        4
                      </span>

                      <h3>
                        Signature du
                        mineur
                      </h3>
                    </div>

                    <p>
                      À recueillir
                      lorsque cela
                      est requis /
                      approprié selon
                      le formulaire
                      validé.
                    </p>

                  </div>

                  {signatureCanvas(
                    minorSignatureRef
                  )}

                </div>

              </div>


              <button
                type="submit"
                className="saveButton"
              >
                Enregistrer
                l'autorisation
                mineure
              </button>

            </section>

          </>
        )}


        {status && (
          <div className="statusMessage">
            {status}
          </div>
        )}

      </form>

    </main>
  );
}