devmode();
ungroovy();
inertia();
setBackground("#e6ced6");
setTheme("rose pine dawn");



let getcssv = function (v) {
    return getComputedStyle(document.documentElement).getPropertyValue(v).slice(1);
}


window.menu = function () {
        localStorage.setItem('permamenu', 'aberto');
        
        let b = getcssv("--bg");
        let t = getcssv("--text");
        let a = getcssv("--accent");
        let m = getcssv("--muted");
        let pb = getcssv("--panel-border");
        let wh = getcssv("--win-header");

      if (!exist("Menu")) {
        newidoc(`https://omnicode.vercel.app/canvas/poe.html?filtra=main&text=${t}&accent=${a}&muted=${m}&bg=${b}&panel-border=${pb}&win-header=${wh}&source=https://docs.google.com/spreadsheets/d/1K821gEs1HUvW4brTu_VRziZ6nr1wPvItNMQz5P3srtg/edit?gid=263245476#gid=263245476`, "Menu", 335, 556, 63, 68);
      }

      center("Menu");
}

window.visualcodeblocks = function () {
  let b = getcssv("--bg");
  let t = getcssv("--text");
  let a = getcssv("--accent");
  let m = getcssv("--muted");
  let pb = getcssv("--panel-border");
  let wh = getcssv("--win-header");

if (!exist("Visual Code Blocks")) {
  newidoc(`https://omnicode.vercel.app/canvas/poe.html?filtra=Visual%20Code%20Blocks&text=${t}&accent=${a}&muted=${m}&bg=${b}&panel-border=${pb}&win-header=${wh}&source=https://docs.google.com/spreadsheets/d/1K821gEs1HUvW4brTu_VRziZ6nr1wPvItNMQz5P3srtg/edit?gid=263245476#gid=263245476`, "Visual Code Blocks", 335, 556, 63, 68);
  }
  
  center("Visual Code Blocks");
}

window.programadisciplina = function () {
  if (!exist("Programa")) {
    newidoc("https://visse.vercel.app/v3-ementas/web.html?theme=and", "Programa");
  }

  center("Programa");
}

window.programadisciplinadgen = function () {
  if (!exist("Programa")) {
    newidoc("https://visse.vercel.app/v3-ementas/dgen.html?theme=and", "Programa");
  }

  center("Programa");
}

window.usosdaprogramacao = function () {

  if (!exist("Usos da programação")) {
      newidoc("https://slidelines.vercel.app/level/?filtra=_futuro&s=start&allblocks=true&timeheight=100&followbg=true&file=https://docs.google.com/spreadsheets/d/1Hja-7ozKTpcfhVX9sc3FkDH-NLj_RXllFIDTO8EIFV0/edit?gid=16733655#gid=16733655&&theme=https://slidelines.vercel.app/styles/leveloptmizednormal.css", "Usos da programação");
      
     
    }
    
  center("Usos da programação");
}

window.documentacao_codeblocks = function () {
  if (!exist("Documentação Visual Code Blocks")) {
    omninotebook("https://omnicode.vercel.app/notebook/documentacao_codeblocks.html", "Documentação Visual Code Blocks");
  }
  center("Documentação Visual Code Blocks");
}

window.documentacao_codeblocksnocanvas = function () {
  if (!exist("Usando Visual Code Blocks")) {
    omninotebook("https://omnicode.vercel.app/canvas/codeblocksnocavas.html", "Usando Visual Code Blocks");
  }
  center("Usando Visual Code Blocks");
}

window.noteinstruct = function () {
  if (!exist("Instruções")) {
    omninotebook("https://omnicode.vercel.app/notebook/creativecode.html", "Instruções");
  }
  center("Instruções");
  /* newidoc(`https://omnicode.vercel.app/notebook/?temptheme=${localStorage.getItem('infcanvas:theme')}&load=https://omnicode.vercel.app/notebook/creativecode.html`, "Instruções"); */
}

window.about = function () {
  if (!exist("Sobre")) {
    omninotebook("https://omnicode.vercel.app/canvas/sobrecanvas.html", "Sobre");
  }
  center("Sobre");
  /*
  newidoc(`https://omnicode.vercel.app/notebook/?temptheme=${localStorage.getItem('infcanvas:theme')}&load=https://omnicode.vercel.app/canvas/sobrecanvas.html`, "Sobre"); */
  
}

window.notedb = function () {
  if (!exist("Instruções SQL")) {
    omninotebook("https://omnicode.vercel.app/canvas/sql.html", "Instruções SQL");
  }
  center("Instruções SQL");
  /* newidoc(`https://omnicode.vercel.app/notebook/?temptheme=${localStorage.getItem('infcanvas:theme')}&load=https://omnicode.vercel.app/canvas/sql.html`, "Instruções"); */
}

window.notedatat = function () {
  if (!exist("Instruções DATAT")) {
    omninotebook("https://omnicode.vercel.app/canvas/sobredatat.html", "Instruções DATAT");
  }
  center("Instruções DATAT");
  /*
  newidoc(`https://omnicode.vercel.app/notebook/?temptheme=${localStorage.getItem('infcanvas:theme')}&load=https://omnicode.vercel.app/canvas/sobredatat.html`, "Instruções DATAT"); */
}

window.dadoseditor = function () {
  window.code("https://omnicode.vercel.app/examples/dadosdetestejson_code.js", "js");
  centerlastframe();
}

window.dadosnotebook = function () {
  window.omninotebook("https://omnicode.vercel.app/examples/dadosdetestejson_omninotebook.html");
  centerlastframe();
}

window.exemploviz = function () {
  code("https://omnidocs.vercel.app/livros/assets/codigosp5/processatabular.js", "P5", 787, 815, 335, -1080, "Visualização");
  datatgsdata();

  setTimeout(function () { 

    linkdata("DataT 1", "Visualização");
    setPosition("DataT 1", 398, 700, -193, -970);
    coderun("Visualização");
    
  }, 2500);
}

window.exemplodatainout = function () {
  code("https://omnidocs.vercel.app/livros/assets/codigojs/canvasdadosenvia.js", "Javascript", 604, 237, 335, -1500, "Saída de Dados");
  code("https://omnidocs.vercel.app/livros/assets/codigojs/canvasdadosrecebidos.js", "Javascript", 423, 200, 1112, -1850, "Entrada de Dados");
  center("Entrada de Dados");

  setTimeout(function () {
    linkdata("Saída de Dados", "Entrada de Dados");
  }, 2500);

  setTimeout(function () {
    samewindowcoderun("Saída de Dados");
  }, 2600);
  
  setTimeout(function () {
    samewindowcoderun("Entrada de Dados");
  }, 2700);
  
}


