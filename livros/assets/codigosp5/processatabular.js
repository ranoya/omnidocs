/* 
 * Conecte a janela de dados com o editor de código e
 * rode o processamento de visualização. Depois, 
 * filtre os dados com alguma das funções do DataT,
 * conecte a nova janela com o editor e rode o
 * processamento novamente.
 * 
 * Exemplo de função para filtragem:
 * btwfilter(arr, "ano", "1990>@>2000")
 */

function setup() {
    createCanvas(windowWidth, windowHeight);
    noStroke();
    background("#FFFFFF");
}

let dados = $_DATA.reverse();
let $_DATAOUT = dados;
let init = parseInt(dados[0].ano) - 1;

function draw() {

    fill("#FF5500");

    text(dados[0].ano, 50, 40);

    for (let i = 0; i < dados.length; i++) {
        rect(50, 50 + (i * 20), ((parseInt(dados[i].ano) - init) * 20), 15);
        text(dados[i].nome, 80 + ((parseInt(dados[i].ano) - init) * 20), 60 + (i * 20));

    }

    noLoop();
}