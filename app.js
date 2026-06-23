import { auth, db } from "./firebase-config.js";

import {
  recalcularRanking,
  carregarRanking
} from "./ranking.js";

import {
  carregarMeusPalpites
} from "./meus-palpites.js";


import {
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";


import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  getCountFromServer
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";


const loginBtn = document.getElementById("loginBtn");
const usuarioDiv = document.getElementById("usuario");

const adminPanel =
document.getElementById("adminPanel");

const estatisticasAdmin =
document.getElementById("estatisticasAdmin");

const timeAInput =
document.getElementById("timeA");

const timeBInput =
document.getElementById("timeB");

const inicioInput =
document.getElementById("inicio");


const salvarJogoBtn =
document.getElementById("salvarJogo");


const recalcularRankingBtn =
document.getElementById("recalcularRanking");


const jogosAbertos =
document.getElementById("jogosAbertos");


const jogosEncerrados =
document.getElementById("jogosEncerrados");


const provider =
new GoogleAuthProvider();


console.log("APP CARREGOU");
console.log("VERSAO NOVA APP 23/06");
alert("APP NOVO CARREGADO");


let usuarioAtual = null;



loginBtn.addEventListener(
"click",
async () => {


  console.log("CLICOU");


  try {


    await signInWithPopup(
      auth,
      provider
    );


  } catch(error){

    console.error(error);

  }


});



async function criarUsuarioSeNecessario(user){


  const usuarioRef =
  doc(
    db,
    "usuarios",
    user.uid
  );


  const usuarioSnap =
  await getDoc(usuarioRef);



  if(!usuarioSnap.exists()){


    await setDoc(
      usuarioRef,
      {

        nome:user.displayName,

        email:user.email,

        foto:user.photoURL,

        pontos:0,

        admin:false,

        criadoEm:
        serverTimestamp()

      }
    );


    console.log(
      "Usuário criado."
    );

  }


}



async function contarPalpitesJogo(jogoId){


  const consulta =
  query(

    collection(
      db,
      "palpites"
    ),

    where(
      "jogoId",
      "==",
      jogoId
    )

  );


  const resultado =
  await getCountFromServer(
    consulta
  );


  return resultado.data().count;


}

async function carregarPalpitesDoJogo(jogoId){


const consulta =
query(
collection(db,"palpites"),
where(
"jogoId",
"==",
jogoId
)
);


const snapshot =
await getDocs(
consulta
);


let palpites = [];


for(const docItem of snapshot.docs){


const palpite =
docItem.data();


const usuarioSnap =
await getDoc(
doc(
db,
"usuarios",
palpite.usuarioId
)
);


const usuario =
usuarioSnap.data();



palpites.push({

nome:
usuario.nome,

golsA:
palpite.golsA,

golsB:
palpite.golsB

});


}


return palpites;


}

async function carregarEstatisticasAdmin(){


    if(!usuarioAtual?.admin){

        return;

    }



    const usuariosSnapshot =
    await getDocs(
        collection(
            db,
            "usuarios"
        )
    );



    const jogosSnapshot =
    await getDocs(
        collection(
            db,
            "jogos"
        )
    );



    const palpitesSnapshot =
    await getDocs(
        collection(
            db,
            "palpites"
        )
    );



    let lider = null;



    usuariosSnapshot.forEach(docItem=>{


        const usuario =
        docItem.data();



        if(
            !lider ||
            (usuario.pontos || 0)
            >
            (lider.pontos || 0)
        ){

            lider = usuario;

        }


    });



    estatisticasAdmin.innerHTML = `


    <div class="card shadow-sm">

        <div class="card-body">


        <h4>
        📊 Resumo do Bolão
        </h4>


        <hr>


        <p>
        👥 Usuários cadastrados:
        <strong>
        ${usuariosSnapshot.size}
        </strong>
        </p>



        <p>
        ⚽ Jogos cadastrados:
        <strong>
        ${jogosSnapshot.size}
        </strong>
        </p>



        <p>
        📋 Palpites realizados:
        <strong>
        ${palpitesSnapshot.size}
        </strong>
        </p>



        <p>
        🏆 Líder atual:

        <strong>

        ${
        lider
        ?
        `${lider.nome} - ${lider.pontos || 0} pontos`
        :
        "Sem dados"
        }

        </strong>

        </p>


        </div>

    </div>


    `;


}

async function buscarPalpiteUsuario(jogoId){

    if(!auth.currentUser){

        return null;

    }


    const idPalpite =
    `${auth.currentUser.uid}_${jogoId}`;


    const palpiteRef =
    doc(
        db,
        "palpites",
        idPalpite
    );


    const palpiteSnap =
    await getDoc(
        palpiteRef
    );


    if(
        palpiteSnap.exists()
    ){

        return palpiteSnap.data();

    }


    return null;

}

function calcularTempoRestante(dataInicio){


    const agora =
    new Date();


    const inicio =
    new Date(dataInicio);



    const diferenca =
    inicio - agora;



    if(diferenca <= 0){

        return "Palpites encerrados";

    }



    const horas =
    Math.floor(
        diferenca /
        (1000 * 60 * 60)
    );


    const minutos =
    Math.floor(
        (diferenca %
        (1000 * 60 * 60))
        /
        (1000 * 60)
    );


    const segundos =
    Math.floor(
        (diferenca %
        (1000 * 60))
        /
        1000
    );



    return `${horas}h ${minutos}min ${segundos}s`;

}

async function carregarJogos(){

  console.log("INICIO carregarJogos");

  try {

  jogosAbertos.innerHTML = "";

  jogosEncerrados.innerHTML = "";


  const snapshot =
  
  await getDocs(
    collection(
      db,
      "jogos"
    )
  );

const meusPalpites = {};

if(auth.currentUser){

  const consultaPalpites =
  query(
    collection(db,"palpites"),
    where(
      "usuarioId",
      "==",
      auth.currentUser.uid
    )
  );

  const snapshotPalpites =
  await getDocs(
    consultaPalpites
  );

  snapshotPalpites.forEach(docItem => {

    const palpite =
    docItem.data();

    meusPalpites[
      palpite.jogoId
    ] = palpite;

  });

}

  for(const docItem of snapshot.docs){


    const jogo =
    docItem.data();



    const quantidadePalpites =
    await contarPalpitesJogo(
      docItem.id
    );

const palpiteExistente =
meusPalpites[docItem.id] || null;

const temPalpite =
palpiteExistente !== null;

    const agora =
    new Date();


    const inicioJogo =
    new Date(
      jogo.inicio
    );


    const bloqueado =
    agora >= inicioJogo;

let listaPalpites = [];


if(false){

listaPalpites =
await carregarPalpitesDoJogo(
docItem.id
);

}

    const card =
    document.createElement(
      "div"
    );


    card.className =
    "card mb-3";



    card.innerHTML = `

<div class="card-body">


<h5>
${jogo.timeA} x ${jogo.timeB}
</h5>


<p>
Início:
${inicioJogo.toLocaleString()}
</p>

<p>
⏳ Fecha em:

<strong 
class="contador"
data-inicio="${jogo.inicio}">

${calcularTempoRestante(jogo.inicio)}

</strong>

</p>

<p>
📋 Palpites recebidos:
<strong>
${quantidadePalpites}
</strong>
</p>

${
bloqueado && listaPalpites.length > 0

?

`

<hr>

<h6>
📋 Palpites dos participantes:
</h6>


${

listaPalpites.map(p => `

<div>

<strong>
${p.nome}
</strong>

:
${p.golsA}
x
${p.golsB}

</div>

`).join("")

}


`

:

""

}

${temPalpite ? `

<div class="alert alert-success">

✅ Seu palpite:
<strong>
${palpiteExistente.golsA}
x
${palpiteExistente.golsB}
</strong>

</div>

` : "" }


${usuarioAtual?.admin && !jogo.encerrado ? `

<hr>

<h6>
Resultado Oficial
</h6>


<div class="row">

<div class="col">

<input
type="number"
min="0"
class="form-control resultadoA"
placeholder="${jogo.timeA}">

</div>


<div class="col">

<input
type="number"
min="0"
class="form-control resultadoB"
placeholder="${jogo.timeB}">

</div>

</div>



<button
class="btn btn-warning mt-2 salvarResultado">

Salvar Resultado

</button>


`:""}



${
bloqueado

?

`

<div class="alert alert-warning">

Palpites encerrados

</div>

`

:

`

<div class="row">

<div class="col">

<input
type="number"
min="0"
class="form-control golsA"
placeholder="${jogo.timeA}">

</div>


<div class="col">

<input
type="number"
min="0"
class="form-control golsB"
placeholder="${jogo.timeB}">

</div>


</div>


<button
class="btn btn-primary mt-3 salvarPalpite">

Salvar Palpite

</button>

`

}



</div>

`;



if(jogo.encerrado){

    jogosEncerrados.appendChild(card);

}
else{

    jogosAbertos.appendChild(card);

}

const contador =
card.querySelector(".contador");


if(contador){


setInterval(()=>{


const tempo =
calcularTempoRestante(
contador.dataset.inicio
);


contador.innerHTML =
tempo;



if(
tempo === "Palpites encerrados"
){


const card =
contador.closest(".card");



const inputs =
card.querySelectorAll(
".golsA, .golsB"
);



inputs.forEach(input=>{

    input.disabled = true;

});



const botao =
card.querySelector(
".salvarPalpite"
);



if(botao){

    botao.disabled = true;

    botao.innerHTML =
    "🔒 Palpites encerrados";

}


}



},1000);


}

if(usuarioAtual?.admin){


const btnResultado =
card.querySelector(
".salvarResultado"
);



if(btnResultado){


btnResultado.addEventListener(
"click",
async()=>{


const resultadoA =
Number(
card.querySelector(".resultadoA").value
);



const resultadoB =
Number(
card.querySelector(".resultadoB").value
);



if(
isNaN(resultadoA) ||
isNaN(resultadoB)
){

alert(
"Informe o resultado."
);

return;

}



await setDoc(

doc(
db,
"jogos",
docItem.id
),

{

...jogo,

resultadoA,

resultadoB,

encerrado:true

}

);



await recalcularRanking();



alert(
"Resultado salvo."
);



await carregarJogos();

await carregarRanking();


}

);


}


}





if(!bloqueado){


const btnSalvar =
card.querySelector(
".salvarPalpite"
);

if(palpiteExistente){


card.querySelector(".golsA").value =
palpiteExistente.golsA;


card.querySelector(".golsB").value =
palpiteExistente.golsB;


btnSalvar.innerHTML =
"Atualizar Palpite";


}

btnSalvar.addEventListener(
"click",
async()=>{

console.log("BOTÃO CLICADO");

const agora = new Date();

const inicioJogo =
new Date(jogo.inicio);


if(agora >= inicioJogo){

    alert(
      "O prazo para palpites encerrou."
    );


    await carregarJogos();


    return;

}

const golsA =
Number(
card.querySelector(".golsA").value
);



const golsB =
Number(
card.querySelector(".golsB").value
);



if(
isNaN(golsA) ||
isNaN(golsB)
){

alert(
"Informe os dois placares."
);

return;

}



const idPalpite =
`${auth.currentUser.uid}_${docItem.id}`;



await setDoc(

doc(
db,
"palpites",
idPalpite
),

{

usuarioId:
auth.currentUser.uid,

jogoId:
docItem.id,

golsA,

golsB,

atualizadoEm:
serverTimestamp()

}

);



alert(
"Palpite salvo!"
);



}

);


}



}

  console.log("FIM carregarJogos");

  } catch(error){

    console.error(
      "ERRO carregarJogos:",
      error
    );

  }

}

salvarJogoBtn?.addEventListener(
"click",
async()=>{


if(!usuarioAtual?.admin){

return;

}



const timeA =
timeAInput.value.trim();


const timeB =
timeBInput.value.trim();


const inicio =
inicioInput.value;



if(
!timeA ||
!timeB ||
!inicio
){

alert(
"Preencha todos os campos."
);

return;

}



await addDoc(

collection(
db,
"jogos"
),

{

timeA,

timeB,

inicio,


resultadoA:null,

resultadoB:null,


encerrado:false,


criadoEm:
serverTimestamp()


}

);



timeAInput.value="";
timeBInput.value="";
inicioInput.value="";



await carregarJogos();


}

);





recalcularRankingBtn?.addEventListener(
"click",
async()=>{


if(!usuarioAtual?.admin){

return;

}



await recalcularRanking();


await carregarRanking();



alert(
"Ranking recalculado!"
);



}

);





onAuthStateChanged(
auth,
async(user)=>{


if(user){



await criarUsuarioSeNecessario(
user
);



const usuarioRef =
doc(
db,
"usuarios",
user.uid
);



const usuarioSnap =
await getDoc(
usuarioRef
);



usuarioAtual =
usuarioSnap.data();





usuarioDiv.innerHTML = `

<div class="alert alert-success">

Bem-vindo, ${user.displayName}

</div>



<button
id="logoutBtn"
class="btn btn-danger">

Sair

</button>

`;





document
.getElementById("logoutBtn")
.addEventListener(
"click",
()=>{


signOut(auth);


}

);





if(usuarioAtual.admin){


adminPanel.style.display =
"block";

await carregarEstatisticasAdmin();

}else{


adminPanel.style.display =
"none";


}





await carregarJogos();


await carregarRanking();


await carregarMeusPalpites(
user.uid
);



}else{



usuarioAtual=null;


usuarioDiv.innerHTML="";


adminPanel.style.display =
"none";


}


}

);