let omnicocount = 0;

window.omnicode = function () {
    let tema = localStorage.getItem('infcanvas:theme');
    if (localStorage.getItem('infcanvas:theme') == "gruvbox-dark") {
        tema = "gruvbox";
    }
    if (localStorage.getItem('infcanvas:theme') == "light") {
        tema = "dawn";
    }
    if (localStorage.getItem('infcanvas:theme') == "nord") {
        tema = "nord_dark";
    }
    omnicocount++;
  newidoc(`https://omnicode.vercel.app/clr?theme=${tema}&bgcolor=${getcssv("--bg")}&gutcolor=${getcssv("--bg")}&guttext=${getcssv("--accent")}&bordercolor=${getcssv("--bg")}&pborder=${getcssv("--panel-border")}&fgcolor=${getcssv("--text")}&hgcolor=${getcssv("--muted")}&basepoe=https://docs.google.com/spreadsheets/d/10wpfmMWn3igQF4rJBYCo8OR90igO1tfKwcmrot0ult0/edit?gid=1757230275#gid=1757230275`, "Omnicode " + omnicocount);
  centerlastframe();
}

window.omnicodelive = function () {
    let tema = localStorage.getItem('infcanvas:theme');
    if (localStorage.getItem('infcanvas:theme') == "gruvbox-dark") {
        tema = "gruvbox";
    }
    if (localStorage.getItem('infcanvas:theme') == "light") {
        tema = "dawn";
    }
    if (localStorage.getItem('infcanvas:theme') == "nord") {
        tema = "nord_dark";
    }
    omnicocount++;
    newidoc(`https://omnicode.vercel.app/cll?theme=${tema}&bgcolor=${getcssv("--bg")}&gutcolor=${getcssv("--bg")}&guttext=${getcssv("--accent")}&bordercolor=${getcssv("--bg")}&pborder=${getcssv("--panel-border")}&fgcolor=${getcssv("--text")}&hgcolor=${getcssv("--muted")}&basepoe=https://docs.google.com/spreadsheets/d/10wpfmMWn3igQF4rJBYCo8OR90igO1tfKwcmrot0ult0/edit?gid=1757230275#gid=1757230275`, "Omnicode " + omnicocount);
    
    centerlastframe();
}

window.exemplos = function () {

        let b = getcssv("--bg");
        let t = getcssv("--text");
        let a = getcssv("--accent");
        let m = getcssv("--muted");
        let pb = getcssv("--panel-border");
        let wh = getcssv("--win-header");

      if (!exist("Exemplos")) {
        newidoc(`https://omnicode.vercel.app/canvas/poe.html?filtra=&text=${t}&accent=${a}&muted=${m}&bg=${b}&panel-border=${pb}&win-header=${wh}&source=https://docs.google.com/spreadsheets/d/1K821gEs1HUvW4brTu_VRziZ6nr1wPvItNMQz5P3srtg/edit?gid=1599126170#gid=1599126170`, "Exemplos", 335, 556, -625, -317);
      }

      center("Exemplos");
}

window.omnihelp = function () {
  
        let b = getcssv("--bg");
        let t = getcssv("--text");
        let a = getcssv("--accent");
        let m = getcssv("--muted");
        let pb = getcssv("--panel-border");
        let wh = getcssv("--win-header");

      if (!exist("Omnihelp")) {
        newidoc(`https://omnicode.vercel.app/canvas/poe.html?filtra=omnihelp&text=${t}&accent=${a}&muted=${m}&bg=${b}&panel-border=${pb}&win-header=${wh}&source=https://docs.google.com/spreadsheets/d/1K821gEs1HUvW4brTu_VRziZ6nr1wPvItNMQz5P3srtg/edit?gid=263245476#gid=263245476`, "Omnihelp", 335, 556, -282, -125);
      }

      center("Omnihelp");
        
        localStorage.setItem('primeiroacesso', 'feito');
  
}


window.dicionariohtml = function () {
  if (!exist("Dicionário HTML")) {
    newidoc(`https://omnidocs.vercel.app/glossario/web.html?filtra=_html&titulo=Dicionário%20HTML&bg=${getcssv("--accent")}&fg=${getcssv("--bg")}`, "Dicionário HTML", 810, 990, -810, 990);
  }

  center("Dicionário HTML");
}

window.dicionariocss = function () {
  if (!exist("Dicionário CSS")) {
    newidoc(`https://omnidocs.vercel.app/glossario/web.html?filtra=_css&titulo=Dicionário%20CSS&bg=${getcssv("--accent")}&fg=${getcssv("--bg")}`, "Dicionário CSS", 930, 990, 180, 990);
  }

  center("Dicionário CSS");
}

window.exemplosweb = function () {
  if (!exist("Exemplos HTML, CSS e SVG")) {
    newidoc(`https://omnidocs.vercel.app/glossario/web.html?filtra=aula-web&titulo=Exemplos%20desenvolvido%20em%20aula&bg=${getcssv("--accent")}&fg=${getcssv("--bg")}`, "Exemplos HTML, CSS e SVG", 1110, 990, -2100, 990);
  }

  center("Exemplos HTML, CSS e SVG");
}

window.exemplosdgen = function () {
  if (!exist("Exemplos Javascript, P5, D3 e SVG")) {
    newidoc(`https://omnidocs.vercel.app/glossario/web.html?filtra=aula-dgen&titulo=Exemplos%20desenvolvido%20em%20aula&bg=${getcssv("--accent")}&fg=${getcssv("--bg")}`, "Exemplos Javascript, P5, D3 e SVG", 1110, 990, -3390, 990);
  }

  center("Exemplos Javascript, P5, D3 e SVG");
}


window.lpjd = function () {
  
  if (!exist("Livro PJD")) {
    newidoc("https://booklines.vercel.app/livros/javascript", "Livro PJD", 730, 1089, 114, -1078);
  }

}

