import { db } from "./firebase-config.js";

import {
  doc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

async function importarCSV() {

  const resposta =
    await fetch("./palpites.csv");

  const texto =
    await resposta.text();

  console.log(texto);

  const linhas = texto.split("\n");

  console.log("Linhas:", linhas.length);

  linhas.shift();

  let contador = 0;

  for (const linha of linhas) {

    if (!linha.trim()) continue;

    const campos = linha.split(";");

    const usuarioId = campos[1]?.trim();
    const jogoId = campos[3]?.trim();
    const golsA = campos[4]?.trim();
    const golsB = campos[5]?.trim();

    if (
      !usuarioId ||
      !jogoId ||
      golsA === "" ||
      golsB === ""
    ) {
      continue;
    }

    const idPalpite =
      `${usuarioId}_${jogoId}`;

    await setDoc(
      doc(db, "palpites", idPalpite),
      {
        usuarioId,
        jogoId,
        golsA: Number(golsA),
        golsB: Number(golsB),
        atualizadoEm: serverTimestamp()
      }
    );

    contador++;
  }

  alert(`${contador} palpites importados`);
}

importarCSV();