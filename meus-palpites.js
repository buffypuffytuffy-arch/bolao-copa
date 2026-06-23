import { db } from "./firebase-config.js";

import {
    calcularPontos
} from "./ranking.js";

import {
    collection,
    getDocs,
    query,
    where
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";



export async function carregarMeusPalpites(uid) {

    console.log("Carregando meus palpites:", uid);

    const div =
        document.getElementById(
            "meusPalpites"
        );


    div.innerHTML = "";



    const palpitesQuery =
        query(
            collection(db,"palpites"),
            where(
                "usuarioId",
                "==",
                uid
            )
        );



    const palpitesSnapshot =
        await getDocs(
            palpitesQuery
        );

    console.log(
    "Quantidade de palpites:",
    palpitesSnapshot.size
);



    if(palpitesSnapshot.empty){

        div.innerHTML = `

        <div class="alert alert-info">

            Você ainda não fez nenhum palpite.

        </div>

        `;

        return;

    }



    const jogosSnapshot =
        await getDocs(
            collection(db,"jogos")
        );



    let jogos = {};



    jogosSnapshot.forEach(doc=>{

        jogos[doc.id] = doc.data();

    });



    palpitesSnapshot.forEach(doc=>{


        const palpite =
            doc.data();



        const jogo =
            jogos[palpite.jogoId];



        if(!jogo) return;



        let resultado = "";

        let pontos = "";



        if(jogo.encerrado){


    const pontosGanhos =
        calcularPontos(

            palpite.golsA,
            palpite.golsB,

            jogo.resultadoA,
            jogo.resultadoB

        );



    resultado = `

    Resultado:

    ${jogo.timeA}
    ${jogo.resultadoA}

    x

    ${jogo.resultadoB}
    ${jogo.timeB}

    `;



    if(pontosGanhos === 3){

        pontos = `

        🎯 Placar exato!

        <strong>
        +${pontosGanhos} pontos
        </strong>

        `;

    }
    else if(pontosGanhos === 1){

        pontos = `

        ✅ Resultado correto!

        <strong>
        +${pontosGanhos} ponto
        </strong>

        `;

    }
    else{

        pontos = `

        ❌ Não pontuou

        `;

    }


}
        else{


            resultado = `

            Jogo ainda não realizado.

            `;


        }



        div.innerHTML += `

        <div class="card mb-3 shadow-sm">

            <div class="card-body">


                <h5>

                ${jogo.timeA}

                ${palpite.golsA}

                x

                ${palpite.golsB}

                ${jogo.timeB}

                </h5>


                <p>

                ${resultado}

                </p>


                <small class="text-muted">

                ${pontos}

                </small>


            </div>

        </div>


        `;



    });


}