window.pjd = function () {
  
  if (!exist("Capa")) {
    newidoc("https://omnidocs.vercel.app/livros/capas/javascript", "Capa", 446, 605, 72, 878);
  }

  if (!exist("Progamar?")) {
    newidoc("https://booklines.vercel.app/livros/javascript/js-programar.html?blink=Aprender%20a%20programar%20porqu%C3%AA?", "Progamar?", 822, 988, 615, 878);
  }

  if (!exist("Vibe Coding")) {
    newidoc("https://booklines.vercel.app/livros/javascript/js-vibe.html?blink=O%20programar%20nos%20tempos%20do%20Vibe%20Coding", "Vibe Coding", 822, 988, 1499, 876);
  }

  if (!exist("Aplicações")) {
    newidoc("https://slidelines.vercel.app/timelineh/?s=1&allblocks=true&startvisible=true&allowverticalscroll=true&timeheight=100&followbg=true&theme=https://slidelines.vercel.app/styles/subobservabletextsfixed.css&file=https://docs.google.com/spreadsheets/d/1Hja-7ozKTpcfhVX9sc3FkDH-NLj_RXllFIDTO8EIFV0/edit#gid=1908790630", "Aplicações", 1488, 982, 2420, 877);
  }

  if (!exist("Iniciando")) {
    newidoc("https://booklines.vercel.app/livros/javascript/js-comecando.html?blink=Primeiros%20passos", "Iniciando", 823, 987, 615, 1936);
  }

  if (!exist("Variáveis")) {
    newidoc("https://booklines.vercel.app/livros/javascript/js-variaveis.html?blink=Variáveis%20e%20constantes", "Variáveis", 822, 991, 1502, 1934);
  }

  if (!exist("Operações")) {
    newidoc("https://booklines.vercel.app/livros/javascript/js-operacoes.html?blink=Operações%20aritméticas%20e%20lógicas", "Operações", 819, 991, 2421, 1934);
  }

  if (!exist("Condicionais")) {
    newidoc("https://booklines.vercel.app/livros/javascript/js-condicionais.html?blink=Condicionais", "Condicionais", 821, 994, 3311, 1933);
  }

  if (!exist("Loops")) {
    newidoc("https://booklines.vercel.app/livros/javascript/js-loops.html?blink=Loops", "Loops", 823, 989, 617, 2990);
  }

  if (!exist("Funções")) {
    newidoc("https://booklines.vercel.app/livros/javascript/js-funcoes.html?blink=Funções", "Funções", 826, 989, 1506, 2989);
  }

  if (!exist("Arrays")) {
    newidoc("https://booklines.vercel.app/livros/javascript/js-arrays.html?blink=Arrays", "Arrays", 821, 989, 2423, 2987);
  }

  if (!exist("Funções das Arrays")) {
    newidoc("https://booklines.vercel.app/livros/javascript/js-arrayfunctions.html?blink=Funções%20das%20Arrays", "Funções das Arrays", 824, 987, 3312, 2988);
  }

  if (!exist("DOM")) {
    newidoc("https://booklines.vercel.app/livros/javascript/js-dom.html?blink=Document%20Object%20Model", "DOM", 825, 986, 620, 4034);
  }

  if (!exist("SVG")) {
    newidoc("https://booklines.vercel.app/livros/javascript/js-svg.html?blink=SVG", "SVG", 825, 982, 1511, 4035);
  }

  if (!exist("Dataviz")) {
    newidoc("https://booklines.vercel.app/livros/javascript/js-datavis.html?blink=Dataviz", "Dataviz", 823, 987, 2427, 4034);
  }

  if (!exist("Objetos")) {
    newidoc("https://booklines.vercel.app/livros/javascript/js-objetos.html?blink=Objetos", "Objetos", 823, 987, 625, 5079);
  }

  if (!exist("POO")) {
    newidoc("https://booklines.vercel.app/livros/javascript/js-poo0.html?blink=Programação%20Orientada%20a%20Objetos", "POO", 826, 989, 1514, 5078);
  }

  if (!exist("Mandala 1")) {
    newidoc("https://omnicode.vercel.app/?preview=100&nopoe=true&minial=true&nostatus=true&noconsole=true&bgcolor=ffffff&gutcolor=fffffff&bordercolor=ffffff&lang=p5&file=https://booklines.vercel.app/assets/codigosp5/arte_quadrados.js", "Mandala 1", 388, 368, -538, 878);
  }

  if (!exist("Mandala 2")) {
    newidoc("https://omnicode.vercel.app/?preview=100&nopoe=true&minial=true&nostatus=true&noconsole=true&bgcolor=ffffff&gutcolor=ffffff&bordercolor=ffffff&lang=p5&file=https://booklines.vercel.app/assets/codigosp5/exemplo-livroJSD_SE.js", "Mandala 2", 392, 370, -536, 1326);
  }

  if (!exist("Mandala 3")) {
    newidoc("https://omnicode.vercel.app/?preview=100&nopoe=true&minial=true&nostatus=true&noconsole=true&bgcolor=ffffff&gutcolor=ffffff&bordercolor=ffffff&lang=p5&file=https://booklines.vercel.app/assets/codigosp5/bass.js", "Mandala 3", 397, 368, 76, 1634);
  }


connect("Mandala 1", "Capa");
connect("Mandala 2", "Capa");
  connect("Mandala 3", "Capa");
  
  connect("Objetos", "POO");
  
  connect("SVG", "Dataviz");

  connect("Arrays", "Funções das Arrays");

  if (!exist("Code Mandala 1")) {
    newframe("https://omnicode.vercel.app/cll/?bgcolor=ffffff&gutcolor=ffffff&bordercolor=ffffff&lang=p5&file=https://booklines.vercel.app/assets/codigosp5/arte_quadrados.js", "Code Mandala 1", 1033, 869, -1775, 876);
  }

  connect("Code Mandala 1", "Mandala 1");

  if (!exist("Code Mandala 2")) {
    newframe("https://omnicode.vercel.app/cll/?bgcolor=ffffff&gutcolor=ffffff&bordercolor=ffffff&lang=p5&file=https://booklines.vercel.app/assets/codigosp5/exemplo-livroJSD_SE.js", "Code Mandala 2", 1039, 770, -1316, 1859);
  }

  connect("Code Mandala 2", "Mandala 2");

  if (!exist("Code Mandala 3")) {
    newframe("https://omnicode.vercel.app/cll/?bgcolor=ffffff&gutcolor=ffffff&bordercolor=ffffff&lang=p5&file=https://booklines.vercel.app/assets/codigosp5/bass.js", "Code Mandala 3", 1039, 766, -528, 2758);
  }

  if (!exist("Code Tour POO")) {
    newidoc("https://slidelines.vercel.app/level/?s=start&filtra=observable&allblocks=true&timeheight=100&followbg=true&file=https://docs.google.com/spreadsheets/d/1Hja-7ozKTpcfhVX9sc3FkDH-NLj_RXllFIDTO8EIFV0/edit?gid=1355216689#gid=1355216689&theme=https://slidelines.vercel.app/styles/leveloptmizednormal.css", "Code Tour POO", 1283, 987, 2428, 5078);
  }

  connect("Code Mandala 3", "Mandala 3");

  connect("Code Tour POO", "POO");

  center("Capa");
}

