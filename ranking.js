import { db } from "./firebase-config.js";

import {
    collection,
    getDocs,
    doc,
    updateDoc
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";


// Calcula a pontuação do palpite

export function calcularPontos(
    golsPalpiteA,
    golsPalpiteB,
    golsResultadoA,
    golsResultadoB
) {


    // acertou exatamente o placar

    if (
        golsPalpiteA === golsResultadoA &&
        golsPalpiteB === golsResultadoB
    ) {

        return 3;

    }


    // verifica vencedor

    const vencedorPalpite =
        Math.sign(
            golsPalpiteA - golsPalpiteB
        );


    const vencedorResultado =
        Math.sign(
            golsResultadoA - golsResultadoB
        );


    if (
        vencedorPalpite === vencedorResultado
    ) {

        return 1;

    }


    return 0;

}



// Recalcula todos os usuários

export async function recalcularRanking() {


    const usuariosSnapshot =
        await getDocs(
            collection(db, "usuarios")
        );


    const jogosSnapshot =
        await getDocs(
            collection(db, "jogos")
        );


    const palpitesSnapshot =
        await getDocs(
            collection(db, "palpites")
        );


    const pontosUsuarios = {};



    usuariosSnapshot.forEach(usuario => {

        pontosUsuarios[usuario.id] = 0;

    });



    jogosSnapshot.forEach(jogoDoc => {


        const jogo = jogoDoc.data();


        if (!jogo.encerrado) {
            return;
        }



        palpitesSnapshot.forEach(palpiteDoc => {


            const palpite =
                palpiteDoc.data();



            if (
                palpite.jogoId === jogoDoc.id
            ) {


                const pontos =
                    calcularPontos(

                        palpite.golsA,
                        palpite.golsB,

                        jogo.resultadoA,
                        jogo.resultadoB

                    );


                pontosUsuarios[
                    palpite.usuarioId
                ] += pontos;


            }


        });


    });



    // grava os pontos

    for (
        const usuarioId in pontosUsuarios
    ) {


        await updateDoc(

            doc(
                db,
                "usuarios",
                usuarioId
            ),

            {
                pontos:
                    pontosUsuarios[usuarioId]
            }

        );

    }


    console.log(
        "Ranking atualizado"
    );

}



// Carrega ranking na tela

export async function carregarRanking() {

    console.log("INICIO ranking");

    const rankingDiv =
        document.getElementById("ranking");


    rankingDiv.innerHTML = "";



    const snapshot =
        await getDocs(
            collection(db, "usuarios")
        );



    let usuarios = [];



    snapshot.forEach(doc => {

        usuarios.push({

            id: doc.id,

            ...doc.data()

        });

    });



    usuarios.sort(
        (a, b) =>
            (b.pontos || 0) -
            (a.pontos || 0)
    );



    usuarios.forEach(
        (usuario, index) => {


            let medalha = "";


            if(index === 0){
                medalha = "🥇";
            }
            else if(index === 1){
                medalha = "🥈";
            }
            else if(index === 2){
                medalha = "🥉";
            }
            else{
                medalha = `${index + 1}º`;
            }



            rankingDiv.innerHTML += `

            <div class="card mb-3 shadow-sm">

                <div class="card-body d-flex align-items-center">


                    <div 
                    class="me-3 fs-3">
                        ${medalha}
                    </div>



                    <img
                    src="${usuario.foto || ''}"
                    width="50"
                    height="50"
                    class="rounded-circle me-3"
                    >



                    <div>

                        <h5 class="mb-1">

                            ${usuario.nome}

                        </h5>


                        <span class="text-muted">

                            ${usuario.pontos || 0}
                            pontos

                        </span>

                    </div>


                </div>

            </div>

            `;


        }
    );

console.log("FIM ranking");
}