window.poo = function () {

  setZoom(.45);

  let tema = localStorage.getItem('infcanvas:theme');
    if (localStorage.getItem('infcanvas:theme') == "gruvbox-dark") {
        tema = "gruvbox";
    }
    if (localStorage.getItem('infcanvas:theme') == "light") {
        tema = "dawn";
    }
    if (localStorage.getItem('infcanvas:theme') == "nord") {
        tema = "nord_dark";
    }

  if (!exist("Code Tour POO")) {
    newidoc("https://slidelines.vercel.app/level/?s=start&filtra=observable&allblocks=true&timeheight=100&followbg=true&file=https://docs.google.com/spreadsheets/d/1Hja-7ozKTpcfhVX9sc3FkDH-NLj_RXllFIDTO8EIFV0/edit?gid=1355216689#gid=1355216689&theme=https://slidelines.vercel.app/styles/leveloptmizednormal.css", "Code Tour POO", 1283, 987, 2428, 5078);
  }
  
  if (!exist("POO 1")) {
    newidoc(`https://omnicode.vercel.app/run/?buffer=cpoo1&minimal=true&noconsole=true&preview=50&lang=p5&theme=${tema}&bgcolor=${getcssv("--bg")}&gutcolor=${getcssv("--bg")}&guttext=${getcssv("--accent")}&bordercolor=${getcssv("--bg")}&pborder=${getcssv("--panel-border")}&fgcolor=${getcssv("--text")}&hgcolor=${getcssv("--muted")}&file=https://omnicode.vercel.app/examples/objetos-inicio.js&basepoe=https://docs.google.com/spreadsheets/d/10wpfmMWn3igQF4rJBYCo8OR90igO1tfKwcmrot0ult0/edit?gid=1757230275#gid=1757230275`, "POO 1", 994, 704, 2589, 6214);
  }

  if (!exist("POO 2")) {
    newidoc(`https://omnicode.vercel.app/run/?buffer=cpoo2&minimal=true&noconsole=true&preview=50&lang=p5&theme=${tema}&bgcolor=${getcssv("--bg")}&gutcolor=${getcssv("--bg")}&guttext=${getcssv("--accent")}&bordercolor=${getcssv("--bg")}&pborder=${getcssv("--panel-border")}&fgcolor=${getcssv("--text")}&hgcolor=${getcssv("--muted")}&file=https://omnicode.vercel.app/examples/objetos-carrosobjetos.js&basepoe=https://docs.google.com/spreadsheets/d/10wpfmMWn3igQF4rJBYCo8OR90igO1tfKwcmrot0ult0/edit?gid=1757230275#gid=1757230275`, "POO 2", 994, 704, 3674, 6214);
  }

  if (!exist("POO 3")) {
    newidoc(`https://omnicode.vercel.app/run/?buffer=cpoo3&minimal=true&noconsole=true&preview=50&lang=p5&theme=${tema}&bgcolor=${getcssv("--bg")}&gutcolor=${getcssv("--bg")}&guttext=${getcssv("--accent")}&bordercolor=${getcssv("--bg")}&pborder=${getcssv("--panel-border")}&fgcolor=${getcssv("--text")}&hgcolor=${getcssv("--muted")}&file=https://omnicode.vercel.app/examples/objetos-carroanda.js&basepoe=https://docs.google.com/spreadsheets/d/10wpfmMWn3igQF4rJBYCo8OR90igO1tfKwcmrot0ult0/edit?gid=1757230275#gid=1757230275`, "POO 3", 994, 704, 4753, 6214);
  }

  if (!exist("POO 4")) {
    newidoc(`https://omnicode.vercel.app/run/?buffer=cpoo4&minimal=true&noconsole=true&preview=50&lang=p5&theme=${tema}&bgcolor=${getcssv("--bg")}&gutcolor=${getcssv("--bg")}&guttext=${getcssv("--accent")}&bordercolor=${getcssv("--bg")}&pborder=${getcssv("--panel-border")}&fgcolor=${getcssv("--text")}&hgcolor=${getcssv("--muted")}&file=https://omnicode.vercel.app/examples/objetos-carrodesenha.js&basepoe=https://docs.google.com/spreadsheets/d/10wpfmMWn3igQF4rJBYCo8OR90igO1tfKwcmrot0ult0/edit?gid=1757230275#gid=1757230275`, "POO 4", 994, 704, 5828, 6214);
  }

  if (!exist("POO 5")) {
    newidoc(`https://omnicode.vercel.app/run/?buffer=cpoo5&minimal=true&noconsole=true&preview=50&lang=p5&theme=${tema}&bgcolor=${getcssv("--bg")}&gutcolor=${getcssv("--bg")}&guttext=${getcssv("--accent")}&bordercolor=${getcssv("--bg")}&pborder=${getcssv("--panel-border")}&fgcolor=${getcssv("--text")}&hgcolor=${getcssv("--muted")}&file=https://omnicode.vercel.app/examples/objetos-carrocomdados.js&basepoe=https://docs.google.com/spreadsheets/d/10wpfmMWn3igQF4rJBYCo8OR90igO1tfKwcmrot0ult0/edit?gid=1757230275#gid=1757230275`, "POO 5", 994, 704, 6900, 6214);
  }

  if (!exist("POO 6")) {
    newidoc(`https://omnicode.vercel.app/run/?buffer=cpoo6&minimal=true&noconsole=true&preview=50&lang=p5&theme=${tema}&bgcolor=${getcssv("--bg")}&gutcolor=${getcssv("--bg")}&guttext=${getcssv("--accent")}&bordercolor=${getcssv("--bg")}&pborder=${getcssv("--panel-border")}&fgcolor=${getcssv("--text")}&hgcolor=${getcssv("--muted")}&file=https://omnicode.vercel.app/examples/objetos-carrosaleatorios.js&basepoe=https://docs.google.com/spreadsheets/d/10wpfmMWn3igQF4rJBYCo8OR90igO1tfKwcmrot0ult0/edit?gid=1757230275#gid=1757230275`, "POO 6", 994, 704, 7979, 6214);
  }

  if (!exist("POO 7")) {
    newidoc(`https://omnicode.vercel.app/run/?buffer=cpoo7&minimal=true&noconsole=true&preview=50&lang=p5&theme=${tema}&bgcolor=${getcssv("--bg")}&gutcolor=${getcssv("--bg")}&guttext=${getcssv("--accent")}&bordercolor=${getcssv("--bg")}&pborder=${getcssv("--panel-border")}&fgcolor=${getcssv("--text")}&hgcolor=${getcssv("--muted")}&file=https://omnicode.vercel.app/examples/objetos-inicializacaoseriada.js&basepoe=https://docs.google.com/spreadsheets/d/10wpfmMWn3igQF4rJBYCo8OR90igO1tfKwcmrot0ult0/edit?gid=1757230275#gid=1757230275`, "POO 7", 994, 704, 9054, 6214);
  }

  if (!exist("POO 8")) {
    newidoc(`https://omnicode.vercel.app/run/?buffer=cpoo8&minimal=true&noconsole=true&preview=50&lang=p5&theme=${tema}&bgcolor=${getcssv("--bg")}&gutcolor=${getcssv("--bg")}&guttext=${getcssv("--accent")}&bordercolor=${getcssv("--bg")}&pborder=${getcssv("--panel-border")}&fgcolor=${getcssv("--text")}&hgcolor=${getcssv("--muted")}&file=https://omnicode.vercel.app/examples/objetos-modeloecopia.js&basepoe=https://docs.google.com/spreadsheets/d/10wpfmMWn3igQF4rJBYCo8OR90igO1tfKwcmrot0ult0/edit?gid=1757230275#gid=1757230275`, "POO 8", 994, 704, 10132, 6214);
  }

  if (!exist("POO 9")) {
    newidoc(`https://omnicode.vercel.app/run/?buffer=cpoo9&minimal=true&noconsole=true&preview=50&lang=p5&theme=${tema}&bgcolor=${getcssv("--bg")}&gutcolor=${getcssv("--bg")}&guttext=${getcssv("--accent")}&bordercolor=${getcssv("--bg")}&pborder=${getcssv("--panel-border")}&fgcolor=${getcssv("--text")}&hgcolor=${getcssv("--muted")}&file=https://omnicode.vercel.app/examples/objetos-corrida.js&basepoe=https://docs.google.com/spreadsheets/d/10wpfmMWn3igQF4rJBYCo8OR90igO1tfKwcmrot0ult0/edit?gid=1757230275#gid=1757230275`, "POO 9", 994, 704, 11210, 6214);
  }


  connect("Code Tour POO", "POO");
  connect("POO 1", "Code Tour POO");
  connect("POO 2", "POO 1");
  connect("POO 3", "POO 2");
  connect("POO 4", "POO 3");
  connect("POO 5", "POO 4");
  connect("POO 6", "POO 5");
  connect("POO 7", "POO 6");
  connect("POO 8", "POO 7");
  connect("POO 9", "POO 8");

  center("Code Tour POO");


}

let jupts = 1;

window.jupyter = function () {
  newidoc("https://jupyter.org/try-jupyter/lab/?path=notebooks%2FIntro.ipynb", "Jupyter " + jupts);
  center("Jupyter " + jupts);
  jupts++;
}

window.aulasoutros = function () {
  if (!exist("Aulas Online")) {
    newidoc("https://slidelines.vercel.app/timelineh/?&filtra=githubpoet-&inverttopicos=true&startmiddle=true&startvisible=true&allblocks=true&pattern=true&allowverticalscroll=true&timeheight=110&followbg=true&file=https://docs.google.com/spreadsheets/d/1Hja-7ozKTpcfhVX9sc3FkDH-NLj_RXllFIDTO8EIFV0/edit?gid=958227439#gid=958227439&theme=https://slidelines.vercel.app/styles/pensadoresdc.css", "Aulas Online", 1020, 690);

  }

  center("Aulas Online");
  
}

window.refp5js = function () {
    if (!exist("Referência P5")) {
        newidoc("https://p5js.org/reference/", "Referência P5", 1200, 750);
    }

    center("Referência P5");
}


window.aulashtml = function () {
  if (!exist("Aulas HTML")) {
    newidoc("https://slidelines.vercel.app/timelineh/?filtra=progwebranoya-&allblocks=true&s=1&pattern=true&timelineheight=60px&startvisible=true&allowverticalscroll=true&timeheight=110&followbg=true&theme=https://slidelines.vercel.app/styles/aulasfilter.css&file=https://docs.google.com/spreadsheets/d/1Hja-7ozKTpcfhVX9sc3FkDH-NLj_RXllFIDTO8EIFV0/edit?gid=958227439#gid=958227439", "Aulas HTML", 1020, 690);

  }

  center("Aulas HTML");
  
}


window.aulasprocessing = function () {
  if (!exist("Aulas Processing")) {
    newidoc("https://slidelines.vercel.app/timelineh/?filtra=p55javaranoya-&allblocks=true&s=1&pattern=true&timelineheight=60px&startvisible=true&allowverticalscroll=true&timeheight=110&followbg=true&theme=https://slidelines.vercel.app/styles/aulasfilter.css&file=https://docs.google.com/spreadsheets/d/1Hja-7ozKTpcfhVX9sc3FkDH-NLj_RXllFIDTO8EIFV0/edit?gid=958227439#gid=958227439", "Aulas Processing", 1020, 690);

  }

  center("Aulas Processing");
  
}

window.aulasp5 = function () {
  if (!exist("Aulas P5")) {
    newidoc("https://slidelines.vercel.app/timelineh/?filtra=p5ranoya-&allblocks=true&s=1&pattern=true&timelineheight=60px&startvisible=true&allowverticalscroll=true&timeheight=110&followbg=true&theme=https://slidelines.vercel.app/styles/aulasfilter.css&file=https://docs.google.com/spreadsheets/d/1Hja-7ozKTpcfhVX9sc3FkDH-NLj_RXllFIDTO8EIFV0/edit?gid=958227439#gid=958227439", "Aulas P5", 1020, 690);

  }

  center("Aulas P5");
  
}

window.openlousa = function () {
  if (exist("Lousa Digital Web")) {
    remove("Lousa Digital Web");
  }
  if (!exist("Lousa Web")) {
    newidoc('https://www.tldraw.com/f/AYCjFayEVhgzvrg6wIVA_?d=v0.0.1403.827.page', 'Lousa Web')
  }
  center("Lousa Web");
}

window.lousa50 = function () {
    if (exist("Lousa Web")) {
      remove("Lousa Web");
    }
    if (exist("Lousa Digital")) {
      remove("Lousa Digital");
    }
    newidoc("https://www.tldraw.com/f/AYCjFayEVhgzvrg6wIVA_?d=v0.0.1403.827.page", "Lousa Digital", 1326, 765, -2251, -1059);
    widget("Lousa Digital");
    setPosition("Lousa Digital", "45%", "95%", 3, 40);
    noMiniMap();
    lock("Lousa Digital");
}

window.openlousadgen = function () {
  if (exist("Lousa Digital DGEN")) {
    remove("Lousa Digital DGEN");
  }
  if (!exist("Lousa DGEN")) {
    newidoc('https://www.tldraw.com/f/6VJcD6pdyvyMdZ9VmK97S?d=v0.0.1403.827.page', 'Lousa DGEN')
  }
  center("Lousa DGEN");
}

window.lousa50dgen = function () {
    if (exist("Lousa DGEN")) {
      remove("Lousa DGEN");
    }
    if (exist("Lousa Digital")) {
      remove("Lousa Digital");  
    }
    newidoc("https://www.tldraw.com/f/6VJcD6pdyvyMdZ9VmK97S?d=v0.0.1403.827.page", "Lousa Digital", 1326, 765, -2251, -1059);
    widget("Lousa Digital");
    setPosition("Lousa Digital", "45%", "95%", 3, 40);
    noMiniMap();
    lock("Lousa Digital");
}

window.vdoninjashare = function () {

  window.open("https://vdo.ninja/?push=VWPJ6Jvd&hash=e0c4&quality=1&password=virtualab&label=ACME_Virtual_Lab", "_blank");

  center("Professor");
}


window.videosvg = function () {
  if (!exist("Aulas SVG")) {
    newidoc("https://www.youtube.com/embed/EZ_mN0gaibQ?si=NmgMwbKA3MPRqaUP", "Aula SVG", 1020, 570);

  }

  center("Aula SVG");
  

}

window.usandoacmelabs = function () {
  if (!exist("ACME Labs")) {
    newidoc("https://www.youtube.com/embed/cZkq-EmGYpI?si=V2B9w1PTzSXc8oRa", "ACME Labs", 1020, 570);
  }

  center("ACME Labs");
}

window.usandoomnigraph = function () {
  if (!exist("Usando o Omnigraph")) {
    newidoc("https://www.youtube.com/embed/hs-UBRJyFKI?si=Z9eQaNc00TDPN5UF", "Usando o Omnigraph", 1020, 570);

  }
  
  center("Usando o Omnigraph");
}


window.regex = function () {
    newidoc('https://regexr.com/', 'Regexr');
    center("Regexr");

}

// Legacy

window.applelogo = function () {
  newidoc("https://apple2ts.com/?appmode=embed&crtdistort=off&color=green&scanlines=off&ghosting=off&#https://namco.vercel.app/a2/disk/Apple_LOGO.dsk", "Logo Apple");
  connect("Legacy", "Logo Apple");
  centerlastframe();
}

window.msxlogo = function () {
  newidoc("https://namco.vercel.app/sx/?ROM=logo.rom", "Logo MSX");
  connect("Legacy", "Logo MSX");
  centerlastframe();
}

window.applebasic = function () {
  newidoc("https://apple2ts.com/?appmode=embed&crtdistort=off&color=green&scanlines=on&ghosting=off&text=LIST", "BASIC Apple");
  connect("Legacy", "BASIC Apple");
  centerlastframe();
}

window.msxbasic = function () {
  newidoc("https://namco.vercel.app/sx/", "BASIC MSX");
  connect("Legacy", "BASIC MSX");
  centerlastframe();
}


window.gwbasic = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=gwb", "BASIC Dos");
  connect("Legacy", "BASIC Dos");
  centerlastframe();
}


window.turbobasic = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=tb", "Turbo BASIC");
  connect("Legacy", "Turbo BASIC");
  centerlastframe();
}




window.qbasic45 = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=qb45", "Quick BASIC 4.5");
  connect("Legacy", "Quick BASIC 4.5");
  centerlastframe();
}

window.qbasic71 = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=qbx71", "Quick BASIC 7.1");
  connect("Legacy", "Quick BASIC 7.1");
  centerlastframe();
}

window.vbasicdos = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=vb", "DOS Visual BASIC 2.0");
  connect("Legacy", "DOS Visual BASIC 2.0");
  centerlastframe();
}

window.vbasic = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=mvb1", "Visual BASIC 1.0");
  connect("Legacy", "Visual BASIC 1.0");
  centerlastframe();
}




window.pascal1 = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=tp1", "Turbo Pascal 1.0");
  connect("Legacy", "Turbo Pascal 1.0");
  centerlastframe();
}

window.pascal3 = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=tp3", "Turbo Pascal 3.0");
  connect("Legacy", "Turbo Pascal 3.0");
  centerlastframe();
}

window.pascal5 = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=btp5", "Turbo Pascal 5.0");
  connect("Legacy", "Turbo Pascal 5.0");
  centerlastframe();
}

window.pascal7 = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=tp7", "Turbo Pascal 7.0");
  connect("Legacy", "Turbo Pascal 7.0");
  centerlastframe();
}

window.pascalw1 = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=tpw", "Turbo Pascal Windows 1.5");
  connect("Legacy", "Turbo Pascal Windows 1.5");
  centerlastframe();
}

window.pascalw7 = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=bp7ofw", "Turbo Pascal Windows 7.0");
  connect("Legacy", "Turbo Pascal Windows 7.0");
  centerlastframe();
}

window.qpascal = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=qp", "Microsoft Quick Pascal 1.0");
  connect("Legacy", "Microsoft Quick Pascal 1.0");
  centerlastframe();
}

window.msqc = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=qc", "Microsoft Quick C");
  connect("Legacy", "Microsoft Quick C");
  centerlastframe();
}

window.btc = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=qp", "Borland Turbo C++ 3.0");
  connect("Legacy", "Borland Turbo C++ 3.0");
  centerlastframe();
}

window.delphi = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=delphi", "Borland Delphi");
  connect("Legacy", "Borland Delphi");
  centerlastframe();
}


window.wmath = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=mtmtk", "Wolfram Mathematica");
  connect("Legacy", "Wolfram Mathematica");
  centerlastframe();
}

window.db3 = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=atdb", "dBase III Plus");
  connect("Legacy", "dBase III Plus");
  centerlastframe();
}

window.db4 = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=BorDB4", "dBase IV");
  connect("Legacy", "dBase IV");
  centerlastframe();
}

window.foxpro = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=FPx2", "FoxPro 2.0");
  connect("Legacy", "FoxPro 2.0");
  centerlastframe();
}

window.foxprow = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=fpw26", "Windows FoxPro 2.6");
  connect("Legacy", "Windows FoxPro 2.6");
  centerlastframe();
}

window.paradox = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=PDOX45", "Paradox 4.5");
  connect("Legacy", "Paradox 4.5");
  centerlastframe();
}

window.paradoxw = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=bpadoxw", "Paradox for Windows");
  connect("Legacy", "Paradox for Windows");
  centerlastframe();
}

window.paradoxw45 = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=pdox45w", "Paradox 4.5 for Windows");
  connect("Legacy", "Paradox 4.5 for Windows");
  centerlastframe();
}


window.lotus = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=l123", "Lotus 1-2-3");
  centerlastframe();
}

window.visicalc = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=vc", "Visicalc");
  centerlastframe();
}

window.multiplan = function () {
  newidoc("https://namco.vercel.app/interfaces/?rom=mp", "Multiplan");
  centerlastframe();
}

window.listaeditores = function () {
  if (!exist("Editores de Código")) {
    newidoc("https://poepalette.vercel.app/csv?css=https://poepalette.vercel.app/dev/bigblue.css&json=https://docs.google.com/spreadsheets/d/10wpfmMWn3igQF4rJBYCo8OR90igO1tfKwcmrot0ult0/edit#gid=0&plugins=https://docs.google.com/spreadsheets/d/10wpfmMWn3igQF4rJBYCo8OR90igO1tfKwcmrot0ult0/edit#gid=162814784&css=https://poepalette.vercel.app/dev/bigblue.css", "Editores de Código", 860, 650, 450, -450);
  }

  center("Editores de Código");
}

window.legacy = function () {

  
        let b = getcssv("--bg");
        let t = getcssv("--text");
        let a = getcssv("--accent");
        let m = getcssv("--muted");
        let pb = getcssv("--panel-border");
        let wh = getcssv("--win-header");

      if (!exist("Legacy")) {
        newidoc(`https://omnicode.vercel.app/canvas/poe.html?filtra=oldprog&text=${t}&accent=${a}&muted=${m}&bg=${b}&panel-border=${pb}&win-header=${wh}&source=https://docs.google.com/spreadsheets/d/1K821gEs1HUvW4brTu_VRziZ6nr1wPvItNMQz5P3srtg/edit?gid=263245476#gid=263245476`, "Legacy", 335, 556, 408, 241);
      }

      center("Legacy");
}




  document.addEventListener('keydown', function (e) {
    if (e.key === 'F1' || e.keyCode == 112) {

      e.cancelBubble = true;
      e.cancelable = true;
      e.stopPropagation();
      e.preventDefault();
      e.returnValue = false;

      omnihelp();
    }

    if (e.key === 'F2' || e.keyCode == 113) {

      e.cancelBubble = true;
      e.cancelable = true;
      e.stopPropagation();
      e.preventDefault();
      e.returnValue = false;

      menu();
    }

  });



if (typeof localStorage.getItem('primeiroacesso') == 'undefined' || localStorage.getItem('primeiroacesso') == null || localStorage.getItem('primeiroacesso') == '') {
  omnihelp();
}

supermenubar("LABORATÓRIO VIRTUAL DE PROGRAMAÇÃO");

registermenu(30, "PROGRAMAÇÃO", [ 
  
  { label: 'Editor de Código', run: "code()" },
  { label: 'Notebook Computacional', run: "omninotebook()" },
  { label: 'Editor descartável', run: "omnicodelive()" },
  { label: "--" },
  { label: "Todos os ambientes de programação", run: "menu()" },
  { label: "Ambientes antigos de programação", run: "legacy()" },
  { label: "--" },
  { label: "Componentes", run: "visualcodeblocks()" },
  
]);

registermenu(140, "REFERÊNCIAS", [ 
  
  { label: 'Plano de Aula - Materiais das Mídias Computacionais', run: "programadisciplina()" },
  { label: 'Plano de Aula - Design Generativo / Paramétrico', run: "programadisciplinadgen()" },
  { label: "--" },
  { label: 'Usos da programação para profissionais de design', run: "usosdaprogramacao()" },
  { label: "--" },
  { label: 'Livro Programação Javascript para Designers', run: "lpjd()" },
  { label: 'Codetour: Programação Orientada a Objetos', run: "poo()" },
  { label: 'Referência de Programação em P5', run: "refp5js()" },
  { label: "--" },
  { label: 'Coleção de Exemplos', run: "exemplos()" },
  { label: 'Exemplos de HTML e CSS desenvolvidos em sala de aula', run: "exemplosweb()" },
  { label: 'Exemplos de Javascript desenvolvidos em sala de aula', run: "exemplosdgen()" },
  { label: "--" },
  { label: "Documentação de P5", run: "refp5js()" },
  { label: "Dicionário de HTML", run: "dicionariohtml()" },
  { label: "Dicionário CSS", run: "dicionariocss()" },
  { label: "--" },
  { label: "Documentações das ferramentas do laboratório", run: "omnihelp()" },

]);

window.importarestodenos = function () {
  loadscript("https://omnidocs.vercel.app/canvas/paraorestodenosimp.js");
}

window.hipermidiahipertexto = function () {
  if (!exist("Hipermídia/Hipertexto")) {
    newidoc("https://slidelines.vercel.app/timelineh/?allblocks=true&timeheight=110&followbg=true&file=https://docs.google.com/spreadsheets/d/1Hja-7ozKTpcfhVX9sc3FkDH-NLj_RXllFIDTO8EIFV0/edit?gid=1898658317#gid=1898658317&theme=https://slidelines.vercel.app/level/hypermedia.css", "Hipermídia / Hipertexto");
  }
  center("Hipermídia/Hipertexto");
}

window.historiacomunicacaodigital = function () {
  if (!exist("Comunicação Digital")) {
    newidoc("https://slidelines.vercel.app/timelineh/?allblocks=true&startmiddle=true&pattern=true&allowverticalscroll=true&timeheight=125&followbg=true&file=https://docs.google.com/spreadsheets/d/1Hja-7ozKTpcfhVX9sc3FkDH-NLj_RXllFIDTO8EIFV0/edit?gid=1461285437#gid=1461285437&theme=https://slidelines.vercel.app/level/altsmall.css", "Hipermídia / Hipertexto");
  }
  center ("Comunicação Digital"); 
}

window.historiaartegenerativa = function () {
  if (!exist("História da Arte Generativa")) {
    newidoc("https://slidelines.vercel.app/timelineh/?allblocks=true&startvisible=true&allowverticalscroll=true&followbg=true&timeheight=190&file=https://docs.google.com/spreadsheets/d/1Hja-7ozKTpcfhVX9sc3FkDH-NLj_RXllFIDTO8EIFV0/edit#gid=1569220645&theme=https://slidelines.vercel.app/level/arte.css", "História da Arte Generativa", 1020, 850);
  }

  center("História da Arte Generativa");
}

window.poeticascontemporaneas = function () {
  if (!exist("Poéticas Computacionais Contemporâneas")) {
    newidoc("https://slidelines.vercel.app/level/?s=init&followbg=true&file=https://docs.google.com/spreadsheets/d/1Hja-7ozKTpcfhVX9sc3FkDH-NLj_RXllFIDTO8EIFV0/edit?gid=1083358699#gid=1083358699&theme=https://slidelines.vercel.app/styles/minifit.css", "Poéticas Computacionais Contemporâneas", 1020, 850);
  }

  center("Poéticas Computacionais Contemporâneas");
}

window.linguagenscompoetica = function () {
  if (!exist("Linguagens das Poéticas Computacionais")) {
    newidoc("https://slidelines.vercel.app/khan/?bg=D40086&hg=E6169A&fg=7B305F&mark=FF6200&materiais=https://docs.google.com/spreadsheets/d/1Hja-7ozKTpcfhVX9sc3FkDH-NLj_RXllFIDTO8EIFV0/edit?gid=343860376#gid=343860376", "Linguagens das Poéticas Computacionais", 1020, 850);
  }

  center("Linguagens das Poéticas Computacionais");
}


window.vibecodingtexto1 = function () {
  if (!exist("Vibecoding - Leitura")) {
    newidoc("https://www.ranoya.com/pt/textos/vibecoding.php?id=T025&temptheme=cleantext&nomenu=true", "Vibecoding - Leitura", 1205, 792);
  }

  center("Vibecoding - Leitura");
}

window.vibecodingtexto2 = function () {
  if (!exist("Nos Tempos do Vibecoding")) {
    newidoc("https://booklines.vercel.app/pub/?titulo=O%20programar%20nos%20tempos%20do%20Vibe%20Coding&blink=O%20programar%20nos%20tempos%20do%20Vibe%20Coding&notebook=@ranoya/livrojavascript-17", "Nos Tempos do Vibecoding", 852, 796);
  }

  center("Nos Tempos do Vibecoding");
}

window.generativoimpresso = function () {

  let b = getcssv("--bg");
  let t = getcssv("--text");
  let a = getcssv("--accent");
  let m = getcssv("--muted");
  let pb = getcssv("--panel-border");
  let wh = getcssv("--win-header");
  
  if (!exist("Arte Generativa Impressa")) {
    newidoc(`https://omniboards.vercel.app/embed/?bg=${a}&fg=444444&hl=${b}&filtra=GENERATIVOIMPRESSO_QUADRO&limita=0", "Arte Generativa Impressa`, 886, 773, 1513, 62);
  }

  center("Arte Generativa Impressa");
}

window.poeticascomputacionais = function () {

  let b = getcssv("--bg");
  let t = getcssv("--text");
  let a = getcssv("--accent");
  let m = getcssv("--muted");
  let pb = getcssv("--panel-border");
  let wh = getcssv("--win-header");

  if (!exist("Poéticas Computacionais")) {
    newidoc(`https://omniboards.vercel.app/embed/?bg=${a}&fg=444444&hl=${b}&filtra=PO%C3%89TICACOMPUTACIONAL_QUADRO&limita=0`, "Poéticas Computacionais", 886, 773, 1513, 62);
  }

  center("Poéticas Computacionais");
}

window.pcdbr = function () {
  if (!exist("Processing Community Day Brasil")) {
    newidoc("https://www.ranoya.com/pt/futuro/pcdtimelinecanvas.php", "Processing Community Day Brasil", 1351, 710);
  }

  center("Processing Community Day Brasil");
}

window.originalprocessingclass = function () {

  if (!exist("Processing Java")) {
    newidoc("https://omnidocs.vercel.app/materiais/designgenerativo", "Processing Java", 927, 774);
  }

  center("Processing Java");
}

registermenu(240, "MATERIAIS", [ 
  
  { label: "O que são os Laboratórios Virtuais", run: "usandoacmelabs()" },
  { label: "Usando o Omnigraph (este ambiente)", run: "usandoomnigraph()" },
  { label: "--" },
  { label: 'Livro aberto de Programação Javascript para Designers', run: "pjd()" },
  { label: "Materiais das aulas de Processing em 2020", run: "originalprocessingclass()" },
  { label: "--" },
  { label: "Aulas de Programação Web Gravadas em 2021", run: "aulashtml()" },
  { label: "Aulas de Processing Gravadas em 2020", run: "aulasprocessing()" },
  { label: "Aulas de P5 Gravadas em 2021", run: "aulasp5()" },
  { label: "Aula de sintaxe SVG", run: "videosvg()" },
  { label: "--" },
  { label: "Posso usar IA para programar?", run: "vibecodingtexto1()" },
  { label: "Programando nos tempos do Vibecoding", run: "vibecodingtexto2()" },
  { label: "--" },
  { label: "Aulas online de Outros Professores", run: "aulasoutros()" },
  { label: "--" },
  { label: "Painel da Evolução da Mídia Computacional", run: `importarestodenos()` },
  { label: "História Material da Hipermídia", run: `hipermidiahipertexto()` },
  { label: "História da Comunicação Digital e da Internet", run: `historiacomunicacaodigital()` },
  { label: "Pioneiros da Arte Generativa", run: `historiaartegenerativa()` },
  { label: "Poéticas Computacionais Contemporâneas", run: `poeticascontemporaneas()` },
  { label: "Linguagens nas Poéticas Computacionais", run: `linguagenscompoetica()` },
  { label: "Poéticas Computacionais", run: `poeticascomputacionais()` },
  { label: "Arte Generativa Impressa", run: `generativoimpresso()` },
  { label: "Palestras Processing Community Day Brasil 2021-2023", run: `pcdbr()` }
 
]);

registermenu(330, "CANVAS", [ 
  
  { label: "Limpa a tela", run: "removeall()" },
  { label: "--" },
  { label: "Transmissão da tela", run: "vdoninjashare()" },
  { label: "Lousa Digital Webdesign", run: "openlousa()" },
  { label: "Lousa Digital Webdesign em Primeiro Plano", run: "lousa50()" },
  { label: "Lousa Digital DGEN", run: "openlousadgen()" },
  { label: "Lousa Digital DGEN em Primeiro Plano", run: "lousa50dgen()" },
  { label: "--" },
  { label: "Zoom 100%", run: "setZoom(1)" },
  { label: "Zoom 75%", run: "setZoom(.75)" },
  { label: "Zoom 65%", run: "setZoom(.65)"},
  { label: "Zoom 50%", run: "setZoom(.5)" },
  { label: "--" },
  { label: "Liga MiniMap", run: "miniMap()" },
  { label: "Desliga MiniMap", run: "noMiniMap()" },
  { label: "--" },
  { label: "Anotações (F6)", run: "draw()" },
  { label: "--" },
  { label: "Command Palette (CTRL+/)", run: "togglecommandpalette()" },
  { label: "--" },
  { label: "Linha de Comando (F3)", run: "devmode()" }

]);

miniMap();