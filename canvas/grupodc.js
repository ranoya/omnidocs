setTheme("light");
multicolor();
inertia();
nodev();
setBackground("#cecd90");


// =================================================================================================
// OMNINOTEBOOK
// -------------------------------------------------------------------------------------------------
// omninotebook(url, titulo, w, h, x, y)
//   Abre o notebook computacional numa janela "doc". Se `url` for informada, o documento é
//   carregado como faz o parâmetro ?load= do notebook. Todos os parâmetros são opcionais.
//   O título padrão é "OmniNotebook" (se já existir, vira "OmniNotebook 2", "OmniNotebook 3"...).
//
// Troca de dados: usa o mecanismo do próprio Canvas Infinito (datain / dataout / linkdata).
//   Toda janela de notebook nasce com as duas portas (entrada à esquerda, saída à direita).
//   - Entrada: o que chegar por datain vira a global $_DATA (e $_DATAORIGIN guarda a origem);
//     em seguida as células são reexecutadas. Também dispara window "datain" (e.detail.data/.from).
//   - Saída: se uma célula atribuir $_DATAOUT (ex.: $_DATAOUT = resultado), o valor é enviado
//     com dataout(id).send(...) ao fim de cada execução do notebook — e também quando
//     $_DATAOUT mudar depois, em código assíncrono.
//   Ligue por linkdata("Origem", "OmniNotebook") / linkdata("OmniNotebook", "Destino") ou
//   arrastando da bolinha de saída até a de entrada.
// =================================================================================================
(function () {
  "use strict";

  // Código-fonte do notebook, embutido como string JSON ("<" escapado como < para não
  // encerrar este <script>). Para atualizar o notebook, substitua esta string inteira.
  var OMNINOTEBOOK_SOURCE = "\u003c!doctype html>\n\u003chtml lang=\"pt-BR\">\n\u003chead>\n\u003cmeta charset=\"utf-8\">\n\u003cmeta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n\u003ctitle>Notebook\u003c/title>\n\n\u003cstyle>\n  :root{\n    --text:#242424;\n    --muted:#8a8a8a;\n    --line:#e8e8e8;\n    --hover:#f4f4f4;\n    --code:#f8f8f7;\n    --accent:#4b72d8;\n    --error:#b42318;\n  }\n\n  *{box-sizing:border-box}\n\n  /* Scrollbars globais */\n  *{\n    /* scrollbar-color:var(--accent) transparent; */\n  }\n\n  *::-webkit-scrollbar{\n    width:10px;\n    height:10px;\n    background-color:transparent;\n  }\n\n  *::-webkit-scrollbar-track{\n    background-color:transparent;\n  }\n\n  *::-webkit-scrollbar-button{\n    display:none;\n    width:0;\n    height:0;\n  }\n\n  *::-webkit-scrollbar-thumb{\n    background-color:transparent;\n    background-image:repeating-linear-gradient(45deg, transparent 0, transparent 1px, var(--accent) 0, var(--accent) 25%);\n    background-size:4px 4px;\n    opacity:.5;\n  }\n\n  *::-webkit-scrollbar-thumb:hover,\n  *::-webkit-scrollbar-thumb:active{\n    opacity:1;\n  }\n\n  body{\n    margin:0;\n    background:white;\n    color:var(--text);\n    font-family:ui-sans-serif,-apple-system,BlinkMacSystemFont,\"Segoe UI\",Roboto,Helvetica,Arial,sans-serif;\n    font-size:15px;\n  }\n\n  #document{\n    width:min(900px,calc(100vw - 48px));\n    margin:70px auto 160px;\n  }\n\n  .cell{\n    position:relative;\n    display:grid;\n    grid-template-columns:36px minmax(0,1fr);\n    min-height:38px;\n  }\n\n  .gutter{\n    position:relative;\n    user-select:none;\n    cursor:grab;\n  }\n\n  .gutter:active{cursor:grabbing}\n\n  .gutter::before{\n    content:\"\";\n    position:absolute;\n    left:12px;\n    top:12px;\n    width:3px;\n    height:3px;\n    border-radius:50%;\n    background:transparent;\n    box-shadow:\n      0 6px 0 transparent,0 12px 0 transparent,\n      5px 0 0 transparent,5px 6px 0 transparent,5px 12px 0 transparent;\n  }\n\n  .gutter:hover::before{\n    background:#b8b8b8;\n    box-shadow:\n      0 6px 0 #b8b8b8,0 12px 0 #b8b8b8,\n      5px 0 0 #b8b8b8,5px 6px 0 #b8b8b8,5px 12px 0 #b8b8b8;\n  }\n\n  .cell-content{\n    min-width:0;\n    padding:0 0 14px;\n  }\n\n  .code-row{\n    display:grid;\n    grid-template-columns:36px 34px minmax(0,1fr);\n    column-gap:0;\n    align-items:start;\n    margin-left:-36px;\n  }\n\n  .code-controls{\n    display:flex;\n    flex-direction:column;\n    align-items:center;\n    gap:3px;\n    padding-top:7px;\n    color:#a0a0a0;\n  }\n\n  .cell-type{\n    font-size:9px;\n    line-height:1;\n    color:#999;\n    writing-mode:vertical-rl;\n    transform:rotate(180deg);\n    letter-spacing:.02em;\n    user-select:none;\n  }\n\n  .code-toggle{\n    width:22px;\n    height:22px;\n    padding:0;\n    border:0;\n    border-radius:4px;\n    background:transparent;\n    color:#999;\n    cursor:pointer;\n    font-size:12px;\n    line-height:22px;\n  }\n\n  .code-toggle:hover{\n    background:#f1f1f1;\n    color:#555;\n  }\n\n  .code-hidden .code-editor{\n    display:none;\n  }\n\n  .code-hidden .code-controls{\n    padding-top:0;\n    height:22px;\n  }\n\n  .code-hidden .cell-type{\n    display:none;\n  }\n\n  .code-hidden .code-row{\n    min-height:22px;\n    height:22px;\n  }\n\n  textarea{\n    display:block;\n    width:100%;\n    min-height:38px;\n    padding:7px 0;\n    margin:0;\n    border:0;\n    outline:none;\n    resize:none;\n    overflow:hidden;\n    background:transparent;\n    color:var(--text);\n    font:inherit;\n    line-height:1.55;\n  }\n\n  .code-editor{\n    position:relative;\n    margin-left:7px;\n    border-radius:5px;\n    overflow:hidden;\n    background:#aaaaaa26;\n  }\n\n  .code-editor pre,\n  .code-editor textarea{\n    margin:0;\n    padding:9px 13px;\n    width:100%;\n    min-height:38px;\n    border:0;\n    font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,\"Liberation Mono\",monospace;\n    font-size:13px;\n    line-height:1.55;\n    tab-size:2;\n    white-space:pre-wrap;\n    overflow:auto;\n    word-break:normal;\n  }\n\n  .code-editor pre{\n    position:relative;\n    z-index:1;\n    pointer-events:none;\n    min-height:100%;\n    \n  }\n\n  .code-editor pre code{\n    font:inherit;\n    white-space:inherit;\n    word-break:inherit;\n  }\n\n  .code-editor textarea{\n    position:absolute;\n    z-index:2;\n    inset:0;\n    height:100%;\n    resize:none;\n    outline:none;\n    background:transparent;\n    color:transparent;\n    -webkit-text-fill-color:transparent;\n    caret-color:var(--text);\n    overflow:hidden;\n  }\n\n  .code-editor textarea::selection{\n    background:rgba(75,114,216,.25);\n    -webkit-text-fill-color:transparent;\n  }\n\n  .code-editor:focus-within{\n    box-shadow:inset 0 0 0 1px #e2e2e2;\n  }\n\n  .output{\n    margin:0 0 6px;\n    padding:0 13px 10px;\n    border-left:2px solid transparent;\n    color:#303030;\n    transition:border-color .12s ease;\n  }\n\n  .cell-content:hover .output{\n    border-left-color:transparent;\n  }\n\n  .cell-content:has(.output:hover) .output,\n  .cell-content:has(.code-editor:hover) .output{\n    border-left-color:#ececec;\n  }\n\n  .output:empty{display:none}\n\n  .output-item{\n    padding:4px 0;\n    overflow:auto;\n  }\n\n  .output-item + .output-item{\n    border-top:1px solid var(--line);\n  }\n\n  .output pre{\n    margin:0;\n    white-space:pre-wrap;\n    word-break:break-word;\n    font:13px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;\n  }\n\n  .output .text{white-space:pre-wrap}\n\n  .output table{\n    border-collapse:collapse;\n    font-size:13px;\n  }\n\n  .output th,.output td{\n    border:1px solid #ddd;\n    padding:4px 8px;\n    text-align:left;\n  }\n\n  .error{\n    color:var(--error);\n    white-space:pre-wrap;\n    font:13px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;\n  }\n\n  .empty-cell{min-height:44px}\n\n  .empty-cell textarea{\n    color:transparent;\n    caret-color:var(--text);\n  }\n\n  .empty-cell textarea:focus{\n    background:#fafafa;\n    border-radius:5px;\n  }\n\n  .dragging{opacity:.35}\n\n  .drag-over{\n    position:relative;\n  }\n\n  .drag-over::before{\n    content:\"\";\n    position:absolute;\n    left:36px;\n    right:0;\n    top:-4px;\n    height:2px;\n    background:var(--accent);\n    border-radius:2px;\n    z-index:5;\n  }\n\n  .cell-tools{\n    position:absolute;\n    right:4px;\n    top:4px;\n    display:none;\n    gap:3px;\n    z-index:3;\n  }\n\n  .cell:hover .cell-tools,\n  .cell:focus-within .cell-tools{\n    display:flex;\n  }\n\n  .tool{\n    border:0;\n    background:white;\n    color:#888;\n    border-radius:4px;\n    width:25px;\n    height:25px;\n    cursor:pointer;\n    font-size:13px;\n  }\n\n  .tool:hover{\n    background:var(--hover);\n    color:#333;\n  }\n\n  /* Menu contextual do gutter */\n  #context-menu{\n    position:fixed;\n    z-index:1000;\n    display:none;\n    min-width:190px;\n    padding:5px;\n    background:white;\n    border:1px solid #ddd;\n    border-radius:8px;\n    box-shadow:0 8px 28px rgba(0,0,0,.14);\n  }\n\n  #context-menu.open{display:block}\n\n  .menu-title{\n    padding:6px 9px 5px;\n    color:#999;\n    font-size:10px;\n    text-transform:uppercase;\n    letter-spacing:.08em;\n  }\n\n  .menu-item{\n    display:flex;\n    align-items:center;\n    gap:9px;\n    width:100%;\n    padding:7px 9px;\n    border:0;\n    border-radius:5px;\n    background:transparent;\n    cursor:pointer;\n    color:#333;\n    text-align:left;\n    font:13px inherit;\n  }\n\n  .menu-item:hover{background:#f3f4f6}\n\n  .menu-item.active{\n    background:#edf2ff;\n    color:#315cc2;\n  }\n\n  .menu-icon{\n    width:20px;\n    color:#777;\n    font:11px ui-monospace,monospace;\n  }\n\n  @media(max-width:600px){\n    #document{\n      width:calc(100vw - 24px);\n      margin-top:35px;\n    }\n\n    .cell{grid-template-columns:28px minmax(0,1fr)}\n    .gutter::before{left:7px}\n    .drag-over::before{left:28px}\n    .cell-type{left:28px}\n  }\n\u003c/style>\n\n\u003clink id=\"highlight-theme\" rel=\"stylesheet\"\n      href=\"https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.12.0/styles/github.min.css\">\n\n\u003cscript src=\"https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.12.0/highlight.min.js\">\u003c/script>\n\n\u003c!-- Markdown -> HTML -->\n\u003cscript src=\"https://cdn.jsdelivr.net/npm/marked/marked.min.js\">\u003c/script>\n\n\u003c!-- TypeScript -> JavaScript -->\n\u003cscript src=\"https://cdn.jsdelivr.net/npm/typescript@5.9.2/lib/typescript.min.js\">\u003c/script>\n\n\u003c!-- p5.js -->\n\u003cscript src=\"https://cdn.jsdelivr.net/npm/p5@1.11.10/lib/p5.min.js\">\u003c/script>\n\n\n\u003cstyle id=\"notebook-theme-system\">\n:root{\n  --theme-bg:#ffffff;\n  --theme-text:#242424;\n  --theme-muted:#8a8a8a;\n  --theme-line:#e8e8e8;\n  --theme-hover:#f4f4f4;\n  --theme-code:#f8f8f7;\n  --theme-accent:#4b72d8;\n  --theme-secondary:#6a5acd;\n  --theme-error:#b42318;\n}\nbody{background:var(--theme-bg);color:var(--theme-text)}\n.code-editor{background:#aaaaaa26}\n.code-editor pre{background:transparent !important}\n.code-editor pre code.hljs{background:transparent !important;color:var(--theme-text)}\n.code-toggle:hover{background:var(--theme-hover);color:var(--theme-text)}\n.output{color:var(--theme-text);border-left-color:transparent}\n.context-menu{background:var(--theme-bg);color:var(--theme-text);border-color:var(--theme-line)}\n.menu-item{color:var(--theme-text)}\n.menu-item:hover{background:var(--theme-hover)}\n.menu-item.active{background:var(--theme-hover);color:var(--theme-accent)}\n.cell-type{color:var(--theme-muted)}\n.cell-type:hover{color:var(--theme-text)}\n.gutter:hover::before{background:var(--theme-muted);box-shadow:0 6px 0 var(--theme-muted),0 12px 0 var(--theme-muted),5px 0 0 var(--theme-muted),5px 6px 0 var(--theme-muted),5px 12px 0 var(--theme-muted)}\n.error{color:var(--theme-error)}\n.markdown-output a{color:var(--theme-accent)}\n::selection{background:var(--theme-accent);color:var(--theme-bg)}\n\u003c/style>\n\n\u003c/head>\n\n\u003cbody>\n\u003cinput id=\"local-notebook-import\" type=\"file\" accept=\".html,.htm,text/html\" hidden>\n\u003cstyle id=\"notebook-global-css\">\u003c/style>\n\u003cmain id=\"document\">\u003c/main>\n\n\u003cdiv id=\"context-menu\">\n  \u003cdiv class=\"menu-title\">Tipo da célula\u003c/div>\n  \u003cbutton class=\"menu-item\" data-type=\"javascript\">\n    \u003cspan class=\"menu-icon\">JS\u003c/span> JavaScript\n  \u003c/button>\n  \u003cbutton class=\"menu-item\" data-type=\"typescript\">\n    \u003cspan class=\"menu-icon\">TS\u003c/span> TypeScript\n  \u003c/button>\n  \u003cbutton class=\"menu-item\" data-type=\"p5\">\n    \u003cspan class=\"menu-icon\">p5\u003c/span> P5.js\n  \u003c/button>\n  \u003cbutton class=\"menu-item\" data-type=\"html\">\n    \u003cspan class=\"menu-icon\">&lt;/&gt;\u003c/span> HTML\n  \u003c/button>\n  \u003cbutton class=\"menu-item\" data-type=\"css\">\n    \u003cspan class=\"menu-icon\">CSS\u003c/span> CSS\n  \u003c/button>\n  \u003cbutton class=\"menu-item\" data-type=\"markdown\">\n    \u003cspan class=\"menu-icon\">MD\u003c/span> Markdown\n  \u003c/button>\n\u003c/div>\n\n\u003cscript>\n(() => {\n  \"use strict\";\n\n  const root = document.querySelector(\"#document\");\n  const contextMenu = document.querySelector(\"#context-menu\");\n\n  const cells = [];\n  let nextId = 1;\n  let draggedId = null;\n  let activeCellId = null;\n  let contextCellId = null;\n\n  const STORAGE_KEY = \"vanilla-notebook-document-v1\";\n\n  const HIGHLIGHT_CDN =\n    \"https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.12.0/styles/\";\n\n  // Nomes amigáveis podem ser usados diretamente em ?temptheme=...\n  // Também aceitamos o caminho relativo de qualquer tema disponível no\n  // pacote do Highlight.js, por exemplo:\n  // ?temptheme=base16%2Fgruvbox-dark-hard\n  const THEME_ALIASES = {\n    \"auto\": null,\n    \"light\": \"github\",\n    \"github\": \"github\",\n    \"github dark\": \"github-dark\",\n    \"github-dark\": \"github-dark\",\n    \"github dark dimmed\": \"github-dark-dimmed\",\n    \"dracula\": \"dracula\",\n    \"nord\": \"nord\",\n    \"monokai\": \"monokai\",\n    \"one dark\": \"atom-one-dark\",\n    \"one-dark\": \"atom-one-dark\",\n    \"solarized dark\": \"solarized-dark\",\n    \"solarized-dark\": \"solarized-dark\",\n    \"solarized light\": \"solarized-light\",\n    \"solarized-light\": \"solarized-light\",\n    \"gruvbox dark\": \"base16/gruvbox-dark-medium\",\n    \"gruvbox-dark\": \"base16/gruvbox-dark-medium\",\n    \"gruvbox light\": \"base16/gruvbox-light-medium\",\n    \"gruvbox-light\": \"base16/gruvbox-light-medium\"\n  };\n\n  function normalizeThemeName(value){\n    return String(value || \"\")\n      .trim()\n      .replace(/\\.css$/i, \"\")\n      .replace(/\\s+/g, \" \")\n      .toLowerCase();\n  }\n\n  function resolveHighlightTheme(value){\n    let raw = String(value || \"\").trim();\n    if(!raw || normalizeThemeName(raw) === \"auto\"){\n      return window.matchMedia(\"(prefers-color-scheme: dark)\").matches\n        ? \"github-dark\"\n        : \"github\";\n    }\n\n    const normalized = normalizeThemeName(raw);\n    if(THEME_ALIASES[normalized]) return THEME_ALIASES[normalized];\n\n    // Permite qualquer nome de arquivo/caminho existente no diretório\n    // de estilos do Highlight.js.\n    return raw\n      .replace(/^styles\\//i, \"\")\n      .replace(/\\.css$/i, \"\")\n      .replace(/^\\/+|\\/+$/g, \"\");\n  }\n\n  function hexToRgb(value){\n    const m = String(value || \"\").trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);\n    if(!m) return null;\n    const h = m[1].length === 3 ? m[1].split(\"\").map(x => x+x).join(\"\") : m[1];\n    return {\n      r: parseInt(h.slice(0,2),16),\n      g: parseInt(h.slice(2,4),16),\n      b: parseInt(h.slice(4,6),16)\n    };\n  }\n\n  function rgbToHex(rgb){\n    const c = n => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2,\"0\");\n    return \"#\" + c(rgb.r) + c(rgb.g) + c(rgb.b);\n  }\n\n  function mixColors(a, b, amount){\n    const ca = hexToRgb(a), cb = hexToRgb(b);\n    if(!ca || !cb) return a || b;\n    return rgbToHex({\n      r: ca.r + (cb.r-ca.r)*amount,\n      g: ca.g + (cb.g-ca.g)*amount,\n      b: ca.b + (cb.b-ca.b)*amount\n    });\n  }\n\n  function createHighlightProbe(){\n    const host = document.createElement(\"div\");\n    host.setAttribute(\"aria-hidden\", \"true\");\n    host.style.cssText =\n      \"position:fixed;left:-10000px;top:-10000px;width:1px;height:1px;\" +\n      \"overflow:hidden;pointer-events:none;opacity:0;\";\n    host.innerHTML =\n      '\u003cpre class=\"hljs\">\u003ccode class=\"hljs\">' +\n        '\u003cspan class=\"hljs-comment\">comment\u003c/span>' +\n        '\u003cspan class=\"hljs-keyword\">keyword\u003c/span>' +\n        '\u003cspan class=\"hljs-string\">string\u003c/span>' +\n        '\u003cspan class=\"hljs-number\">123\u003c/span>' +\n        '\u003cspan class=\"hljs-built_in\">built_in\u003c/span>' +\n        '\u003cspan class=\"hljs-title\">title\u003c/span>' +\n        '\u003cspan class=\"hljs-deletion\">deletion\u003c/span>' +\n      '\u003c/code>\u003c/pre>';\n    document.body.appendChild(host);\n    return host;\n  }\n\n  function readHighlightColors(){\n    const probe = createHighlightProbe();\n    const code = probe.querySelector(\"code\");\n    const read = selector => {\n      const el = probe.querySelector(selector);\n      if(!el) return null;\n      const cs = getComputedStyle(el);\n      return cs.color && cs.color !== \"rgba(0, 0, 0, 0)\" ? cs.color : null;\n    };\n    const bg = getComputedStyle(code).backgroundColor;\n    const text = read(\"code\") || getComputedStyle(code).color;\n    const comment = read(\".hljs-comment\") || text;\n    const keyword = read(\".hljs-keyword\") || text;\n    const string = read(\".hljs-string\") || keyword;\n    const deletion = read(\".hljs-deletion\") || keyword;\n\n    document.body.removeChild(probe);\n\n    function cssColorToHex(value, fallback){\n      const m = String(value || \"\").match(\n        /^rgba?\\(([\\d.]+),\\s*([\\d.]+),\\s*([\\d.]+)/\n      );\n      return m ? rgbToHex({r:+m[1],g:+m[2],b:+m[3]}) : fallback;\n    }\n\n    const bgHex = cssColorToHex(bg, getComputedStyle(document.body).backgroundColor);\n    const textHex = cssColorToHex(text, \"#242424\");\n    const mutedHex = cssColorToHex(comment, mixColors(textHex,bgHex,.55));\n    const accentHex = cssColorToHex(keyword, \"#4b72d8\");\n    const secondaryHex = cssColorToHex(string, accentHex);\n    const errorHex = cssColorToHex(deletion, \"#b42318\");\n\n    return {\n      bg: bgHex,\n      text: textHex,\n      muted: mutedHex,\n      line: mixColors(bgHex, textHex, .16),\n      hover: mixColors(bgHex, textHex, .07),\n      code: bgHex,\n      accent: accentHex,\n      secondary: secondaryHex,\n      error: errorHex\n    };\n  }\n\n  function applyTheme(requested){\n    const highlightName = resolveHighlightTheme(requested);\n    const highlightLink = document.getElementById(\"highlight-theme\");\n\n    if(highlightLink){\n      const desiredHref = HIGHLIGHT_CDN + highlightName + \".min.css\";\n      if(highlightLink.getAttribute(\"href\") !== desiredHref){\n        highlightLink.href = desiredHref;\n      }\n      const sync = () => syncNotebookToHighlightTheme();\n      highlightLink.addEventListener(\"load\", sync, {once:true});\n      highlightLink.addEventListener(\"error\", () => {\n        // Se um nome arbitrário não existir, voltamos ao GitHub.\n        if(highlightName !== \"github\"){\n          highlightLink.href = HIGHLIGHT_CDN + \"github.min.css\";\n          highlightLink.addEventListener(\"load\", sync, {once:true});\n        }\n      }, {once:true});\n    }\n\n    document.documentElement.dataset.theme = highlightName;\n    // Aplica imediatamente uma paleta provisória derivada do tema anterior.\n    syncNotebookToHighlightTheme();\n  }\n\n  function syncNotebookToHighlightTheme(){\n    if(!document.body) return;\n    const t = readHighlightColors();\n    const rootStyle = document.documentElement.style;\n\n    rootStyle.setProperty(\"--theme-bg\", t.bg);\n    rootStyle.setProperty(\"--theme-text\", t.text);\n    rootStyle.setProperty(\"--theme-muted\", t.muted);\n    rootStyle.setProperty(\"--theme-line\", t.line);\n    rootStyle.setProperty(\"--theme-hover\", t.hover);\n    rootStyle.setProperty(\"--theme-code\", t.code);\n    rootStyle.setProperty(\"--theme-accent\", t.accent);\n    rootStyle.setProperty(\"--theme-secondary\", t.secondary);\n    rootStyle.setProperty(\"--theme-error\", t.error);\n\n    // Compatibilidade com o CSS original do notebook.\n    rootStyle.setProperty(\"--text\", t.text);\n    rootStyle.setProperty(\"--muted\", t.muted);\n    rootStyle.setProperty(\"--line\", t.line);\n    rootStyle.setProperty(\"--hover\", t.hover);\n    rootStyle.setProperty(\"--code\", t.code);\n    rootStyle.setProperty(\"--accent\", t.accent);\n    rootStyle.setProperty(\"--error\", t.error);\n  }\n\n  const urlTheme = new URLSearchParams(window.location.search).get(\"temptheme\");\n  if(document.readyState === \"loading\"){\n    document.addEventListener(\"DOMContentLoaded\", () => applyTheme(urlTheme || \"auto\"), {once:true});\n  }else{\n    applyTheme(urlTheme || \"auto\");\n  }\n\n  function saveDocument() {\n    try {\n      localStorage.setItem(STORAGE_KEY, JSON.stringify({\n        nextId,\n        cells: cells.map(cell => ({\n          id: cell.id,\n          code: cell.code,\n          type: cell.type,\n          hidden: !!cell.hidden\n        }))\n      }));\n    } catch (error) {\n      console.warn(\"Não foi possível salvar o documento no localStorage.\", error);\n    }\n  }\n\n  function loadDocument() {\n    try {\n      const raw = localStorage.getItem(STORAGE_KEY);\n      if (!raw) return false;\n\n      const saved = JSON.parse(raw);\n      if (!saved || !Array.isArray(saved.cells) || !saved.cells.length) return false;\n\n      cells.length = 0;\n      saved.cells.forEach(savedCell => {\n        cells.push({\n          id: savedCell.id || \"cell-\" + nextId++,\n          code: typeof savedCell.code === \"string\" ? savedCell.code : \"\",\n          type: savedCell.type || \"javascript\",\n          hidden: !!savedCell.hidden,\n          output: []\n        });\n      });\n\n      nextId = Math.max(\n        Number(saved.nextId) || 1,\n        ...cells.map(cell => {\n          const match = String(cell.id).match(/(\\d+)$/);\n          return match ? Number(match[1]) + 1 : 1;\n        })\n      );\n\n      ensureTrailingEmptyCell();\n      return true;\n    } catch (error) {\n      console.warn(\"Não foi possível restaurar o documento do localStorage.\", error);\n      return false;\n    }\n  }\n\n  function createCell(code = \"\", type = \"javascript\") {\n    return {\n      id: \"cell-\" + nextId++,\n      code,\n      type,\n      output: []\n    };\n  }\n\n  cells.push(createCell(\n`const numeros = [1, 2, 3, 4, 5];\n\ndisplay(numeros);`,\n    \"javascript\"\n  ));\n\n  cells.push(createCell(\n`const quadrados = numeros.map(n => n * n);\n\ndisplay(quadrados);`,\n    \"javascript\"\n  ));\n\n  cells.push(createCell(\"\", \"javascript\"));\n\n  const restoredFromStorage = loadDocument();\n\n  function isLastCell(cell) {\n    return cells[cells.length - 1] === cell;\n  }\n\n  function ensureTrailingEmptyCell() {\n    if (!cells.length || cells[cells.length - 1].code.trim() !== \"\") {\n      const previous = cells[cells.length - 1];\n      cells.push(createCell(\"\", previous ? previous.type : \"javascript\"));\n    }\n\n    while (\n      cells.length > 1 &&\n      cells[cells.length - 1].code.trim() === \"\" &&\n      cells[cells.length - 2].code.trim() === \"\"\n    ) {\n      cells.splice(cells.length - 2, 1);\n    }\n  }\n\n  function resizeTextarea(ta) {\n    ta.style.height = \"auto\";\n    ta.style.height = Math.max(38, ta.scrollHeight) + \"px\";\n  }\n\n  function escapeHtml(value) {\n    return String(value).replace(/[&\u003c>\"']/g, char => ({\n      \"&\":\"&amp;\",\n      \"\u003c\":\"&lt;\",\n      \">\":\"&gt;\",\n      '\"':\"&quot;\",\n      \"'\":\"&#39;\"\n    }[char]));\n  }\n\n  function renderValue(value) {\n    if (value instanceof Error) {\n      return `\u003cdiv class=\"error\">${escapeHtml(value.stack || value.message)}\u003c/div>`;\n    }\n\n    if (value instanceof Node) {\n      const wrapper = document.createElement(\"div\");\n      wrapper.appendChild(value.cloneNode(true));\n      return wrapper.innerHTML;\n    }\n\n    if (value === null) return \"\u003cpre>null\u003c/pre>\";\n    if (value === undefined) return \"\u003cpre>undefined\u003c/pre>\";\n\n    if (typeof value === \"string\") {\n      return `\u003cdiv class=\"text\">${escapeHtml(value)}\u003c/div>`;\n    }\n\n    if (typeof value === \"object\") {\n      try {\n        return `\u003cpre>${escapeHtml(JSON.stringify(value, null, 2, (_, v) =>\n          typeof v === \"bigint\" ? v.toString() + \"n\" : v\n        ))}\u003c/pre>`;\n      } catch {\n        return `\u003cpre>${escapeHtml(String(value))}\u003c/pre>`;\n      }\n    }\n\n    return `\u003cpre>${escapeHtml(String(value))}\u003c/pre>`;\n  }\n\n  function languageFor(type) {\n    return {\n      javascript: \"javascript\",\n      typescript: \"typescript\",\n      p5: \"javascript\",\n      html: \"xml\",\n      markdown: \"markdown\"\n    }[type] || \"javascript\";\n  }\n\n  function highlightCode(code, type) {\n    const language = languageFor(type);\n    const value = code || \" \";\n\n    try {\n      return hljs.highlight(value, { language }).value;\n    } catch {\n      return escapeHtml(value);\n    }\n  }\n\n  function closeContextMenu() {\n    contextMenu.classList.remove(\"open\");\n    contextCellId = null;\n  }\n\n  function openContextMenu(event, cell) {\n    event.preventDefault();\n    event.stopPropagation();\n\n    contextCellId = cell.id;\n\n    contextMenu.querySelectorAll(\".menu-item\").forEach(item => {\n      item.classList.toggle(\"active\", item.dataset.type === cell.type);\n    });\n\n    contextMenu.classList.add(\"open\");\n\n    const margin = 8;\n    const rect = contextMenu.getBoundingClientRect();\n\n    let x = event.clientX;\n    let y = event.clientY;\n\n    if (x + rect.width > window.innerWidth - margin) {\n      x = window.innerWidth - rect.width - margin;\n    }\n\n    if (y + rect.height > window.innerHeight - margin) {\n      y = window.innerHeight - rect.height - margin;\n    }\n\n    contextMenu.style.left = Math.max(margin, x) + \"px\";\n    contextMenu.style.top = Math.max(margin, y) + \"px\";\n  }\n\n  contextMenu.addEventListener(\"click\", event => {\n    const item = event.target.closest(\".menu-item\");\n    if (!item || !contextCellId) return;\n\n    const cell = cells.find(c => c.id === contextCellId);\n    if (!cell) return;\n\n    const oldType = cell.type;\n    const newType = item.dataset.type;\n\n    cell.type = newType;\n    closeContextMenu();\n    render();\n\n    // Mantém a posição do cursor quando possível.\n    if (cell.code.trim()) focusCell(cell.id);\n  });\n\n  document.addEventListener(\"mousedown\", event => {\n    if (!contextMenu.contains(event.target)) closeContextMenu();\n  });\n\n  window.addEventListener(\"scroll\", closeContextMenu, true);\n  window.addEventListener(\"resize\", closeContextMenu);\n\n  function focusCell(id) {\n    requestAnimationFrame(() => {\n      const ta = document.querySelector(`[data-id=\"${id}\"] textarea`);\n      if (!ta) return;\n\n      ta.focus();\n      ta.selectionStart = ta.selectionEnd = ta.value.length;\n      resizeTextarea(ta);\n    });\n  }\n\n  /*\n   * -------------------------\n   * JavaScript / TypeScript\n   * -------------------------\n   */\n\n  function extractDeclaredNames(code) {\n    const names = new Set();\n\n    const declarationRegex = /\\b(?:let|const|var)\\s+([^;]+)/g;\n    let match;\n\n    while ((match = declarationRegex.exec(code))) {\n      let declaration = match[1];\n\n      declaration = declaration.split(/\\b(?:for|if|while|switch|catch)\\b/)[0];\n\n      declaration = declaration.replace(\n        /([\"'`])(?:\\\\.|(?!\\1)[\\s\\S])*\\1/g,\n        \"\"\n      );\n\n      const parts = [];\n      let current = \"\";\n      let depth = 0;\n\n      for (const char of declaration) {\n        if (\"([{\".includes(char)) depth++;\n        if (\")]}\".includes(char)) depth--;\n\n        if (char === \",\" && depth === 0) {\n          parts.push(current);\n          current = \"\";\n        } else {\n          current += char;\n        }\n      }\n\n      parts.push(current);\n\n      for (let part of parts) {\n        part = part.split(\"=\")[0].trim();\n\n        if (/^[A-Za-z_$][\\w$]*$/.test(part)) {\n          names.add(part);\n        }\n      }\n    }\n\n    return [...names];\n  }\n\n  function transformDeclarations(code) {\n    /*\n     * A transformação mantém o modelo de notebook:\n     *\n     *   const x = 10\n     *\n     * vira:\n     *\n     *   __state.x = 10\n     *\n     * Isso torna o valor persistente entre células.\n     */\n    return code.replace(\n      /\\b(let|const|var)\\s+([A-Za-z_$][\\w$]*)/g,\n      \"__state.$2\"\n    );\n  }\n\n  /*\n   * -------------------------\n   * Markdown\n   * -------------------------\n   */\n\n  function executeMarkdown(cell) {\n    cell.output = [{\n      __html: marked.parse(cell.code)\n    }];\n  }\n\n  /*\n   * -------------------------\n   * HTML\n   * -------------------------\n   */\n\n  function executeHtml(cell) {\n    let html = cell.code;\n\n    // Scripts externos definidos em células HTML devem ser adicionados\n    // como nós reais ao \u003chead>; scripts inseridos via innerHTML não executam.\n    const externalScriptPattern = /\u003cscript\\b[^>]*\\bsrc\\s*=/i;\n    if (externalScriptPattern.test(html)) {\n      const parsed = new DOMParser().parseFromString(html, \"text/html\");\n\n      parsed.querySelectorAll(\"script[src]\").forEach(sourceScript => {\n        const sourceUrl = new URL(sourceScript.getAttribute(\"src\"), document.baseURI).href;\n        const sourceType = (sourceScript.getAttribute(\"type\") || \"\").trim().toLowerCase();\n\n        // Evita carregar novamente o mesmo script externo. Compara a URL\n        // absoluta e o tipo do script, incluindo scripts já presentes no head.\n        const alreadyLoaded = Array.from(document.head.querySelectorAll(\"script[src]\")).some(existingScript => {\n          const existingUrl = new URL(existingScript.getAttribute(\"src\"), document.baseURI).href;\n          const existingType = (existingScript.getAttribute(\"type\") || \"\").trim().toLowerCase();\n          return existingUrl === sourceUrl && existingType === sourceType;\n        });\n\n        if (!alreadyLoaded) {\n          const headScript = document.createElement(\"script\");\n\n          // Preserva os atributos originais: src, type, integrity, crossorigin,\n          // async, defer, nomodule e quaisquer outros atributos personalizados.\n          for (const attribute of sourceScript.attributes) {\n            headScript.setAttribute(attribute.name, attribute.value);\n          }\n\n          document.head.appendChild(headScript);\n        }\n\n        // A tag não permanece como conteúdo visual da célula.\n        sourceScript.remove();\n      });\n\n      html = parsed.body.innerHTML;\n    }\n\n    cell.output = [{\n      __html: html\n    }];\n  }\n\n  /*\n   * -------------------------\n   * CSS\n   * -------------------------\n   */\n\n  function executeCss(cell) {\n    // CSS is global document state. It intentionally has no local output.\n    cell.output = [];\n    refreshGlobalCss();\n  }\n\n  function refreshGlobalCss() {\n    const host = document.getElementById(\"notebook-global-css\");\n    if (!host) return;\n\n    host.textContent = cells\n      .filter(cell => cell.type === \"css\" && cell.code.trim())\n      .map(cell => `/* CSS cell ${cell.id} */\\n${cell.code}`)\n      .join(\"\\n\\n\");\n  }\n\n  /*\n   * -------------------------\n   * P5.js\n   * -------------------------\n   *\n   * Cada célula P5 possui um div exclusivo no output:\n   *\n   *   \u003cdiv id=\"p5-cell-123\">\u003c/div>\n   *\n   * O p5 é executado em modo de instância. Além disso, createCanvas()\n   * é interceptado para que o canvas seja automaticamente anexado\n   * ao div da própria célula.\n   *\n   * Assim o usuário pode escrever simplesmente:\n   *\n   *   function setup() {\n   *     createCanvas(400, 300);\n   *   }\n   *\n   * sem precisar escrever:\n   *\n   *   var myCanvas = ...\n   *   myCanvas.parent(...)\n   *\n   * O notebook faz isso automaticamente.\n   */\n\n  function prepareP5Output(cell) {\n    const id = \"p5-output-\" + cell.id;\n    cell.output = [{\n      __p5: true,\n      id\n    }];\n  }\n\n  function executeP5(cell) {\n    prepareP5Output(cell);\n\n    /*\n     * P5 roda de maneira independente das células JS.\n     * Ao reexecutar o notebook, o canvas anterior é removido.\n     */\n    requestAnimationFrame(() => {\n      const host = document.getElementById(\n        \"p5-output-\" + cell.id\n      );\n\n      if (!host) return;\n\n      try {\n        new p5(p => {\n          /*\n           * createCanvas é encapsulado para que seu resultado seja\n           * automaticamente associado ao bloco da célula.\n           */\n          const originalCreateCanvas = p.createCanvas.bind(p);\n\n          p.createCanvas = (...args) => {\n            const canvas = originalCreateCanvas(...args);\n\n            try {\n              canvas.parent(host);\n            } catch {}\n\n            return canvas;\n          };\n\n          /*\n           * O código do usuário é convertido para funções de instância\n           * quando necessário. Para a API usual do p5:\n           *\n           *   function setup() {...}\n           *   function draw() {...}\n           *\n           * transformamos essas duas funções em p.setup/p.draw.\n           */\n          let code = cell.code;\n\n          /*\n           * No notebook, o sketch ocupa o bloco de output da célula.\n           * Portanto, windowWidth/windowHeight não devem representar\n           * a janela inteira do navegador:\n           *\n           *   windowWidth  -> largura interna do bloco P5\n           *   windowHeight -> altura padrão de 550px\n           *\n           * A substituição é feita apenas em células P5 e somente para\n           * referências ao identificador, preservando nomes maiores.\n           */\n          const notebookWidth = Math.max(\n            1,\n            host.clientWidth || host.getBoundingClientRect().width || 1\n          );\n\n          code = code.replace(\n            /\\bwindowWidth\\b/g,\n            String(Math.round(notebookWidth))\n          );\n\n          code = code.replace(\n            /\\bwindowHeight\\b/g,\n            \"550\"\n          );\n\n          code = code.replace(\n            /\\bfunction\\s+setup\\s*\\(/g,\n            \"p.setup = function(\"\n          );\n\n          code = code.replace(\n            /\\bfunction\\s+draw\\s*\\(/g,\n            \"p.draw = function(\"\n          );\n\n          /*\n           * Também suporta:\n           *\n           *   setup = () => {}\n           *   draw = () => {}\n           */\n          code = code.replace(\n            /\\bsetup\\s*=\\s*(?=(?:async\\s*)?\\()/g,\n            \"p.setup = \"\n          );\n\n          code = code.replace(\n            /\\bdraw\\s*=\\s*(?=(?:async\\s*)?\\()/g,\n            \"p.draw = \"\n          );\n\n          const AsyncFunction =\n            Object.getPrototypeOf(async function(){}).constructor;\n\n          /*\n           * `with (p)` permite que createCanvas, ellipse, rect,\n           * background etc. continuem sendo escritos da forma habitual.\n           */\n          const runner = new AsyncFunction(\n            \"p\",\n            `\n              with (p) {\n                ${code}\n              }\n            `\n          );\n\n          runner(p);\n        });\n      } catch (error) {\n        cell.output = [{\n          __error: error\n        }];\n        render();\n      }\n    });\n  }\n\n  /*\n   * -------------------------\n   * Renderização dos outputs\n   * -------------------------\n   */\n\n  function renderOutput(cell) {\n    if (!cell.output.length) return \"\";\n\n    return cell.output.map(value => {\n      if (value && value.__html !== undefined) {\n        return `\u003cdiv class=\"output-item\">${value.__html}\u003c/div>`;\n      }\n\n      if (value && value.__p5) {\n        return `\n          \u003cdiv class=\"output-item\">\n            \u003cdiv id=\"${escapeHtml(value.id)}\">\u003c/div>\n          \u003c/div>\n        `;\n      }\n\n      if (value && value.__error) {\n        const error = value.__error;\n        return `\n          \u003cdiv class=\"output-item\">\n            \u003cdiv class=\"error\">${escapeHtml(error.stack || error.message || error)}\u003c/div>\n          \u003c/div>\n        `;\n      }\n\n      return `\u003cdiv class=\"output-item\">${renderValue(value)}\u003c/div>`;\n    }).join(\"\");\n  }\n\n  /*\n   * O renderOutput acima é redefinido antes de cada renderização\n   * porque os outputs especiais (HTML/P5) precisam ser interpretados\n   * como elementos reais.\n   */\n\n  /*\n   * -------------------------\n   * Execução reativa\n   * -------------------------\n   */\n\n  async function executeFromCell(targetId) {\n    const targetIndex = cells.findIndex(c => c.id === targetId);\n    if (targetIndex \u003c 0) return;\n\n    // Guarda a célula que iniciou a execução.\n    const target = cells[targetIndex];\n\n    // Primeiro destrói outputs/canvases anteriores.\n    cells.forEach(cell => {\n      cell.output = [];\n    });\n\n    const executableCells = cells.slice(0, cells.length - 1);\n\n    /*\n     * Estado compartilhado das células JavaScript.\n     */\n    const declaredNames = new Set();\n\n    executableCells\n      .filter(cell => cell.type === \"javascript\" || cell.type === \"typescript\")\n      .forEach(cell => {\n        extractDeclaredNames(cell.code)\n          .forEach(name => declaredNames.add(name));\n      });\n\n    const state = Object.create(null);\n\n    declaredNames.forEach(name => {\n      state[name] = undefined;\n    });\n\n    const scope = new Proxy(state, {\n      has(target, property) {\n        if (property === Symbol.unscopables) return false;\n        return property in target || property in globalThis;\n      },\n\n      get(target, property) {\n        if (property === Symbol.unscopables) return undefined;\n        if (property in target) return target[property];\n        return globalThis[property];\n      },\n\n      set(target, property, value) {\n        target[property] = value;\n        return true;\n      },\n\n      getOwnPropertyDescriptor(target, property) {\n        if (property in target) {\n          return {\n            configurable:true,\n            enumerable:true,\n            writable:true,\n            value:target[property]\n          };\n        }\n        return undefined;\n      }\n    });\n\n    /*\n     * Função que adiciona valores ao output da célula atualmente ativa.\n     */\n    function display(value) {\n      const cell = cells.find(c => c.id === activeCellId);\n      if (cell) cell.output.push(value);\n    }\n\n    // Renderiza uma string como HTML dentro do .output-item desta célula.\n    function displayhtml(html) {\n      const cell = cells.find(c => c.id === activeCellId);\n      if (cell) cell.output.push({ __html: String(html ?? \"\") });\n    }\n\n    /*\n     * Recalcula todas as células em sequência.\n     */\n    for (const cell of executableCells) {\n      activeCellId = cell.id;\n\n      if (!cell.code.trim()) continue;\n\n      try {\n        if (cell.type === \"markdown\") {\n          executeMarkdown(cell);\n          continue;\n        }\n\n        if (cell.type === \"html\") {\n          executeHtml(cell);\n          continue;\n        }\n\n        if (cell.type === \"css\") {\n          executeCss(cell);\n          continue;\n        }\n\n        if (cell.type === \"p5\") {\n          executeP5(cell);\n          continue;\n        }\n\n        let source = cell.code;\n\n        if (cell.type === \"typescript\") {\n          source = ts.transpileModule(source, {\n            compilerOptions: {\n              target: ts.ScriptTarget.ES2020,\n              module: ts.ModuleKind.None,\n              strict: false\n            }\n          }).outputText;\n        }\n\n        source = transformDeclarations(source);\n\n        /*\n         * Cada célula JS/TS entra no mesmo estado compartilhado.\n         */\n        const AsyncFunction =\n          Object.getPrototypeOf(async function(){}).constructor;\n\n        // Cada execução recebe funções vinculadas à própria célula.\n        // Assim, callbacks assíncronos não redirecionam o output para\n        // a célula que estiver ativa quando forem chamados.\n        const displayForCell = value => {\n          cell.output.push(value);\n        };\n\n        const displayhtmlForCell = html => {\n          cell.output.push({ __html: String(html ?? \"\") });\n        };\n\n        const runner = new AsyncFunction(\n          \"__state\",\n          \"display\",\n          \"displayhtml\",\n          \"__scope\",\n          `\n            with (__scope) {\n              ${source}\n            }\n          `\n        );\n\n        await runner(state, displayForCell, displayhtmlForCell, scope);\n\n      } catch (error) {\n        cell.output.push({\n          __error: error\n        });\n      }\n    }\n\n    render();\n    focusCell(target.id);\n  }\n\n  /*\n   * O render precisa ser capaz de criar os hosts de P5 antes de o\n   * requestAnimationFrame executá-lo.\n   */\n  let dragAutoScrollFrame = null;\n  let dragPointerY = null;\n\n  function updateDragAutoScroll(clientY) {\n    dragPointerY = clientY;\n    if (dragAutoScrollFrame !== null) return;\n    const edge = 80;\n    const maxSpeed = 22;\n    const tick = () => {\n      if (dragPointerY === null) { dragAutoScrollFrame = null; return; }\n      const y = dragPointerY;\n      const h = window.innerHeight;\n      let delta = 0;\n      if (y \u003c edge) delta = -Math.max(2, Math.round((edge-y)/edge*maxSpeed));\n      else if (y > h-edge) delta = Math.max(2, Math.round((y-(h-edge))/edge*maxSpeed));\n      if (delta) { window.scrollBy(0, delta); dragAutoScrollFrame = requestAnimationFrame(tick); }\n      else dragAutoScrollFrame = null;\n    };\n    dragAutoScrollFrame = requestAnimationFrame(tick);\n  }\n\n  function stopDragAutoScroll() {\n    dragPointerY = null;\n    if (dragAutoScrollFrame !== null) { cancelAnimationFrame(dragAutoScrollFrame); dragAutoScrollFrame = null; }\n  }\n\n  document.addEventListener(\"dragover\", event => {\n    if (draggedId !== null) updateDragAutoScroll(event.clientY);\n  });\n  document.addEventListener(\"dragend\", stopDragAutoScroll);\n  window.addEventListener(\"blur\", stopDragAutoScroll);\n\n  function render() {\n    refreshGlobalCss();\n    root.innerHTML = \"\";\n\n    cells.forEach((cell, index) => {\n      const last = isLastCell(cell);\n\n      const article = document.createElement(\"article\");\n      article.className =\n        \"cell\" +\n        (last && cell.code.trim() === \"\" ? \" empty-cell\" : \"\") +\n        (!last ? \" code-cell\" : \"\");\n\n      article.dataset.id = cell.id;\n\n      const gutter = document.createElement(\"div\");\n      gutter.className = \"gutter\";\n      gutter.title = \"Arraste para mover • botão direito para mudar o tipo\";\n\n      gutter.addEventListener(\"contextmenu\", event => {\n        openContextMenu(event, cell);\n      });\n\n      const content = document.createElement(\"div\");\n      content.className = \"cell-content\";\n\n      const output = document.createElement(\"div\");\n      output.className = \"output\";\n      output.innerHTML = renderOutput(cell);\n\n      const codeRow = document.createElement(\"div\");\n      codeRow.className = \"code-row\";\n\n      if (cell.hidden) {\n        codeRow.classList.add(\"code-hidden\");\n      }\n\n      const codeControls = document.createElement(\"div\");\n      codeControls.className = \"code-controls\";\n\n      const typeLabel = document.createElement(\"div\");\n      typeLabel.className = \"cell-type\";\n      typeLabel.textContent =\n        cell.type === \"p5\" ? \"P5\" :\n        cell.type === \"typescript\" ? \"TS\" :\n        cell.type === \"javascript\" ? \"JS\" :\n        cell.type === \"markdown\" ? \"MD\" :\n        cell.type === \"css\" ? \"CSS\" : \"HTML\";\n      typeLabel.title = \"Clique com o botão direito para mudar o tipo\";\n      typeLabel.addEventListener(\"contextmenu\", event => {\n        openContextMenu(event, cell);\n      });\n\n      const toggleCode = document.createElement(\"button\");\n      toggleCode.type = \"button\";\n      toggleCode.className = \"code-toggle\";\n      toggleCode.title = cell.hidden ? \"Mostrar código\" : \"Esconder código\";\n      toggleCode.setAttribute(\"aria-label\", toggleCode.title);\n      toggleCode.textContent = cell.hidden ? \"›\" : \"‹\";\n      toggleCode.onclick = () => {\n        cell.hidden = !cell.hidden;\n        saveDocument();\n\n        // Não usamos render() aqui: no caso do P5, reconstruir o DOM\n        // destruiria o canvas que já está montado no bloco de output.\n        codeRow.classList.toggle(\"code-hidden\", cell.hidden);\n        toggleCode.title = cell.hidden ? \"Mostrar código\" : \"Esconder código\";\n        toggleCode.setAttribute(\"aria-label\", toggleCode.title);\n        toggleCode.textContent = cell.hidden ? \"›\" : \"‹\";\n\n        /*\n         * Quando o editor volta de display:none para display:block,\n         * o scrollHeight do textarea pode ainda refletir o estado oculto.\n         * Recalculamos depois que o navegador aplicar o novo layout.\n         *\n         * Não usamos render(): o canvas P5 e os demais outputs precisam\n         * permanecer exatamente onde estão.\n         */\n        if (!cell.hidden) {\n          requestAnimationFrame(() => {\n            updateHighlight();\n\n            // Um segundo frame garante que o layout já esteja estabilizado\n            // antes da leitura final de scrollHeight.\n            requestAnimationFrame(() => {\n              updateHighlight();\n            });\n          });\n        }\n      };\n\n      codeControls.append(typeLabel, toggleCode);\n\n      const codeEditor = document.createElement(\"div\");\n      codeEditor.className = \"code-editor\";\n\n      const highlighted = document.createElement(\"pre\");\n      const codeElement = document.createElement(\"code\");\n\n      codeElement.className =\n        \"language-\" + languageFor(cell.type);\n\n      highlighted.appendChild(codeElement);\n\n      const textarea = document.createElement(\"textarea\");\n      textarea.spellcheck = false;\n      textarea.autocomplete = \"off\";\n      textarea.setAttribute(\"aria-label\", \"Código\");\n      textarea.value = cell.code;\n\n      function updateHighlight() {\n        codeElement.innerHTML =\n          highlightCode(textarea.value, cell.type);\n\n        highlighted.scrollTop = textarea.scrollTop;\n        highlighted.scrollLeft = textarea.scrollLeft;\n\n        resizeTextarea(textarea);\n        highlighted.style.height = textarea.style.height;\n      }\n\n      textarea.addEventListener(\"input\", () => {\n        cell.code = textarea.value;\n        saveDocument();\n        updateHighlight();\n\n        if (isLastCell(cell) && cell.code.trim() !== \"\") {\n          const selectionStart = textarea.selectionStart;\n          const selectionEnd = textarea.selectionEnd;\n\n          cells.push(createCell(\"\", cell.type));\n          render();\n\n          requestAnimationFrame(() => {\n            const currentTextarea =\n              document.querySelector(\n                `[data-id=\"${cell.id}\"] textarea`\n              );\n\n            if (currentTextarea) {\n              currentTextarea.focus();\n              currentTextarea.selectionStart = selectionStart;\n              currentTextarea.selectionEnd = selectionEnd;\n            }\n          });\n        }\n      });\n\n      textarea.addEventListener(\"scroll\", () => {\n        highlighted.scrollTop = textarea.scrollTop;\n        highlighted.scrollLeft = textarea.scrollLeft;\n      });\n\n      textarea.addEventListener(\"keydown\", event => {\n        if (event.key === \"Tab\") {\n          event.preventDefault();\n\n          const start = textarea.selectionStart;\n          const end = textarea.selectionEnd;\n\n          textarea.value =\n            textarea.value.slice(0,start) +\n            \"  \" +\n            textarea.value.slice(end);\n\n          textarea.selectionStart =\n            textarea.selectionEnd = start + 2;\n\n          cell.code = textarea.value;\n          saveDocument();\n          updateHighlight();\n        }\n\n        if ((event.ctrlKey || event.metaKey) &&\n            event.key === \"Enter\") {\n          event.preventDefault();\n          executeFromCell(cell.id);\n        }\n      });\n\n      codeEditor.append(highlighted, textarea);\n\n      // O primeiro espaço do codeRow coincide com o gutter.\n      // Assim o label e o botão ficam horizontalmente alinhados\n      // com o controle de mover a célula.\n      codeRow.append(document.createElement(\"div\"), codeControls, codeEditor);\n\n      const tools = document.createElement(\"div\");\n      tools.className = \"cell-tools\";\n\n      const run = document.createElement(\"button\");\n      run.className = \"tool\";\n      run.title = \"Executar\";\n      run.textContent = \"▶\";\n\n      const remove = document.createElement(\"button\");\n      remove.className = \"tool\";\n      remove.title = \"Excluir célula\";\n      remove.textContent = \"×\";\n\n      run.onclick = () => executeFromCell(cell.id);\n\n      remove.onclick = () => {\n        if (isLastCell(cell)) return;\n\n        const i = cells.indexOf(cell);\n        cells.splice(i,1);\n\n        ensureTrailingEmptyCell();\n        saveDocument();\n        render();\n      };\n\n      tools.append(run, remove);\n\n      content.append(output, codeRow, tools);\n      article.append(gutter, content);\n      root.appendChild(article);\n\n      gutter.addEventListener(\"mousedown\", () => {\n        article.draggable = true;\n      });\n\n      article.addEventListener(\"dragstart\", event => {\n        if (last) {\n          event.preventDefault();\n          article.draggable = false;\n          return;\n        }\n\n        draggedId = cell.id;\n        updateDragAutoScroll(event.clientY);\n        article.classList.add(\"dragging\");\n\n        event.dataTransfer.effectAllowed = \"move\";\n        event.dataTransfer.setData(\"text/plain\", cell.id);\n      });\n\n      article.addEventListener(\"dragend\", () => {\n        stopDragAutoScroll();\n        article.draggable = false;\n        article.classList.remove(\"dragging\");\n\n        document.querySelectorAll(\".drag-over\")\n          .forEach(el => el.classList.remove(\"drag-over\"));\n\n        draggedId = null;\n      });\n\n      article.addEventListener(\"dragover\", event => {\n        if (!draggedId ||\n            draggedId === cell.id ||\n            last) return;\n\n        event.preventDefault();\n        event.dataTransfer.dropEffect = \"move\";\n        article.classList.add(\"drag-over\");\n      });\n\n      article.addEventListener(\"dragleave\", () => {\n        article.classList.remove(\"drag-over\");\n      });\n\n      article.addEventListener(\"drop\", event => {\n        event.preventDefault();\n        article.classList.remove(\"drag-over\");\n\n        if (!draggedId ||\n            draggedId === cell.id ||\n            last) return;\n\n        const from = cells.findIndex(c => c.id === draggedId);\n        const to = cells.findIndex(c => c.id === cell.id);\n\n        if (from \u003c 0 || to \u003c 0) return;\n\n        const [moved] = cells.splice(from,1);\n        const adjustedTo = from \u003c to ? to - 1 : to;\n\n        cells.splice(adjustedTo,0,moved);\n\n        saveDocument();\n        render();\n        focusCell(moved.id);\n      });\n\n      updateHighlight();\n    });\n  }\n\n  /*\n   * ---------------------------------------------------------------\n   * Exportação / importação\n   * ---------------------------------------------------------------\n   */\n\n  function escapeScriptText(value) {\n    // Evita que uma tag de fechamento existente dentro do código encerre\n    // prematuramente a tag \u003cscript> exportada.\n    return String(value).replace(/\u003c\\x2Fscript/gi, '\u003c\\\\/script');\n  }\n\n  function escapeTemplateText(value) {\n    return String(value).replace(/\u003c\\/template/gi, '\u003c\\\\/template');\n  }\n\n  function escapeCommentText(value) {\n    return String(value).replace(/-->/g, '--\\\\>');\n  }\n\n  function getExportCells() {\n    return cells\n      .filter(cell => !isLastCell(cell) || cell.code.trim() !== \"\")\n      .map(cell => ({\n        id: cell.id,\n        code: cell.code,\n        type: cell.type,\n        hidden: !!cell.hidden\n      }));\n  }\n\n  function buildStandaloneCellsDocument(exportedCells) {\n    const blocks = exportedCells.map((cell, index) => {\n      const meta = `\u003c!-- VANILLA-NOTEBOOK-CELL\\nid: ${escapeCommentText(cell.id)}\\ntype: ${escapeCommentText(cell.type)}\\nhidden: ${cell.hidden ? \"true\" : \"false\"}\\nindex: ${index}\\n-->`;\n\n      if (cell.type === \"javascript\") {\n        return `${meta}\\n\u003cscript data-notebook-cell data-cell-id=\"${escapeAttr(cell.id)}\" data-cell-type=\"javascript\" data-cell-hidden=\"${cell.hidden ? \"true\" : \"false\"}\">${escapeScriptText(cell.code)}\\n\u003c\\/script>\\n\u003c!-- VANILLA-NOTEBOOK-CELL-END -->`;\n      }\n\n      if (cell.type === \"p5\") {\n        return `${meta}\\n\u003cscript data-notebook-cell data-cell-id=\"${escapeAttr(cell.id)}\" data-cell-type=\"p5\" data-cell-hidden=\"${cell.hidden ? \"true\" : \"false\"}\">${escapeScriptText(cell.code)}\\n\u003c\\/script>\\n\u003c!-- VANILLA-NOTEBOOK-CELL-END -->`;\n      }\n\n      if (cell.type === \"typescript\") {\n        return `${meta}\\n\u003cscript type=\"typescript\" data-notebook-cell data-cell-id=\"${escapeAttr(cell.id)}\" data-cell-type=\"typescript\" data-cell-hidden=\"${cell.hidden ? \"true\" : \"false\"}\">${escapeScriptText(cell.code)}\\n\u003c\\/script>\\n\u003c!-- VANILLA-NOTEBOOK-CELL-END -->`;\n      }\n\n      if (cell.type === \"markdown\") {\n        return `${meta}\\n\u003cscript type=\"text/markdown\" data-notebook-cell data-cell-id=\"${escapeAttr(cell.id)}\" data-cell-type=\"markdown\" data-cell-hidden=\"${cell.hidden ? \"true\" : \"false\"}\">${escapeScriptText(cell.code)}\\n\u003c\\/script>\\n\u003c!-- VANILLA-NOTEBOOK-CELL-END -->`;\n      }\n\n      if (cell.type === \"css\") {\n        return `${meta}\\n\u003cstyle data-notebook-cell data-cell-id=\"${escapeAttr(cell.id)}\" data-cell-type=\"css\" data-cell-hidden=\"${cell.hidden ? \"true\" : \"false\"}\">${escapeStyleText(cell.code)}\u003c\\/style>\\n\u003c!-- VANILLA-NOTEBOOK-CELL-END -->`;\n      }\n\n      // HTML não é executado diretamente: fica em \u003ctemplate>,\n      // permitindo ao runtime convertê-lo em output.\n      return `${meta}\\n\u003ctemplate data-notebook-cell data-cell-id=\"${escapeAttr(cell.id)}\" data-cell-type=\"html\" data-cell-hidden=\"${cell.hidden ? \"true\" : \"false\"}\">${escapeTemplateText(cell.code)}\u003c/template>\\n\u003c!-- VANILLA-NOTEBOOK-CELL-END -->`;\n    }).join(\"\\n\\n\");\n\n    return `\u003c!doctype html>\n\u003chtml lang=\"pt-BR\">\n\u003chead>\n\u003cmeta charset=\"utf-8\">\n\u003cmeta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n\u003ctitle>Notebook exportado\u003c/title>\n\u003cstyle>\n  body{margin:0;padding:40px 24px 100px;font:15px/1.5 system-ui,sans-serif;color:#242424;background:#fff}\n  #notebook{width:min(900px,100%);margin:auto}\n  .cell{margin:0 0 22px}\n  .cell-header{display:flex;gap:8px;align-items:center;color:#888;font:11px ui-monospace,monospace;margin-bottom:5px}\n  .cell-code{margin:0;padding:12px;background:#f7f7f5;border-radius:6px;white-space:pre-wrap;overflow:auto;font:13px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace}\n  .cell-code.hidden{display:none}\n  .output{margin-top:7px;padding:8px 12px;border-left:2px solid #ececec;overflow:auto}\n  .output pre{white-space:pre-wrap;font:13px/1.5 ui-monospace,monospace}\n  .error{color:#b42318;white-space:pre-wrap;font:13px/1.5 ui-monospace,monospace}\n  .p5-host{min-height:1px}\n\u003c/style>\n\u003cscript src=\"https://cdn.jsdelivr.net/npm/marked/marked.min.js\">\u003c\\/script>\n\u003cscript src=\"https://cdn.jsdelivr.net/npm/typescript@5.9.2/lib/typescript.min.js\">\u003c\\/script>\n\u003cscript src=\"https://cdn.jsdelivr.net/npm/p5@1.11.10/lib/p5.min.js\">\u003c\\/script>\n\u003cstyle>\n:root{\n  --bg:#fff;--fg:#242424;--code:#f7f7f5;\n  --muted:#888;--line:#ececec;--hover:#f3f3f3;--accent:#4b72d8;--error:#b42318\n}\nbody{background:var(--bg);color:var(--fg)}\n.cell-code{background:var(--code)}\n.cell-header{color:var(--muted)}\n.output{border-left-color:var(--line)}\n.error{color:var(--error)}\n\u003c/style>\n\u003clink id=\"highlight-theme-export\" rel=\"stylesheet\" href=\"https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.12.0/styles/github.min.css\">\n\u003cscript>\n(function(){\nconst CDN=\"https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.12.0/styles/\";\nconst aliases={\n  \"light\":\"github\",\"github\":\"github\",\"github dark\":\"github-dark\",\"github-dark\":\"github-dark\",\n  \"dracula\":\"dracula\",\"nord\":\"nord\",\"monokai\":\"monokai\",\"one dark\":\"atom-one-dark\",\"one-dark\":\"atom-one-dark\",\n  \"solarized dark\":\"solarized-dark\",\"solarized-dark\":\"solarized-dark\",\n  \"solarized light\":\"solarized-light\",\"solarized-light\":\"solarized-light\",\n  \"gruvbox dark\":\"base16/gruvbox-dark-medium\",\"gruvbox-dark\":\"base16/gruvbox-dark-medium\",\n  \"gruvbox light\":\"base16/gruvbox-light-medium\",\"gruvbox-light\":\"base16/gruvbox-light-medium\"\n};\nfunction norm(v){return String(v||\"\").trim().replace(/\\.css$/i,\"\").replace(/\\s+/g,\" \").toLowerCase()}\nfunction resolve(v){\n  if(!v||norm(v)===\"auto\")return matchMedia(\"(prefers-color-scheme:dark)\").matches?\"github-dark\":\"github\";\n  return aliases[norm(v)]||String(v).trim().replace(/^styles\\//i,\"\").replace(/\\.css$/i,\"\").replace(/^\\/+|\\/+$/g,\"\");\n}\nfunction rgb(v){\n  const m=String(v||\"\").match(/^rgba?\\(([\\d.]+),\\s*([\\d.]+),\\s*([\\d.]+)/);return m?{r:+m[1],g:+m[2],b:+m[3]}:null\n}\nfunction hex(v){const c=n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,\"0\");return\"#\"+c(v.r)+c(v.g)+c(v.b)}\nfunction mix(a,b,p){const x=rgb(a),y=rgb(b);return x&&y?hex({r:x.r+(y.r-x.r)*p,g:x.g+(y.g-x.g)*p,b:x.b+(y.b-x.b)*p}):a}\nfunction sync(){\n  const host=document.createElement(\"div\");\n  host.style.cssText=\"position:fixed;left:-10000px;top:-10000px;opacity:0\";\n  host.innerHTML='\u003cpre class=\"hljs\">\u003ccode class=\"hljs\">\u003cspan class=\"hljs-comment\">c\u003c/span>\u003cspan class=\"hljs-keyword\">k\u003c/span>\u003cspan class=\"hljs-string\">s\u003c/span>\u003cspan class=\"hljs-deletion\">d\u003c/span>\u003c/code>\u003c/pre>';\n  document.body.appendChild(host);\n  const q=s=>host.querySelector(s);\n  const c=e=>e?getComputedStyle(e).color:null;\n  const bg=getComputedStyle(q(\"code\")).backgroundColor;\n  const fg=c(q(\"code\"))||\"rgb(36,36,36)\";\n  const b=rgb(bg)||{r:255,g:255,b:255}, f=rgb(fg)||{r:36,g:36,b:36};\n  const bhex=hex(b), fhex=hex(f);\n  const muted=c(q(\".hljs-comment\"))||fg, accent=c(q(\".hljs-keyword\"))||fg, error=c(q(\".hljs-deletion\"))||fg;\n  document.documentElement.style.setProperty(\"--bg\",bhex);\n  document.documentElement.style.setProperty(\"--fg\",fhex);\n  document.documentElement.style.setProperty(\"--code\",bhex);\n  document.documentElement.style.setProperty(\"--muted\",rgb(muted)?hex(rgb(muted)):mix(fhex,bhex,.55));\n  document.documentElement.style.setProperty(\"--line\",mix(fhex,bhex,.16));\n  document.documentElement.style.setProperty(\"--hover\",mix(fhex,bhex,.07));\n  document.documentElement.style.setProperty(\"--accent\",rgb(accent)?hex(rgb(accent)):fhex);\n  document.documentElement.style.setProperty(\"--error\",rgb(error)?hex(rgb(error)):\"#b42318\");\n  document.body.removeChild(host);\n}\nconst link=document.getElementById(\"highlight-theme-export\");\nconst theme=new URLSearchParams(location.search).get(\"temptheme\")||\"auto\";\nlink.href=CDN+resolve(theme)+\".min.css\";\nlink.addEventListener(\"load\",sync,{once:true});\ndocument.addEventListener(\"DOMContentLoaded\",sync,{once:true});\n})();\n\u003c\\/script>\n\u003c/head>\n\u003cbody>\n\u003cscript>\n// display() existe antes das células exportadas para que scripts JavaScript\n// possam ser executados normalmente pelo navegador.\nwindow.display = value => console.log(value);\nwindow.displayhtml = html => console.log(String(html ?? \"\"));\n\u003c\\/script>\n\u003cdiv id=\"notebook\">\n${blocks}\n\u003c/div>\n\u003cscript>\n(() => {\n  \"use strict\";\n\n  const root = document.querySelector(\"#notebook\");\n  const state = Object.create(null);\n  const scope = new Proxy(state, {\n    has(target, property){\n      if(property === Symbol.unscopables) return false;\n      return property in target || property in globalThis;\n    },\n    get(target, property){\n      if(property === Symbol.unscopables) return undefined;\n      return property in target ? target[property] : globalThis[property];\n    },\n    set(target, property, value){target[property] = value; return true;}\n  });\n\n  // No documento exportado, as funções de display usam o console.\n  window.display = value => console.log(value);\n  window.displayhtml = html => console.log(String(html ?? \"\"));\nwindow.displayhtml = html => console.log(String(html ?? \"\"));\n\n  function transformDeclarations(code){\n    return code.replace(/\\\\b(let|const|var)\\\\s+([A-Za-z_$][\\\\w$]*)/g, \"__state.$2\");\n  }\n\n  function extractNames(code){\n    const names = new Set();\n    const re = /\\\\b(?:let|const|var)\\\\s+([^;]+)/g;\n    let m;\n    while((m = re.exec(code))){\n      const first = m[1].split(/\\\\b(?:for|if|while|switch|catch)\\\\b/)[0];\n      first.split(\",\").forEach(part => {\n        const name = part.split(\"=\")[0].trim();\n        if(/^[A-Za-z_$][\\\\w$]*$/.test(name)) names.add(name);\n      });\n    }\n    return [...names];\n  }\n\n  const nodes = [...document.querySelectorAll(\"[data-notebook-cell]\")];\n  const cells = nodes.map((node, index) => {\n    const comment = (() => {\n      let n = node.previousSibling;\n      while(n && n.nodeType !== Node.COMMENT) n = n.previousSibling;\n      return n ? n.data : \"\";\n    })();\n    const type = (comment.match(/\\btype:\\s*([^\\n]+)/i) || [, node.dataset.cellType || \"javascript\"])[1].trim();\n    const hidden = ((comment.match(/\\bhidden:\\s*(true|false)/i) || [,\"false\"])[1] === \"true\");\n    return {node, type, hidden, index};\n  });\n\n  cells.forEach(cell => {\n    if(cell.type === \"javascript\" || cell.type === \"typescript\") {\n      const code = cell.node.textContent;\n      extractNames(cell.type === \"typescript\" && window.ts ? ts.transpileModule(code, {compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.None,strict:false}}).outputText : code)\n        .forEach(name => state[name] = undefined);\n    }\n  });\n\n  function makeCellShell(cell, codeText){\n    const section = document.createElement(\"section\");\n    section.className = \"cell\";\n    const header = document.createElement(\"div\");\n    header.className = \"cell-header\";\n    header.textContent = String(cell.index + 1).padStart(2,\"0\") + \" · \" + cell.type + (cell.hidden ? \" · escondido\" : \"\");\n    const code = document.createElement(\"pre\");\n    code.className = \"cell-code\" + (cell.hidden ? \" hidden\" : \"\");\n    code.textContent = codeText;\n    const output = document.createElement(\"div\");\n    output.className = \"output\";\n    section.append(header, code, output);\n    root.appendChild(section);\n    return output;\n  }\n\n  async function runCell(cell){\n    const codeText = cell.node.textContent;\n    const output = makeCellShell(cell, codeText);\n    if(!codeText.trim()) return;\n\n    try {\n      if(cell.type === \"markdown\"){\n        output.innerHTML = marked.parse(codeText);\n        return;\n      }\n\n      if(cell.type === \"html\"){\n        output.appendChild(cell.node.content.cloneNode(true));\n        return;\n      }\n\n      if(cell.type === \"css\"){\n        const style = document.createElement(\"style\");\n        style.textContent = codeText;\n        output.appendChild(style);\n        return;\n      }\n\n      if(cell.type === \"p5\"){\n        const host = document.createElement(\"div\");\n        host.className = \"p5-host\";\n        output.appendChild(host);\n        new p5(p => {\n          const originalCreateCanvas = p.createCanvas.bind(p);\n          p.createCanvas = (...args) => {\n            const canvas = originalCreateCanvas(...args);\n            try { canvas.parent(host); } catch {}\n            return canvas;\n          };\n          const source = codeText\n            .replace(/\\\\bwindowWidth\\\\b/g, String(Math.max(1, host.clientWidth || root.clientWidth || 1)))\n            .replace(/\\\\bwindowHeight\\\\b/g, \"550\");\n          const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;\n          const runner = new AsyncFunction(\"p\", \"with (p) { \" + source + \" }\");\n          runner(p);\n        });\n        return;\n      }\n\n      let source = codeText;\n      if(cell.type === \"typescript\"){\n        source = ts.transpileModule(source, {\n          compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.None,strict:false}\n        }).outputText;\n      }\n      source = transformDeclarations(source);\n      const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;\n      const runner = new AsyncFunction(\"__state\",\"display\",\"__scope\", \"with (__scope) { \" + source + \" }\");\n      await runner(state, window.display, scope);\n    } catch(error){\n      const div = document.createElement(\"div\");\n      div.className = \"error\";\n      div.textContent = error.stack || error.message || String(error);\n      output.appendChild(div);\n      console.error(error);\n    }\n  }\n\n  (async () => {\n    for(const cell of cells) await runCell(cell);\n  })();\n})();\n\u003c\\/script>\n\u003c/body>\n\u003c/html>`;\n  }\n\n  function escapeStyleText(value) {\n    return String(value).replace(/\u003c\\/style/gi, \"\u003c\\\\/style\");\n  }\n\n  function escapeAttr(value) {\n    return String(value)\n      .replace(/&/g, \"&amp;\")\n      .replace(/\"/g, \"&quot;\")\n      .replace(/\u003c/g, \"&lt;\")\n      .replace(/>/g, \"&gt;\");\n  }\n\n  function buildNotebookDocument(exportedCells) {\n    const json = JSON.stringify({\n      nextId,\n      cells: exportedCells\n    })\n      .replace(/&/g, \"\\\\u0026\")\n      .replace(/\u003c/g, \"\\\\u003c\")\n      .replace(/>/g, \"\\\\u003e\")\n      .replace(/\\u2028/g, \"\\\\u2028\")\n      .replace(/\\u2029/g, \"\\\\u2029\");\n\n    const bootstrap = `\u003cscript type=\"application/json\" id=\"notebook-bootstrap\">${json}\u003c\\/script>\\n`;\n    const html = document.documentElement.outerHTML;\n    const marker = \"\u003cscript>\\n(() => {\";\n    return html.includes(marker)\n      ? html.replace(marker, bootstrap + marker)\n      : html.replace(\"\u003c/body>\", bootstrap + \"\u003c/body>\");\n  }\n\n  function downloadText(filename, content){\n    const blob = new Blob([content], {type:\"text/html;charset=utf-8\"});\n    const url = URL.createObjectURL(blob);\n    const link = document.createElement(\"a\");\n    link.href = url;\n    link.download = filename;\n    document.body.appendChild(link);\n    link.click();\n    link.remove();\n    setTimeout(() => URL.revokeObjectURL(url), 1000);\n  }\n\n  async function saveTextFile(suggestedName, content){\n    // File System Access API: lets the user choose the filename and location.\n    // It is intentionally attempted only from a direct user gesture\n    // (Ctrl+S / Ctrl+Shift+S).\n    if(typeof window.showSaveFilePicker === \"function\"){\n      try{\n        const handle = await window.showSaveFilePicker({\n          suggestedName,\n          types: [{\n            description: \"Documento HTML\",\n            accept: {\"text/html\": [\".html\", \".htm\"]}\n          }]\n        });\n\n        const writable = await handle.createWritable();\n        await writable.write(content);\n        await writable.close();\n        return true;\n      }catch(error){\n        // Canceling the native dialog should do nothing.\n        if(error && error.name === \"AbortError\") return false;\n        console.warn(\"O seletor nativo de salvamento não pôde ser usado; usando download.\", error);\n      }\n    }\n\n    // Fallback for browsers that do not expose showSaveFilePicker().\n    // The browser's normal download mechanism is still used.\n    downloadText(suggestedName, content);\n    return true;\n  }\n\n  async function exportCells(){\n    await saveTextFile(\n      \"documento-exportado.html\",\n      buildStandaloneCellsDocument(getExportCells())\n    );\n  }\n\n  async function exportNotebook(){\n    await saveTextFile(\n      \"notebook.html\",\n      buildNotebookDocument(getExportCells())\n    );\n  }\n\n  function parseLocalNotebookDocument(html){\n    // First try the standalone cell format.\n    let imported = parseExportedDocument(html);\n    if(imported.length) return imported;\n\n    // Then try the complete notebook export, whose cell data lives in a\n    // JSON bootstrap block so arbitrary HTML/JS cannot break the document.\n    const parsed = new DOMParser().parseFromString(html, \"text/html\");\n    const bootstrap = parsed.getElementById(\"notebook-bootstrap\");\n\n    if(bootstrap){\n      try{\n        const data = JSON.parse(bootstrap.textContent || \"\");\n        if(data && Array.isArray(data.cells)){\n          return data.cells.map((savedCell, index) => ({\n            id: savedCell.id || \"cell-imported-\" + (index + 1),\n            code: typeof savedCell.code === \"string\" ? savedCell.code : \"\",\n            type: savedCell.type || \"javascript\",\n            hidden: !!savedCell.hidden,\n            output: []\n          }));\n        }\n      }catch(error){\n        console.error(\"Não foi possível interpretar o notebook HTML importado:\", error);\n      }\n    }\n\n    return [];\n  }\n\n  async function loadLocalDocument(file){\n    try{\n      const html = await file.text();\n      const imported = parseLocalNotebookDocument(html);\n      if(!imported.length){\n        throw new Error(\"Nenhuma célula de notebook foi encontrada no arquivo.\");\n      }\n\n      cells.length = 0;\n      imported.forEach(cell => cells.push(cell));\n\n      nextId = Math.max(\n        1,\n        ...cells.map(cell => {\n          const match = String(cell.id).match(/(\\\\d+)$/);\n          return match ? Number(match[1]) + 1 : 1;\n        })\n      );\n\n      ensureTrailingEmptyCell();\n      saveDocument();\n      render();\n\n      const firstCodeCell = cells.find(cell => cell.code.trim() !== \"\");\n      if(firstCodeCell) await executeFromCell(firstCodeCell.id);\n    }catch(error){\n      console.error(\"Não foi possível importar o notebook:\", error);\n      alert(\"Não foi possível importar este arquivo como notebook HTML.\");\n    }\n  }\n\n  function parseExportedDocument(html){\n    const parsed = new DOMParser().parseFromString(html, \"text/html\");\n    const result = [];\n    const nodes = [...parsed.querySelectorAll(\"[data-notebook-cell]\")];\n\n    nodes.forEach((node, index) => {\n      // O comentário de metadados pode estar separado do nó por nós de texto.\n      // Procuramos explicitamente o comentário VANILLA-NOTEBOOK-CELL mais próximo.\n      let commentNode = node.previousSibling;\n      while(commentNode && commentNode.nodeType !== 8) commentNode = commentNode.previousSibling;\n      const comment = commentNode ? commentNode.data : \"\";\n      const typeMatch = comment.match(/\\btype:\\s*([^\\r\\n]+)/i);\n      const hiddenMatch = comment.match(/\\bhidden:\\s*(true|false)/i);\n      const idMatch = comment.match(/\\bid:\\s*([^\\r\\n]+)/i);\n      const type = typeMatch ? typeMatch[1].trim() : (node.dataset.cellType || \"javascript\");\n      const hiddenFromComment = hiddenMatch ? hiddenMatch[1].toLowerCase() === \"true\" : null;\n      const hidden = hiddenFromComment !== null\n        ? hiddenFromComment\n        : String(node.dataset.cellHidden || \"\").toLowerCase() === \"true\";\n      const id = idMatch ? idMatch[1].trim() : (node.dataset.cellId || \"cell-imported-\" + (index + 1));\n      let code = node.textContent;\n      if(type === \"html\" && node instanceof HTMLTemplateElement) code = node.innerHTML;\n      result.push({id, code, type, hidden, output: []});\n    });\n\n    return result;\n  }\n\n  async function loadExternalDocument(url){\n    try {\n      const response = await fetch(url, {cache:\"no-store\"});\n      if(!response.ok) throw new Error(\"HTTP \" + response.status);\n      const html = await response.text();\n      const imported = parseExportedDocument(html);\n      if(!imported.length) throw new Error(\"Nenhuma célula exportada foi encontrada.\");\n\n      cells.length = 0;\n      imported.forEach(cell => cells.push(cell));\n      nextId = Math.max(\n        1,\n        ...cells.map(cell => {\n          const match = String(cell.id).match(/(\\d+)$/);\n          return match ? Number(match[1]) + 1 : 1;\n        })\n      );\n      ensureTrailingEmptyCell();\n      saveDocument();\n      render();\n\n      const firstCodeCell = cells.find(cell => cell.code.trim() !== \"\");\n      if(firstCodeCell) await executeFromCell(firstCodeCell.id);\n    } catch(error){\n      console.error(\"Não foi possível carregar o notebook pela URL:\", error);\n    }\n  }\n\n  function loadEmbeddedNotebook(){\n    let data = window.__EXPORTED_NOTEBOOK__;\n    if(!data){\n      const bootstrap = document.getElementById(\"notebook-bootstrap\");\n      if(bootstrap){\n        try { data = JSON.parse(bootstrap.textContent || \"\"); }\n        catch(error){\n          console.error(\"Não foi possível ler os dados embutidos do notebook:\", error);\n          return false;\n        }\n      }\n    }\n    if(!data || !Array.isArray(data.cells)) return false;\n\n    cells.length = 0;\n    data.cells.forEach(savedCell => cells.push({\n      id: savedCell.id || \"cell-\" + nextId++,\n      code: typeof savedCell.code === \"string\" ? savedCell.code : \"\",\n      type: savedCell.type || \"javascript\",\n      hidden: !!savedCell.hidden,\n      output: []\n    }));\n    nextId = Math.max(Number(data.nextId) || 1, ...cells.map(cell => {\n      const match = String(cell.id).match(/(\\d+)$/);\n      return match ? Number(match[1]) + 1 : 1;\n    }));\n    ensureTrailingEmptyCell();\n    return true;\n  }\n\n  const localImportInput = document.getElementById(\"local-notebook-import\");\n\n  localImportInput.addEventListener(\"change\", async event => {\n    const file = event.target.files && event.target.files[0];\n    // Reset the value so choosing the same file twice still fires change.\n    event.target.value = \"\";\n    if(file) await loadLocalDocument(file);\n  });\n\n  document.addEventListener(\"keydown\", event => {\n    if(!(event.ctrlKey || event.metaKey)) return;\n\n    const key = event.key.toLowerCase();\n\n    if(!event.shiftKey && key === \"i\"){\n      event.preventDefault();\n      localImportInput.click();\n      return;\n    }\n\n    if(event.shiftKey && key === \"s\"){\n      event.preventDefault();\n      exportNotebook();\n      return;\n    }\n\n    if(!event.shiftKey && key === \"s\"){\n      event.preventDefault();\n      exportCells();\n      return;\n    }\n\n    // Ctrl+N não é interceptado pelo notebook.\n  });\n\n  /*\n   * Primeiro desenho. A prioridade de inicialização é:\n   * 1. notebook embutido (Ctrl+Shift+S);\n   * 2. documento remoto (?load= ou ?url=);\n   * 3. localStorage.\n   */\n  const embeddedNotebook = loadEmbeddedNotebook();\n  const query = new URLSearchParams(window.location.search);\n  const externalLoadUrl = query.get(\"load\") || query.get(\"url\");\n\n  render();\n\n  if (embeddedNotebook) {\n    const firstCodeCell = cells.find(cell => cell.code.trim() !== \"\");\n    if (firstCodeCell) executeFromCell(firstCodeCell.id);\n  } else if (externalLoadUrl) {\n    loadExternalDocument(externalLoadUrl);\n  } else if (restoredFromStorage) {\n    const firstCodeCell = cells.find(cell => cell.code.trim() !== \"\");\n    if (firstCodeCell) executeFromCell(firstCodeCell.id);\n  }\n\n})();\n\u003c/script>\n\u003c/body>\n\u003c/html>\n";

  function key(t) { return String(t == null ? "" : t).trim().toLowerCase(); }

  // ---------------------------------------------------------------- temas
  // nomes do Canvas Infinito → arquivos de estilo do Highlight.js 11 (alguns só existem em base16/)
  var HLJS_THEME = {
    "auto": "auto", "light": "github", "dark": "github-dark",
    "dracula": "base16/dracula", "nord": "nord",
    "solarized-dark": "base16/solarized-dark", "solarized-light": "base16/solarized-light",
    "monokai": "monokai", "one-dark": "atom-one-dark",
    "gruvbox-dark": "base16/gruvbox-dark-medium", "github-dark": "github-dark",
    "xcode": "xcode", "tomorrow-night-blue": "tomorrow-night-blue",
    "tokyo-night-dark": "tokyo-night-dark", "tokyo-night-light": "tokyo-night-light",
    "shades-of-purple": "shades-of-purple", "rose-pine": "rose-pine",
    "rose-pine-moon": "rose-pine-moon", "rose-pine-dawn": "rose-pine-dawn",
    "night-owl": "night-owl"
  };

  function currentCanvasTheme() {
    return document.documentElement.getAttribute("data-theme") || "auto";
  }
  function hljsThemeFor(name) { return HLJS_THEME[name] || "auto"; }

  // as cores da interface do notebook vêm do tema do canvas; as cores dos tokens de código
  // continuam vindo do tema equivalente do Highlight.js
  function canvasThemeCss() {
    var cs = getComputedStyle(document.documentElement);
    var v = function (n) { return cs.getPropertyValue("--" + n).trim(); };
    var c = {
      bg: v("win-bg"), text: v("text"), muted: v("muted"),
      line: v("win-border"), hover: v("win-header"), accent: v("accent")
    };
    var decl = function (name, val) { return val ? name + ":" + val + " !important;" : ""; };
    return ":root{" +
      decl("--theme-bg", c.bg) + decl("--theme-code", c.bg) + decl("--theme-text", c.text) +
      decl("--theme-muted", c.muted) + decl("--theme-line", c.line) +
      decl("--theme-hover", c.hover) + decl("--theme-accent", c.accent) +
      decl("--text", c.text) + decl("--muted", c.muted) + decl("--line", c.line) +
      decl("--hover", c.hover) + decl("--code", c.bg) + decl("--accent", c.accent) +
      "}" +
      (c.bg ? "body{background:" + c.bg + " !important;}" : "");
  }

  // ---------------------------------------------------------------- montagem do documento
  var notebookSourceCache = null;

  function patchOnce(src, find, replacement) {
    var i = src.indexOf(find);
    if (i < 0) { console.warn("omninotebook: trecho não encontrado no notebook: " + find); return src; }
    return src.slice(0, i) + replacement + src.slice(i + find.length);
  }

  // pequenas adaptações no código do notebook, feitas em tempo de execução (assim a string
  // OMNINOTEBOOK_SOURCE continua idêntica ao arquivo original e pode ser trocada por versões novas)
  function buildNotebookSrcdoc() {
    if (notebookSourceCache) return notebookSourceCache;
    var s = OMNINOTEBOOK_SOURCE;

    // 1. parâmetros de URL (?temptheme / ?load) vindos do canvas, já que um srcdoc não tem query
    s = s.split("window.location.search").join("(window.__OMNI_SEARCH__ ?? window.location.search)");

    // 2. um localStorage por janela, para vários notebooks não sobrescreverem uns aos outros
    s = patchOnce(s, 'const STORAGE_KEY = "vanilla-notebook-document-v1";',
      'const STORAGE_KEY = window.__OMNI_STORAGE_KEY__ || "vanilla-notebook-document-v1";');

    // 3. expõe a troca de tema para o canvas acompanhar setTheme()/setTempTheme()
    s = patchOnce(s, "function applyTheme(requested){",
      "window.__omniApplyTheme = applyTheme;\n  function applyTheme(requested){");

    // 4. expõe o estado das células (é onde `$_DATAOUT = ...` fica guardado)
    s = patchOnce(s, "const state = Object.create(null);",
      "const state = Object.create(null); window.__omniState = state;");

    // 5. avisa o canvas ao fim de cada execução (para enviar $_DATAOUT pela saída de dados)
    s = patchOnce(s, "    render();\n    focusCell(target.id);",
      "    render();\n    if (typeof window.__omniAfterRun === \"function\") window.__omniAfterRun();\n    focusCell(target.id);");

    // 6. permite reexecutar o notebook quando chega um dado novo, sem roubar o foco do canvas
    s = patchOnce(s, "function focusCell(id) {",
      "function focusCell(id) {\n    if (window.__omniNoFocus) return;");
    s = patchOnce(s, "async function executeFromCell(targetId) {",
      "window.__omniRerun = async function(){\n" +
      "    const first = cells.find(c => c.code.trim() !== \"\");\n" +
      "    if (!first) return;\n" +
      "    window.__omniNoFocus = true;\n" +
      "    try { await executeFromCell(first.id); } finally { window.__omniNoFocus = false; }\n" +
      "  };\n" +
      "  async function executeFromCell(targetId) {");

    // 7. script de partida: lê a configuração que o canvas deixou no próprio <iframe> e se remove
    //    do DOM (para não ir junto quando o notebook for exportado com Ctrl+Shift+S)
    var boot =
      "<script>(function(){\n" +
      "  var fe = null; try { fe = window.frameElement; } catch(e){}\n" +
      "  var cfg = (fe && fe.__omniConfig) || {};\n" +
      "  window.__OMNI_SEARCH__ = cfg.search || '';\n" +
      "  window.__OMNI_STORAGE_KEY__ = cfg.storageKey || '';\n" +
      "  window.__omniAfterRun = cfg.afterRun;\n" +
      "  window.$_DATA = cfg.data;\n" +
      "  window.$_DATAORIGIN = cfg.origin;\n" +
      "  window.$_DATAOUT = undefined;\n" +
      "  if (cfg.themeCss){\n" +
      "    try {\n" +
      "      var sheet = new CSSStyleSheet(); sheet.replaceSync(cfg.themeCss);\n" +
      "      document.adoptedStyleSheets = [sheet]; window.__omniThemeSheet = sheet;\n" +
      "    } catch(e){}\n" +
      "  }\n" +
      "  if (document.currentScript) document.currentScript.remove();\n" +
      "})();<\/script>";
    s = patchOnce(s, "<head>", "<head>\n" + boot);

    notebookSourceCache = s;
    return s;
  }

  // ---------------------------------------------------------------- janelas de notebook
  var notebooks = []; // registros das janelas abertas

  function syncNotebookTheme(rec, force) {
    var w, d;
    try { w = rec.iframe.contentWindow; d = rec.iframe.contentDocument; } catch (e) { return; }
    if (!w || !d) return;
    var css = canvasThemeCss();
    rec.iframe.__omniConfig.themeCss = css;
    if (w.__omniThemeSheet) {
      w.__omniThemeSheet.replaceSync(css);
    } else if (d.head) {
      // navegadores sem folhas construíveis: usa um <style> comum
      var st = d.getElementById("omni-canvas-theme");
      if (!st) { st = d.createElement("style"); st.id = "omni-canvas-theme"; d.head.appendChild(st); }
      st.textContent = css;
    }
    var hl = hljsThemeFor(currentCanvasTheme());
    if ((force || hl !== rec.hl) && typeof w.__omniApplyTheme === "function") {
      rec.hl = hl;
      w.__omniApplyTheme(hl);
    }
  }

  function syncAllNotebooks(force) {
    notebooks = notebooks.filter(function (r) { return r.iframe.isConnected; });
    notebooks.forEach(function (r) { syncNotebookTheme(r, force); });
  }

  // setTheme()/setTempTheme() mudam o atributo data-theme e as variáveis CSS do <html>
  new MutationObserver(function () { syncAllNotebooks(false); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "style"] });

  // no tema "auto", acompanha a troca de claro/escuro do sistema
  try {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () {
      if (currentCanvasTheme() === "auto") syncAllNotebooks(true);
    });
  } catch (e) { /* navegadores antigos */ }

  // dado recebido pela entrada (datain) → $_DATA dentro do notebook
  function pushData(rec, data, origin) {
    rec.iframe.__omniConfig.data = data;     // vale também se o notebook ainda estiver carregando
    rec.iframe.__omniConfig.origin = origin;
    var w;
    try { w = rec.iframe.contentWindow; } catch (e) { return; }
    if (!w || !("__OMNI_SEARCH__" in w)) return; // o script de partida ainda não rodou
    var value = data;
    // recria o dado dentro do próprio notebook, para Array.isArray/instanceof funcionarem lá dentro
    try { value = w.structuredClone(data); } catch (e) {}
    w.$_DATA = value;
    w.$_DATAORIGIN = origin;
    try { w.dispatchEvent(new w.CustomEvent("datain", { detail: { data: value, from: origin } })); } catch (e) {}
    if (typeof w.__omniRerun === "function") w.__omniRerun();
  }

  // valor atual de $_DATAOUT (a atribuição numa célula fica no estado do notebook)
  function readDataOut(rec) {
    var w;
    try { w = rec.iframe.contentWindow; } catch (e) { return undefined; }
    if (!w) return undefined;
    var st = w.__omniState;
    if (st && st.$_DATAOUT !== undefined) return st.$_DATAOUT;
    return w.$_DATAOUT;
  }

  // envia $_DATAOUT pela saída de dados (dataout(id).send)
  function sendDataOut(rec, always) {
    var value = readDataOut(rec);
    if (value === undefined) return;
    if (!always && value === rec.lastSent) return;
    rec.lastSent = value;
    rec.out.send(value);
  }

  window.appomninotebook = function (id, params) {
    params = params || {};
    var el = document.getElementById(id);
    var win = el.closest(".win");
    var title = win ? win.dataset.name : "OmniNotebook";

    var hl = hljsThemeFor(currentCanvasTheme());
    var qs = new URLSearchParams();
    qs.set("temptheme", hl);
    if (params.url) {
      var abs = String(params.url);
      try { abs = new URL(abs, location.href).href; } catch (e) {}
      qs.set("load", abs);
    }

    var iframe = document.createElement("iframe");
    iframe.style.cssText = "width:100%;height:100%;border:none;display:block;background:transparent;";
    iframe.setAttribute("allow", "clipboard-read; clipboard-write; fullscreen");

    var rec = { title: title, iframe: iframe, hl: hl, lastSent: undefined };

    // portas de dados do próprio Canvas Infinito: saída e entrada sempre disponíveis
    rec.out = dataout(id, "$_DATAOUT");
    rec.in = datain(id, {
      data: function (dado, origem) {
        pushData(rec, dado, origem);
      },
      disconnect: function () {
        // sem nenhuma origem ligada, $_DATA volta a ficar vazio
        if (Object.keys(rec.in.all()).length === 0) pushData(rec, undefined, undefined);
      }
    });

    iframe.__omniConfig = {
      search: "?" + qs.toString(),
      storageKey: "omninotebook:" + key(title),
      data: undefined,
      origin: undefined,
      themeCss: canvasThemeCss(),
      afterRun: function () { sendDataOut(rec, true); }
    };

    notebooks.push(rec);
    iframe.addEventListener("load", function () { syncNotebookTheme(rec, false); });
    iframe.srcdoc = buildNotebookSrcdoc();
    el.appendChild(iframe);

    // $_DATAOUT alterado fora de uma execução (ex.: dentro de um fetch().then ou setTimeout)
    var timer = setInterval(function () {
      if (!iframe.isConnected) { clearInterval(timer); return; }
      sendDataOut(rec, false);
    }, 500);
  };

  window.omninotebook = function (url, titulo, w, h, x, y) {
    var base = titulo || "OmniNotebook";
    var title = base, n = 2;
    while (exist(title)) title = base + " " + n++;
    return rundoc(title, "appomninotebook", { url: url || null }, w, h, x, y);
  };
})();


window.mapaprojetos = function() {
    if (!exist("Projetos")) {
        newidoc("https://www.ranoya.com/pt/projetos/mapacanvas.html", "Projetos", 840, 480, 1650, -2040);
    }

    if (!exist("Biblioteca Completa")) {
        newidoc("https://www.ranoya.com/pt/canvasbiblioteka/?titulo=Biblioteca%20Completa&p=t&bg=eceef4&fg=555555", "Biblioteca Completa", 660, 810, 3630, -2040);
        
    }

    if (!exist("Estética da Interação")) {
        newidoc("https://www.ranoya.com/pt/pesquisa/?temptheme=cleantext&nomenu=true", "Estética da Interação", 840, 810, 2640, -2040);
    }

    connect("Projetos", "Estética da Interação");
    connect("Estética da Interação", "Biblioteca Completa");

    connect("Projetos", "Narrativas Interativas");
    connect("Projetos", "Digital Humanities");
    connect("Projetos", "Mídia+Software");
    connect("Projetos", "ART/ANC/ODE");
    connect("Projetos", "Futuro");
    connect("Projetos", "Escrita Dinâmica");


    lock("Projetos");
    center("Projetos");
}

window.biblioteca = function () {
    if (!exist("Biblioteca Completa")) {
        newidoc("https://www.ranoya.com/pt/canvasbiblioteka/?titulo=Biblioteca%20Completa&p=t&bg=eceef4&fg=555555", "Biblioteca Completa", 660, 810, 3630, -2040);
        
    }
    connect("Estética da Interação", "Biblioteca Completa");
    center("Biblioteca Completa");
}

window.escritadin = function () {
    if (!exist("Escrita Dinâmica")) {
        html(`<div style="width: 100%; height: 100%; background-repeat: no-repeat; background-size: cover; background-position: center center; background-image: url(https://visse.vercel.app/assets/covers/EscritaDinamica.png)"></div>`, "Escrita Dinâmica", 873, 541, 1650, 2730);
    }
    if (!exist("Projeto Escrita Dinâmica")) {
         newidoc("https://www.ranoya.com/pt/publicacoesinterativas/?nomenu=true&theme=cleantext", "Projeto Escrita Dinâmica", 840, 810, 2640, 2730);
     }
    

    connect("Escrita Dinâmica", "Projeto Escrita Dinâmica");
    connect("Projetos", "Escrita Dinâmica");
    center("Projeto Escrita Dinâmica");
}

window.arte = function () {
    if (!exist("ART/ANC/ODE")) {
        svg("<iframe style='width: 100%; height: 100%;' frameborder='0' src='https://booklines.vercel.app/capas/artancode/sologo.html?art=1980&fcolor=ffffff88&bgcolor=0865E9'></iframe>", "ART/ANC/ODE", 852, 528, 1645, -3060);
    }
    lock("ART/ANC/ODE");

    if (!exist("Arte")) {
        newidoc("https://www.ranoya.com/pt/arte/?theme=cleantext&nomenu=true", "Arte", 840, 810, 2640, -3060);
    }

    if (!exist("Bibliografia Poéticas")) {
        newidoc("https://www.ranoya.com/pt/canvasbiblioteka/?titulo=Po%C3%A9ticas%20Computacionais&p=t&bg=eceef4&fg=555555&filtra=_poetica", "Bibliografia Poéticas", 660, 810, 3630, -3060);
    }

    connect("Projetos", "ART/ANC/ODE");
    connect("ART/ANC/ODE", "Arte");
    connect("Bibliografia Poéticas", "Arte");
    center("Arte");
}

window.bibliografiapoetica = function () {
    if (!exist("Bibliografia Poéticas")) {
        newidoc("https://www.ranoya.com/pt/canvasbiblioteka/?titulo=Po%C3%A9ticas%20Computacionais&p=t&bg=eceef4&fg=555555&filtra=_poetica", "Bibliografia Poéticas", 660, 810, 3630, -3060);
    }
    connect("Bibliografia Poéticas", "Arte");
    center("Bibliografia Poéticas");
}

window.projetonarrativas = function () {
    if (!exist("Narrativas Interativas")) {
        svg("https://visse.vercel.app/assets/covers/NarrativasInterativas.svg", "Narrativas Interativas", 962, 528, 1587, -90);
    }
    lock("Narrativas Interativas");

    if (!exist("Projeto Narrativas Interativas")) {
        newidoc("https://www.ranoya.com/pt/storytelling/?temptheme=cleantext&nomenu=true", "Projeto Narrativas Interativas", 840, 810, 2640, -90);
    }

    if (!exist("Bibliografia Storytelling")) {
        newidoc("https://www.ranoya.com/pt/canvasbiblioteka/?titulo=Storytelling&p=t&bg=eceef4&fg=555555&filtra=_Storytelling", "Bibliografia Storytelling", 660, 810, 3630, -90);
    }

    connect("Bibliografia Storytelling", "Projeto Narrativas Interativas");
    connect("Narrativas Interativas", "Projeto Narrativas Interativas");
    connect("Narrativas Interativas", "Projetos");
    center("Projeto Narrativas Interativas");
}

window.bibliografianarrativa = function () {
    if (!exist("Bibliografia Storytelling")) {
        newidoc("https://www.ranoya.com/pt/canvasbiblioteka/?titulo=Storytelling&p=t&bg=eceef4&fg=555555&filtra=_Storytelling", "Bibliografia Storytelling", 660, 810, 3630, -90);
    }

    connect("Bibliografia Storytelling", "Projeto Narrativas Interativas");
    center("Bibliografia Storytelling");
}

window.bibliografiaconstrucionismo = function () {
    if (!exist("Bibliografia Futuro")) {
        newidoc("https://www.ranoya.com/pt/canvasbiblioteka/?titulo=Construcionismo%20e%20STEAM&p=t&bg=eceef4&fg=555555&filtra=_data%20_edu", "Bibliografia Futuro", 660, 810, 3630, 1770);
    }

    connect("Bibliografia Futuro", "Projeto Futuro");
    center("Bibliografia Futuro");
}

window.projetofuturo = function () {
    
    if (!exist("Futuro")) {

        svg(`<div style="width: 100%; height: 100%; background-repeat: no-repeat; background-size: cover; background-position: center center; background-image: url(https://visse.vercel.app/assets/covers/ProjetoFuturoDesign.png);"></div>`, "Futuro", 855, 533, 1650, 1770);

    }

    lock("Futuro");

    if (!exist("Projeto Futuro")) {
        newidoc("https://www.ranoya.com/pt/futuro/?temptheme=cleantext&nomenu=true", "Projeto Futuro", 840, 810, 2640, 1770);
    }

    if (!exist("Bibliografia Futuro")) {
        newidoc("https://www.ranoya.com/pt/canvasbiblioteka/?titulo=Construcionismo%20e%20STEAM&p=t&bg=eceef4&fg=555555&filtra=_data%20_edu", "Bibliografia Futuro", 660, 810, 3630, 1770);
    }


    connect("Futuro", "Projetos");
    connect("Futuro", "Projeto Futuro");
    connect("Bibliografia Futuro", "Projeto Futuro");

    center("Projeto Futuro");
}

window.projetodigitalhumanities = function () {


    if (!exist("Digital Humanities")) {
    svg(`
        

        <svg width="1363" height="846" viewBox="0 0 1363 846" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clip-path="url(#clip0_114_1248)">

    <path d="M334.672 259V173.08H352.012V259H334.672ZM280.192 259V173.08H297.532V259H280.192ZM288.832 223.48V207.7H343.492V223.48H288.832ZM387.591 260.38C380.711 260.38 375.311 258.34 371.391 254.26C367.471 250.14 365.511 244.5 365.511 237.34V196.12H381.351V233.26C381.351 237.58 382.331 240.9 384.291 243.22C386.251 245.54 389.191 246.7 393.111 246.7C397.311 246.7 400.691 245.24 403.251 242.32C405.811 239.36 407.091 235.68 407.091 231.28V196.12H422.931V259H407.631V242.08L415.431 249.88H407.571C405.571 253.2 402.891 255.78 399.531 257.62C396.171 259.46 392.191 260.38 387.591 260.38ZM436.08 259V196.12H451.5V207.28L449.88 205.36H451.56C453.44 202.16 456.08 199.6 459.48 197.68C462.88 195.72 466.82 194.74 471.3 194.74C475.74 194.74 479.72 195.9 483.24 198.22C486.76 200.5 489.12 203.42 490.32 206.98C492.84 202.9 495.9 199.84 499.5 197.8C503.1 195.76 507.1 194.74 511.5 194.74C518.26 194.74 523.56 196.82 527.4 200.98C531.28 205.14 533.22 210.66 533.22 217.54V259H517.44V222.04C517.44 217.76 516.46 214.46 514.5 212.14C512.58 209.82 509.84 208.66 506.28 208.66C502.64 208.66 499.44 210.06 496.68 212.86C493.92 215.66 492.54 219.32 492.54 223.84V259H476.76V222.1C476.76 217.94 475.8 214.66 473.88 212.26C471.96 209.82 469.18 208.6 465.54 208.6C461.86 208.6 458.66 210.02 455.94 212.86C453.26 215.66 451.92 219.3 451.92 223.78V259H436.08ZM564.916 260.38C558.116 260.38 552.496 258.56 548.056 254.92C543.616 251.24 541.396 246.42 541.396 240.46C541.396 234.14 543.856 229.1 548.776 225.34C553.736 221.58 560.196 219.7 568.156 219.7C571.196 219.7 574.176 220.02 577.096 220.66C580.056 221.26 582.696 222.1 585.016 223.18V219.7C585.016 215.78 583.636 212.74 580.876 210.58C578.156 208.38 574.836 207.28 570.916 207.28C568.796 207.28 566.856 207.56 565.096 208.12C563.336 208.64 561.716 209.38 560.236 210.34C558.796 211.3 557.356 212.46 555.916 213.82C554.476 215.18 553.756 215.86 553.756 215.86L543.496 207.34C543.496 207.34 544.516 206.4 546.556 204.52C548.636 202.6 550.936 200.88 553.456 199.36C556.016 197.84 558.836 196.7 561.916 195.94C565.036 195.14 568.676 194.74 572.836 194.74C581.236 194.74 587.976 196.88 593.056 201.16C598.176 205.44 600.736 211.42 600.736 219.1V259H585.616V246.28L588.736 249.76H585.556C583.316 253.2 580.436 255.84 576.916 257.68C573.436 259.48 569.436 260.38 564.916 260.38ZM569.056 248.74C573.936 248.74 577.816 247.08 580.696 243.76C583.576 240.4 585.016 236.92 585.016 233.32V232.72C583.416 231.68 581.356 230.84 578.836 230.2C576.356 229.56 573.656 229.24 570.736 229.24C566.536 229.24 563.176 230.1 560.656 231.82C558.136 233.54 556.876 236.02 556.876 239.26C556.876 242.26 557.996 244.6 560.236 246.28C562.516 247.92 565.456 248.74 569.056 248.74ZM613.034 259V196.12H628.454V207.7L626.594 205.36H628.394C630.394 202.2 633.194 199.64 636.794 197.68C640.394 195.72 644.354 194.74 648.674 194.74C655.594 194.74 661.014 196.84 664.934 201.04C668.894 205.24 670.874 211.02 670.874 218.38V259H655.034V221.98C655.034 217.9 654.054 214.66 652.094 212.26C650.134 209.86 647.054 208.66 642.854 208.66C638.934 208.66 635.614 210.06 632.894 212.86C630.214 215.62 628.874 219.2 628.874 223.6V259H613.034ZM684.492 259V196.12H700.272V259H684.492ZM692.412 189.22C689.772 189.22 687.512 188.3 685.632 186.46C683.792 184.58 682.872 182.34 682.872 179.74C682.872 177.06 683.792 174.84 685.632 173.08C687.512 171.28 689.772 170.38 692.412 170.38C695.132 170.38 697.392 171.28 699.192 173.08C701.032 174.84 701.952 177.06 701.952 179.74C701.952 182.38 701.032 184.62 699.192 186.46C697.392 188.3 695.132 189.22 692.412 189.22ZM740.73 260.38C732.29 260.38 725.21 257.32 719.49 251.2C713.77 245.08 710.91 237.3 710.91 227.86C710.91 218.22 713.81 210.3 719.61 204.1C725.45 197.9 732.69 194.8 741.33 194.8C745.69 194.8 749.79 195.7 753.63 197.5C757.47 199.26 760.41 201.72 762.45 204.88L761.97 204.46V173.08H777.75V259H762.87V247.96L763.95 248.56L763.29 249.4C761.25 252.8 758.21 255.48 754.17 257.44C750.17 259.4 745.69 260.38 740.73 260.38ZM744.51 246.7C749.79 246.7 754.11 244.9 757.47 241.3C760.87 237.66 762.57 233.14 762.57 227.74C762.57 222.14 760.83 217.58 757.35 214.06C753.91 210.5 749.63 208.72 744.51 208.72C739.23 208.72 734.85 210.46 731.37 213.94C727.93 217.42 726.21 222.02 726.21 227.74C726.21 233.46 727.95 238.06 731.43 241.54C734.91 244.98 739.27 246.7 744.51 246.7ZM810.541 260.38C803.741 260.38 798.121 258.56 793.681 254.92C789.241 251.24 787.021 246.42 787.021 240.46C787.021 234.14 789.481 229.1 794.401 225.34C799.361 221.58 805.821 219.7 813.781 219.7C816.821 219.7 819.801 220.02 822.721 220.66C825.681 221.26 828.321 222.1 830.641 223.18V219.7C830.641 215.78 829.261 212.74 826.501 210.58C823.781 208.38 820.461 207.28 816.541 207.28C814.421 207.28 812.481 207.56 810.721 208.12C808.961 208.64 807.341 209.38 805.861 210.34C804.421 211.3 802.981 212.46 801.541 213.82C800.101 215.18 799.381 215.86 799.381 215.86L789.121 207.34C789.121 207.34 790.141 206.4 792.181 204.52C794.261 202.6 796.561 200.88 799.081 199.36C801.641 197.84 804.461 196.7 807.541 195.94C810.661 195.14 814.301 194.74 818.461 194.74C826.861 194.74 833.601 196.88 838.681 201.16C843.801 205.44 846.361 211.42 846.361 219.1V259H831.241V246.28L834.361 249.76H831.181C828.941 253.2 826.061 255.84 822.541 257.68C819.061 259.48 815.061 260.38 810.541 260.38ZM814.681 248.74C819.561 248.74 823.441 247.08 826.321 243.76C829.201 240.4 830.641 236.92 830.641 233.32V232.72C829.041 231.68 826.981 230.84 824.461 230.2C821.981 229.56 819.281 229.24 816.361 229.24C812.161 229.24 808.801 230.1 806.281 231.82C803.761 233.54 802.501 236.02 802.501 239.26C802.501 242.26 803.621 244.6 805.861 246.28C808.141 247.92 811.081 248.74 814.681 248.74ZM884.519 260.38C876.079 260.38 868.999 257.32 863.279 251.2C857.559 245.08 854.699 237.3 854.699 227.86C854.699 218.22 857.599 210.3 863.399 204.1C869.239 197.9 876.479 194.8 885.119 194.8C889.479 194.8 893.579 195.7 897.419 197.5C901.259 199.26 904.199 201.72 906.239 204.88L905.759 204.46V173.08H921.539V259H906.659V247.96L907.739 248.56L907.079 249.4C905.039 252.8 901.999 255.48 897.959 257.44C893.959 259.4 889.479 260.38 884.519 260.38ZM888.299 246.7C893.579 246.7 897.899 244.9 901.259 241.3C904.659 237.66 906.359 233.14 906.359 227.74C906.359 222.14 904.619 217.58 901.139 214.06C897.699 210.5 893.419 208.72 888.299 208.72C883.019 208.72 878.639 210.46 875.159 213.94C871.719 217.42 869.999 222.02 869.999 227.74C869.999 233.46 871.739 238.06 875.219 241.54C878.699 244.98 883.059 246.7 888.299 246.7ZM964.17 260.38C954.65 260.38 946.71 257.28 940.35 251.08C934.03 244.88 930.87 237.04 930.87 227.56C930.87 218.08 934.03 210.24 940.35 204.04C946.67 197.84 954.45 194.74 963.69 194.74C973.05 194.74 980.61 197.64 986.37 203.44C992.13 209.24 995.01 216.58 995.01 225.46V231.34H938.85V221.98H980.55C980.27 217.9 978.61 214.52 975.57 211.84C972.57 209.12 968.65 207.76 963.81 207.76C958.69 207.76 954.33 209.62 950.73 213.34C947.17 217.02 945.39 221.82 945.39 227.74C945.39 233.78 947.29 238.64 951.09 242.32C954.93 246 959.45 247.84 964.65 247.84C967.29 247.84 969.61 247.48 971.61 246.76C973.65 246 975.51 244.92 977.19 243.52C978.87 242.08 980.57 239.96 982.29 237.16L993.57 242.98C991.13 247.34 988.55 250.72 985.83 253.12C983.11 255.48 980.01 257.28 976.53 258.52C973.09 259.76 968.97 260.38 964.17 260.38ZM1026.36 260.38C1021.76 260.38 1017.86 259.88 1014.66 258.88C1011.5 257.84 1008.72 256.36 1006.32 254.44C1003.96 252.48 1002.06 250.34 1000.62 248.02C999.177 245.7 998.457 244.54 998.457 244.54L1009.38 238.42C1009.38 238.42 1009.92 239.26 1011 240.94C1012.12 242.58 1013.36 243.98 1014.72 245.14C1016.08 246.3 1017.68 247.22 1019.52 247.9C1021.36 248.54 1023.58 248.86 1026.18 248.86C1029.3 248.86 1031.84 248.24 1033.8 247C1035.76 245.72 1036.74 244 1036.74 241.84C1036.74 239.52 1035.86 237.8 1034.1 236.68C1032.34 235.52 1028.82 234.32 1023.54 233.08C1015.34 231.08 1009.56 228.52 1006.2 225.4C1002.88 222.28 1001.22 218.28 1001.22 213.4C1001.22 207.6 1003.56 203.04 1008.24 199.72C1012.92 196.4 1018.88 194.74 1026.12 194.74C1029.76 194.74 1032.9 195.12 1035.54 195.88C1038.22 196.64 1040.6 197.78 1042.68 199.3C1044.76 200.82 1046.54 202.58 1048.02 204.58C1049.5 206.58 1050.24 207.58 1050.24 207.58L1040.04 214.42C1040.04 214.42 1039.56 213.8 1038.6 212.56C1037.64 211.32 1036.5 210.2 1035.18 209.2C1033.9 208.2 1032.5 207.48 1030.98 207.04C1029.46 206.56 1027.78 206.32 1025.94 206.32C1022.86 206.32 1020.44 206.94 1018.68 208.18C1016.96 209.38 1016.1 210.86 1016.1 212.62C1016.1 214.78 1017.06 216.42 1018.98 217.54C1020.94 218.62 1024.6 219.78 1029.96 221.02C1037.88 222.9 1043.5 225.34 1046.82 228.34C1050.14 231.3 1051.8 235.52 1051.8 241C1051.8 247.12 1049.44 251.88 1044.72 255.28C1040 258.68 1033.88 260.38 1026.36 260.38ZM637.614 359V273.08H668.814C681.974 273.08 692.554 277 700.554 284.84C708.594 292.68 712.614 303.08 712.614 316.04C712.614 328.92 708.574 339.3 700.494 347.18C692.414 355.06 681.854 359 668.814 359H637.614ZM654.954 343.94H668.214C676.294 343.94 682.734 341.48 687.534 336.56C692.334 331.6 694.734 324.88 694.734 316.4V316.34C694.734 307.78 692.374 300.98 687.654 295.94C682.974 290.9 676.494 288.38 668.214 288.38H654.954V343.94ZM723.984 359V296.12H739.764V359H723.984ZM731.904 289.22C729.264 289.22 727.004 288.3 725.124 286.46C723.284 284.58 722.364 282.34 722.364 279.74C722.364 277.06 723.284 274.84 725.124 273.08C727.004 271.28 729.264 270.38 731.904 270.38C734.624 270.38 736.884 271.28 738.684 273.08C740.524 274.84 741.444 277.06 741.444 279.74C741.444 282.38 740.524 284.62 738.684 286.46C736.884 288.3 734.624 289.22 731.904 289.22ZM783.522 383.72C778.442 383.72 774.022 383.16 770.262 382.04C766.542 380.92 763.302 379.3 760.542 377.18C757.782 375.06 755.602 372.78 754.002 370.34C752.442 367.9 751.662 366.68 751.662 366.68L764.262 360.2C764.262 360.2 764.842 361.06 766.002 362.78C767.162 364.54 768.502 366.06 770.022 367.34C771.542 368.62 773.382 369.6 775.542 370.28C777.702 370.96 780.282 371.3 783.282 371.3C789.122 371.3 793.602 369.72 796.722 366.56C799.882 363.44 801.462 359.14 801.462 353.66V348.5H801.342C799.542 351.02 796.862 353.24 793.302 355.16C789.782 357.04 785.322 357.98 779.922 357.98C771.642 357.98 764.662 355 758.982 349.04C753.342 343.08 750.522 335.62 750.522 326.66C750.522 317.54 753.322 309.94 758.922 303.86C764.562 297.78 771.962 294.74 781.122 294.74C785.682 294.74 789.862 295.68 793.662 297.56C797.462 299.44 800.302 301.76 802.182 304.52H805.842L802.242 309.02V296.12H817.182V351.98C817.182 362.02 814.222 369.82 808.302 375.38C802.382 380.94 794.122 383.72 783.522 383.72ZM783.882 345.14C789.042 345.14 793.362 343.46 796.842 340.1C800.322 336.74 802.042 332.26 802.002 326.66C801.962 321.1 800.222 316.66 796.782 313.34C793.342 309.98 789.022 308.3 783.822 308.3C778.662 308.3 774.362 310 770.922 313.4C767.522 316.8 765.822 321.22 765.822 326.66C765.822 332.18 767.522 336.64 770.922 340.04C774.362 343.44 778.682 345.14 783.882 345.14ZM831.796 359V296.12H847.576V359H831.796ZM839.716 289.22C837.076 289.22 834.816 288.3 832.936 286.46C831.096 284.58 830.176 282.34 830.176 279.74C830.176 277.06 831.096 274.84 832.936 273.08C834.816 271.28 837.076 270.38 839.716 270.38C842.436 270.38 844.696 271.28 846.496 273.08C848.336 274.84 849.256 277.06 849.256 279.74C849.256 282.38 848.336 284.62 846.496 286.46C844.696 288.3 842.436 289.22 839.716 289.22ZM883.474 360.38C878.034 360.38 873.634 358.86 870.274 355.82C866.954 352.78 865.294 347.98 865.294 341.42V280.52H881.134V339.68C881.134 342.52 881.694 344.52 882.814 345.68C883.974 346.84 885.594 347.42 887.674 347.42C888.714 347.42 889.674 347.34 890.554 347.18C891.434 347.02 892.434 346.76 893.554 346.4C894.714 346.04 895.294 345.86 895.294 345.86V358.1C895.294 358.1 894.574 358.34 893.134 358.82C891.734 359.26 890.214 359.62 888.574 359.9C886.934 360.22 885.234 360.38 883.474 360.38ZM856.054 309.14V296.12H895.354V309.14H856.054ZM923.862 360.38C917.062 360.38 911.442 358.56 907.002 354.92C902.562 351.24 900.342 346.42 900.342 340.46C900.342 334.14 902.802 329.1 907.722 325.34C912.682 321.58 919.142 319.7 927.102 319.7C930.142 319.7 933.122 320.02 936.042 320.66C939.002 321.26 941.642 322.1 943.962 323.18V319.7C943.962 315.78 942.582 312.74 939.822 310.58C937.102 308.38 933.782 307.28 929.862 307.28C927.742 307.28 925.802 307.56 924.042 308.12C922.282 308.64 920.662 309.38 919.182 310.34C917.742 311.3 916.302 312.46 914.862 313.82C913.422 315.18 912.702 315.86 912.702 315.86L902.442 307.34C902.442 307.34 903.462 306.4 905.502 304.52C907.582 302.6 909.882 300.88 912.402 299.36C914.962 297.84 917.782 296.7 920.862 295.94C923.982 295.14 927.622 294.74 931.782 294.74C940.182 294.74 946.922 296.88 952.002 301.16C957.122 305.44 959.682 311.42 959.682 319.1V359H944.562V346.28L947.682 349.76H944.502C942.262 353.2 939.382 355.84 935.862 357.68C932.382 359.48 928.382 360.38 923.862 360.38ZM928.002 348.74C932.882 348.74 936.762 347.08 939.642 343.76C942.522 340.4 943.962 336.92 943.962 333.32V332.72C942.362 331.68 940.302 330.84 937.782 330.2C935.302 329.56 932.602 329.24 929.682 329.24C925.482 329.24 922.122 330.1 919.602 331.82C917.082 333.54 915.822 336.02 915.822 339.26C915.822 342.26 916.942 344.6 919.182 346.28C921.462 347.92 924.402 348.74 928.002 348.74ZM973.359 359V296.12H989.139V359H973.359ZM981.279 289.22C978.639 289.22 976.379 288.3 974.499 286.46C972.659 284.58 971.739 282.34 971.739 279.74C971.739 277.06 972.659 274.84 974.499 273.08C976.379 271.28 978.639 270.38 981.279 270.38C983.999 270.38 986.259 271.28 988.059 273.08C989.899 274.84 990.819 277.06 990.819 279.74C990.819 282.38 989.899 284.62 988.059 286.46C986.259 288.3 983.999 289.22 981.279 289.22ZM1026.36 360.38C1021.76 360.38 1017.86 359.88 1014.66 358.88C1011.5 357.84 1008.72 356.36 1006.32 354.44C1003.96 352.48 1002.06 350.34 1000.62 348.02C999.177 345.7 998.457 344.54 998.457 344.54L1009.38 338.42C1009.38 338.42 1009.92 339.26 1011 340.94C1012.12 342.58 1013.36 343.98 1014.72 345.14C1016.08 346.3 1017.68 347.22 1019.52 347.9C1021.36 348.54 1023.58 348.86 1026.18 348.86C1029.3 348.86 1031.84 348.24 1033.8 347C1035.76 345.72 1036.74 344 1036.74 341.84C1036.74 339.52 1035.86 337.8 1034.1 336.68C1032.34 335.52 1028.82 334.32 1023.54 333.08C1015.34 331.08 1009.56 328.52 1006.2 325.4C1002.88 322.28 1001.22 318.28 1001.22 313.4C1001.22 307.6 1003.56 303.04 1008.24 299.72C1012.92 296.4 1018.88 294.74 1026.12 294.74C1029.76 294.74 1032.9 295.12 1035.54 295.88C1038.22 296.64 1040.6 297.78 1042.68 299.3C1044.76 300.82 1046.54 302.58 1048.02 304.58C1049.5 306.58 1050.24 307.58 1050.24 307.58L1040.04 314.42C1040.04 314.42 1039.56 313.8 1038.6 312.56C1037.64 311.32 1036.5 310.2 1035.18 309.2C1033.9 308.2 1032.5 307.48 1030.98 307.04C1029.46 306.56 1027.78 306.32 1025.94 306.32C1022.86 306.32 1020.44 306.94 1018.68 308.18C1016.96 309.38 1016.1 310.86 1016.1 312.62C1016.1 314.78 1017.06 316.42 1018.98 317.54C1020.94 318.62 1024.6 319.78 1029.96 321.02C1037.88 322.9 1043.5 325.34 1046.82 328.34C1050.14 331.3 1051.8 335.52 1051.8 341C1051.8 347.12 1049.44 351.88 1044.72 355.28C1040 358.68 1033.88 360.38 1026.36 360.38Z" fill="var(--text)"/>
    <path d="M702.243 522.035L712.14 544.359L730.045 521.857L702.243 522.035Z" fill="#AB784C"/>
    <path d="M687.04 533.829L712.14 544.361L702.243 522.037L687.04 533.829Z" fill="#A37147"/>
    <path d="M684.52 516.724L702.243 522.036L699.546 511.326L684.52 516.724Z" fill="#D1BD8D"/>
    <path d="M702.243 522.035L684.52 516.723L687.04 533.824L702.243 522.035Z" fill="#B9905C"/>
    <path d="M715.288 504.932L702.243 522.036L730.045 521.855L715.288 504.932Z" fill="#EDCD8F"/>
    <path d="M702.244 522.036L715.288 504.932L699.543 511.322L702.244 522.036Z" fill="#CBBF98"/>
    <path d="M1279.86 501.602L1302.53 570.011L1329.43 511.953L1279.86 501.602Z" fill="#A57137"/>
    <path d="M742.82 544.357L730.045 521.855L712.14 544.357H742.82Z" fill="#855E3F"/>
    <path d="M991.59 503.672V530.227L1015.16 507.452L991.59 503.672Z" fill="#EEE7BA"/>
    <path d="M1137.52 570.009L1191.32 545.617L1169.28 511.051L1137.52 570.009Z" fill="#7E5C39"/>
    <path d="M1025.69 722.132L1027.76 702.779L1009.22 706.471L1025.69 722.132Z" fill="#5A4931"/>
    <path d="M1025.69 738.514V722.133L1010.93 734.286L1025.69 738.514Z" fill="#775D3E"/>
    <path d="M1017.86 630.771L1025.06 588.555L992.04 594.856L1017.86 630.771Z" fill="#E1AF5E"/>
    <path d="M1052.14 550.027L1105.94 530.224L1065 506.641L1052.14 550.027Z" fill="#EAC47F"/>
    <path d="M1117.37 605.297L1079.04 640.491L1109.9 634.189L1117.37 605.297Z" fill="#A46C3D"/>
    <path d="M1079.04 640.492L1117.37 605.298L1082.37 588.736L1079.04 640.492Z" fill="#AD743B"/>
    <path d="M1109.9 634.19L1137.52 623.658L1117.37 605.295L1109.9 634.19Z" fill="#765434"/>
    <path d="M1017.86 630.772L1058.8 634.194L1035.14 614.391L1017.86 630.772Z" fill="#A6753D"/>
    <path d="M1030.1 685.496L1021.46 654.082L1009.22 678.744L1030.1 685.496Z" fill="#805D3D"/>
    <path d="M1030.1 685.496L1038.82 671.814L1021.46 654.082L1030.1 685.496Z" fill="#624F3C"/>
    <path d="M1027.76 702.78L1030.1 685.498L1009.22 678.746L1027.76 702.78Z" fill="#5D4933"/>
    <path d="M1043.68 656.063L1021.46 654.084L1038.82 671.816L1043.68 656.063Z" fill="#564D39"/>
    <path d="M1017.86 630.771L1043.68 656.064L1058.8 634.19L1017.86 630.771Z" fill="#9F6D40"/>
    <path d="M1017.86 630.771L1021.46 654.085L1043.68 656.064L1017.86 630.771Z" fill="#916341"/>
    <path d="M1021.46 654.081L1017.86 630.768L1000.77 642.198L1021.46 654.081Z" fill="#866336"/>
    <path d="M1079.04 652.01L1058.8 634.189L1043.68 656.063L1079.04 652.01Z" fill="#745C3E"/>
    <path d="M1079.04 640.492V652.014L1109.9 634.193L1079.04 640.492Z" fill="#8F7349"/>
    <path d="M1058.8 634.19L1079.04 640.492L1082.37 588.736L1058.8 634.19Z" fill="#947231"/>
    <path d="M1079.04 640.491L1058.8 634.189L1079.04 652.01V640.491Z" fill="#785235"/>
    <path d="M1082.37 588.732L1035.13 614.387L1058.8 634.19L1082.37 588.732Z" fill="#C38743"/>
    <path d="M1052.14 550.028L1082.37 588.733L1105.94 530.225L1052.14 550.028Z" fill="#AF793E"/>
    <path d="M1052.14 550.027L1025.06 588.552L1082.37 588.732L1052.14 550.027Z" fill="#926338"/>
    <path d="M1025.06 588.555L1035.14 614.387L1082.37 588.732L1025.06 588.555Z" fill="#956A3C"/>
    <path d="M1035.13 614.387L1025.06 588.555L1017.86 630.771L1035.13 614.387Z" fill="#986E38"/>
    <path d="M1153.45 607.006L1117.37 605.297L1137.52 623.66L1153.45 607.006Z" fill="#8B5F41"/>
    <path d="M1117.37 605.297L1137.52 570.014L1082.37 588.735L1117.37 605.297Z" fill="#775635"/>
    <path d="M1153.45 607.005L1137.52 570.01L1117.37 605.293L1153.45 607.005Z" fill="#784F30"/>
    <path d="M1137.52 570.01L1153.45 607.005L1169.28 591.072L1137.52 570.01Z" fill="#71523A"/>
    <path d="M1105.94 530.226L1137.52 570.013L1169.28 511.055L1105.94 530.226Z" fill="#8D5F39"/>
    <path d="M1137.52 570.011L1105.94 530.225L1082.37 588.733L1137.52 570.011Z" fill="#8F633B"/>
    <path d="M1191.32 545.617L1231.9 556.328L1223.26 496.561L1191.32 545.617Z" fill="#9E6E3A"/>
    <path d="M1191.32 545.619L1202.3 561.822L1231.9 556.332L1191.32 545.619Z" fill="#6B5236"/>
    <path d="M1176.66 586.395L1191.32 545.619L1137.52 570.011L1176.66 586.395Z" fill="#7C5436"/>
    <path d="M1176.66 586.395L1202.3 561.822L1191.32 545.619L1176.66 586.395Z" fill="#74583B"/>
    <path d="M1169.28 591.072L1176.66 586.391L1137.52 570.01L1169.28 591.072Z" fill="#6C583D"/>
    <path d="M1231.9 556.329L1302.53 570.011L1279.86 501.602L1231.9 556.329Z" fill="#8A603B"/>
    <path d="M857.893 530.676L887.314 534.907L857.893 507.904V530.676Z" fill="#8A5F3E"/>
    <path d="M881.196 697.287H865.451L866.081 715.381L881.196 697.287Z" fill="#D29851"/>
    <path d="M997.258 691.797L1009.23 706.468L1027.76 702.777L997.258 691.797Z" fill="#70553B"/>
    <path d="M925.102 740.584L930.77 763.717L940.666 751.117L925.102 740.584Z" fill="#845935"/>
    <path d="M893.971 716.461H908.728L912.507 697.289L893.971 716.461Z" fill="#765B30"/>
    <path d="M895.861 747.065L907.289 757.416L909.536 730.322L895.861 747.065Z" fill="#7A5D34"/>
    <path d="M871.657 752.194L875.255 730.32L866.078 715.379L871.657 752.194Z" fill="#B79B70"/>
    <path d="M907.286 757.416L917.541 764.796L925.098 740.582L907.286 757.416Z" fill="#D6A670"/>
    <path d="M917.544 764.798L930.769 763.717L925.101 740.584L917.544 764.798Z" fill="#B2945F"/>
    <path d="M871.658 752.196L878.045 764.168L892.98 747.064L871.658 752.196Z" fill="#B68749"/>
    <path d="M892.982 747.065L875.259 730.322L871.661 752.196L892.982 747.065Z" fill="#D29A4F"/>
    <path d="M875.256 730.321L890.462 717.448L866.081 715.377L875.256 730.321Z" fill="#CB9E5C"/>
    <path d="M894.599 748.415L892.979 747.064L878.045 764.168L894.599 767.949V748.415Z" fill="#AE7B41"/>
    <path d="M895.861 747.064L894.602 748.415V767.949L907.289 757.416L895.861 747.064Z" fill="#875430"/>
    <path d="M891.721 717.632L890.462 717.451L875.255 730.324L892.979 747.067L894.599 748.418L894.418 745.896L891.721 717.632Z" fill="#BD8946"/>
    <path d="M892.982 717.631H892.894H891.724L894.422 745.895L895.861 747.066L909.536 730.323L892.982 717.631Z" fill="#8A613B"/>
    <path d="M891.632 716.64L892.082 716.37L881.196 697.287L866.081 715.381L890.462 717.452L891.632 716.64Z" fill="#AC823E"/>
    <path d="M925.102 740.585L909.537 730.322L907.289 757.416L925.102 740.585Z" fill="#AC8666"/>
    <path d="M921.503 716.461L936.53 730.324L944.718 717.631L921.503 716.461Z" fill="#957346"/>
    <path d="M925.102 740.585L936.526 730.322L921.5 716.459L925.102 740.585Z" fill="#A87B45"/>
    <path d="M936.526 730.322L925.102 740.585L940.666 751.118L936.526 730.322Z" fill="#795629"/>
    <path d="M921.503 716.461L930.592 707.371L912.507 697.289L921.503 716.461Z" fill="#CCA15E"/>
    <path d="M930.589 707.369L921.5 716.459L944.712 717.629L930.589 707.369Z" fill="#87663B"/>
    <path d="M909.536 730.322L908.728 716.459H893.971L892.982 717.629L909.536 730.322Z" fill="#78592D"/>
    <path d="M921.504 716.461L909.537 730.324L925.102 740.587L921.504 716.461Z" fill="#D3A969"/>
    <path d="M921.503 716.461H908.728L909.536 730.324L921.503 716.461Z" fill="#BD9E68"/>
    <path d="M908.725 716.461H921.501L912.504 697.289L908.725 716.461Z" fill="#D1B47E"/>
    <path d="M940.666 751.114L944.715 717.629L936.526 730.321L940.666 751.114Z" fill="#785C38"/>
    <path d="M1010.93 734.283L1006.89 751.114L1025.69 738.514L1010.93 734.283Z" fill="#B59750"/>
    <path d="M944.715 717.631L953.353 704.58L930.589 707.371L944.715 717.631Z" fill="#79552C"/>
    <path d="M1009.22 706.467L1010.93 734.281L1025.68 722.128L1009.22 706.467Z" fill="#A98558"/>
    <path d="M1010.93 734.283L991.321 738.514L1006.89 751.114L1010.93 734.283Z" fill="#E0A85D"/>
    <path d="M991.318 738.512L1010.93 734.281L985.288 715.379L991.318 738.512Z" fill="#D8A35D"/>
    <path d="M1009.22 706.467L985.291 715.379L1010.93 734.281L1009.22 706.467Z" fill="#DAA456"/>
    <path d="M848.805 609.706L864.189 617.717L866.887 598.184L848.805 609.706Z" fill="#C8B388"/>
    <path d="M783.577 534.905L812.368 530.674V516.723L783.577 534.905Z" fill="#6B5A40"/>
    <path d="M864.192 617.716L860.594 627.437L876.34 616.096L864.192 617.716Z" fill="#D7BC90"/>
    <path d="M860.591 627.439L864.189 617.718L848.805 609.707L860.591 627.439Z" fill="#CFAF7B"/>
    <path d="M839.358 624.74L860.591 627.439L848.805 609.707L839.358 624.74Z" fill="#A4874C"/>
    <path d="M860.591 627.438L849.885 640.488L868.96 650.12L860.591 627.438Z" fill="#C49157"/>
    <path d="M849.886 640.492L860.591 627.441L839.358 624.742L849.886 640.492Z" fill="#C59A68"/>
    <path d="M755.687 527.256L742.82 544.357L755.687 537.966V527.256Z" fill="#5A5536"/>
    <path d="M742.82 544.357L755.687 527.257L730.045 521.855L742.82 544.357Z" fill="#745341"/>
    <path d="M755.687 527.255L783.577 534.905L755.687 516.723V527.255Z" fill="#896642"/>
    <path d="M755.687 537.966L783.577 534.906L755.687 527.256V537.966Z" fill="#5A4925"/>
    <path d="M831.712 530.676H857.893V507.904L831.712 530.676Z" fill="#815139"/>
    <path d="M812.368 530.674H831.711L812.368 516.723V530.674Z" fill="#544527"/>
    <path d="M934.637 533.195L964.867 532.387L953.35 503.672L934.637 533.195Z" fill="#A17338"/>
    <path d="M992.04 594.854V637.339L1017.86 630.768L992.04 594.854Z" fill="#E4B263"/>
    <path d="M876.336 616.096L866.89 598.184L864.192 617.717L876.336 616.096Z" fill="#C5AB6E"/>
    <path d="M945.523 625.91L919.611 609.707L930.589 637.34L945.523 625.91Z" fill="#9A663B"/>
    <path d="M945.523 625.909L946.962 587.023L919.611 609.706L945.523 625.909Z" fill="#BF8549"/>
    <path d="M992.04 652.01L1009.23 678.742L1021.46 654.081L992.04 652.01Z" fill="#CC8E42"/>
    <path d="M959.021 636.619L962.08 671.813L978.545 654.081L959.021 636.619Z" fill="#815536"/>
    <path d="M962.08 671.813L959.021 636.619L937.699 659.032L962.08 671.813Z" fill="#AB7F4C"/>
    <path d="M985.291 678.746H1009.22L992.037 652.014L985.291 678.746Z" fill="#CA9C5C"/>
    <path d="M1009.22 678.746L997.255 691.797L1027.75 702.78L1009.22 678.746Z" fill="#6D5136"/>
    <path d="M997.258 691.797L1009.23 678.746H985.294L997.258 691.797Z" fill="#795938"/>
    <path d="M997.258 691.797L985.203 696.659L1009.23 706.471L997.258 691.797Z" fill="#855A32"/>
    <path d="M983.313 697.288L985.202 696.657L997.258 691.795L985.291 678.744L983.313 697.288Z" fill="#A87B45"/>
    <path d="M985.202 696.66L983.313 697.291L985.291 715.385L1009.22 706.473L985.202 696.66Z" fill="#A06D3B"/>
    <path d="M957.49 690.718L943.456 688.377L953.353 704.58L957.49 690.718Z" fill="#795D41"/>
    <path d="M942.736 687.208L943.456 688.378L957.49 690.719L962.08 671.816L942.736 687.208Z" fill="#856142"/>
    <path d="M943.456 688.378L942.106 688.197L930.589 707.369L953.353 704.578L943.456 688.378Z" fill="#997234"/>
    <path d="M942.106 688.198L941.567 688.017V687.566L912.507 697.287L930.592 707.369L942.106 688.198Z" fill="#C89E43"/>
    <path d="M941.294 685.858L942.733 687.117V687.206L962.077 671.814L937.696 659.033L941.294 685.858Z" fill="#875F32"/>
    <path d="M959.021 636.62L945.526 625.91L930.592 637.34L959.021 636.62Z" fill="#C59D59"/>
    <path d="M945.523 625.907L959.018 636.618L961.269 612.854L945.523 625.907Z" fill="#C89661"/>
    <path d="M1000.77 642.201L992.04 652.011L1021.46 654.082L1000.77 642.201Z" fill="#B08446"/>
    <path d="M992.04 637.34L1000.77 642.202L1017.86 630.771L992.04 637.34Z" fill="#8A6E47"/>
    <path d="M978.542 654.081L992.037 637.339L959.018 636.619L978.542 654.081Z" fill="#846049"/>
    <path d="M912.504 697.287H881.193L892.079 716.37L892.26 716.459H893.968L912.504 697.287Z" fill="#7B5936"/>
    <path d="M909.536 645.262L886.233 652.014L916.105 662.997L909.536 645.262Z" fill="#705333"/>
    <path d="M895.23 619.25L909.537 645.263L919.614 609.707L895.23 619.25Z" fill="#C29449"/>
    <path d="M937.696 659.033L916.102 662.994L941.294 685.858L937.696 659.033Z" fill="#D4A059"/>
    <path d="M912.504 697.288L916.102 662.994L888.573 671.814L912.504 697.288Z" fill="#855C33"/>
    <path d="M916.105 662.994L912.507 697.288L941.567 687.567L941.297 685.858L916.105 662.994Z" fill="#D1A761"/>
    <path d="M866.89 673.526L888.573 671.816L916.105 662.996L886.233 652.013L887.314 671.816L868.96 650.123L866.89 673.526Z" fill="#8C6C42"/>
    <path d="M888.573 671.812L881.196 697.286H912.507L888.573 671.812Z" fill="#8F653C"/>
    <path d="M866.89 673.526L881.196 697.29L888.573 671.816L866.89 673.526Z" fill="#B79048"/>
    <path d="M881.196 697.288L866.89 673.523L865.451 697.288H881.196Z" fill="#C89660"/>
    <path d="M876.336 616.096L895.23 619.246L886.233 604.305L876.336 616.096Z" fill="#CCAB68"/>
    <path d="M877.595 638.778L876.336 616.096L860.591 627.437L877.595 638.778Z" fill="#DDB974"/>
    <path d="M868.96 650.124L877.598 638.783L860.594 627.441L868.96 650.124Z" fill="#CBAC65"/>
    <path d="M886.233 652.011L868.959 650.121L887.314 671.814L886.233 652.011Z" fill="#B48B52"/>
    <path d="M868.959 650.125L886.233 652.015L877.595 638.783L868.959 650.125Z" fill="#C3A66D"/>
    <path d="M877.595 638.778L895.23 619.245L876.336 616.096L877.595 638.778Z" fill="#D4B167"/>
    <path d="M886.234 652.011L895.23 619.246L877.595 638.779L886.234 652.011Z" fill="#CEAB7C"/>
    <path d="M895.23 619.25L886.233 652.015L909.536 645.263L895.23 619.25Z" fill="#C89559"/>
    <path d="M937.696 659.033L930.589 637.34L916.105 662.994L937.696 659.033Z" fill="#BB9550"/>
    <path d="M930.589 637.339L937.696 659.032L959.018 636.619L930.589 637.339Z" fill="#DAB263"/>
    <path d="M909.537 645.263L930.589 637.34L919.611 609.707L909.537 645.263Z" fill="#AF7639"/>
    <path d="M930.589 637.34L909.537 645.262L916.105 662.994L930.589 637.34Z" fill="#745F3F"/>
    <path d="M923.393 566.592L919.614 609.708L946.965 587.026L923.393 566.592Z" fill="#D9A756"/>
    <path d="M919.611 609.706L899.637 598.996L895.227 619.249L919.611 609.706Z" fill="#D9B168"/>
    <path d="M919.611 609.707L905.397 578.201L899.64 598.994L919.611 609.707Z" fill="#EAC48F"/>
    <path d="M905.396 578.203L919.611 609.708L923.39 566.592L905.396 578.203Z" fill="#E3C26C"/>
    <path d="M892.082 582.792L899.639 598.996L905.396 578.203L892.082 582.792Z" fill="#DEBB89"/>
    <path d="M886.233 604.305L866.89 598.184L876.336 616.096L886.233 604.305Z" fill="#D1B269"/>
    <path d="M899.64 598.996L886.233 604.305L895.23 619.246L899.64 598.996Z" fill="#DCBC70"/>
    <path d="M891.632 581.984L892.082 582.793L905.397 578.203L899.64 567.852L891.632 581.984Z" fill="#BDAB87"/>
    <path d="M892.082 582.793L891.001 583.063L886.233 604.305L899.64 598.996L892.082 582.793Z" fill="#CBAC78"/>
    <path d="M891.001 583.062L891.632 581.98L866.89 598.184L886.233 604.305L891.001 583.062Z" fill="#D4B487"/>
    <path d="M911.876 554.89L934.64 533.197L916.105 515.734L911.876 554.89Z" fill="#976740"/>
    <path d="M934.637 533.195L923.39 566.591L945.523 556.328L934.637 533.195Z" fill="#926B3E"/>
    <path d="M923.393 566.591L911.876 554.889L905.399 578.202L923.393 566.591Z" fill="#886245"/>
    <path d="M911.876 554.888L923.393 566.591L934.64 533.195L911.876 554.888Z" fill="#875E33"/>
    <path d="M911.876 554.889L911.068 554.258L899.64 567.851L905.397 578.203L911.876 554.889Z" fill="#9C886B"/>
    <path d="M911.065 554.259L911.873 554.89L916.102 515.734L887.312 534.906L911.065 554.259Z" fill="#C18045"/>
    <path d="M1003.38 549.398L992.04 594.856L1025.06 588.554L1003.38 549.398Z" fill="#895B36"/>
    <path d="M946.965 587.024L945.526 556.33L923.393 566.593L946.965 587.024Z" fill="#D9C491"/>
    <path d="M983.313 601.693L962.08 614.385L992.04 637.338L983.313 601.693ZM571.425 587.472L546.594 586.391L559.011 611.052L571.425 587.472Z" fill="#906136"/>
    <path d="M959.021 545.618L978.545 571.272L991.59 530.227L959.021 545.618Z" fill="#ECD79B"/>
    <path d="M946.965 587.024L978.545 571.271L945.526 556.33L946.965 587.024Z" fill="#EAD58F"/>
    <path d="M964.867 532.388L991.587 530.228L978.542 515.737L964.867 532.388ZM964.867 532.388L959.018 545.619L991.587 530.228L964.867 532.388ZM1035.13 523.745L1015.16 507.453L991.587 530.228L1035.13 523.745Z" fill="#F3DDAF"/>
    <path d="M992.04 594.854L983.313 601.694L992.04 637.339V594.854Z" fill="#D2AA78"/>
    <path d="M983.313 601.694L978.545 571.27L946.965 587.022L983.313 601.694Z" fill="#B48044"/>
    <path d="M992.04 594.853L978.545 571.27L983.313 601.694L992.04 594.853Z" fill="#885B2F"/>
    <path d="M978.542 571.27L992.037 594.854L1003.37 549.396L978.542 571.27Z" fill="#9D6B37"/>
    <path d="M962.08 614.388L961.272 612.859L959.021 636.623L992.04 637.343L962.08 614.388Z" fill="#956C40"/>
    <path d="M946.965 587.023L961.272 612.859L962.08 614.387L983.313 601.695L946.965 587.023Z" fill="#83593B"/>
    <path d="M961.269 612.859L946.962 587.023L945.523 625.909L961.269 612.859Z" fill="#9F6C43"/>
    <path d="M959.021 545.618L964.87 532.387L934.64 533.196L959.021 545.618Z" fill="#C49468"/>
    <path d="M945.523 556.328L959.018 545.618L934.637 533.195L945.523 556.328Z" fill="#A47D4F"/>
    <path d="M959.021 545.619L945.526 556.329L978.545 571.27L959.021 545.619Z" fill="#EDD99E"/>
    <path d="M1003.38 549.398V549.218L991.59 530.227L978.545 571.272L1003.38 549.398Z" fill="#E7C185"/>
    <path d="M1003.55 549.217L1003.37 549.398L1025.06 588.553L1052.14 550.029L1003.55 549.217Z" fill="#8C5B39"/>
    <path d="M1004.18 548.589L1003.55 549.22L1052.14 550.028L1035.13 523.746L1004.18 548.589Z" fill="#DBB264"/>
    <path d="M1003.38 549.22L1004.18 548.589L1035.13 523.746L991.587 530.229L1003.38 549.22Z" fill="#EDCA81"/>
    <path d="M894.599 501.871L857.89 507.903L887.311 534.906L894.599 501.871Z" fill="#C58D5C"/>
    <path d="M953.353 503.672L916.105 515.733L934.64 533.195L953.353 503.672Z" fill="#EFD194"/>
    <path d="M991.59 503.672L978.545 515.733L991.59 530.224V503.672Z" fill="#D5C398"/>
    <path d="M983.313 444.355L991.59 503.672L1038.82 474.688L983.313 444.355Z" fill="#E2BA6F"/>
    <path d="M953.353 503.672L983.313 444.355L937.699 464.158L953.353 503.672Z" fill="#ECD195"/>
    <path d="M983.313 444.355L953.353 503.672H991.59L983.313 444.355Z" fill="#ECD693"/>
    <path d="M953.353 503.672L978.546 515.733L991.59 503.672H953.353Z" fill="#96613C"/>
    <path d="M978.542 515.733L953.35 503.672L964.867 532.387L978.542 515.733Z" fill="#8B633B"/>
    <path d="M894.599 501.871L879.935 477.387L857.893 507.9L894.599 501.871Z" fill="#DDB366"/>
    <path d="M937.696 464.156L916.102 515.734L953.35 503.673L937.696 464.156Z" fill="#E9C174"/>
    <path d="M901.529 467.488L916.105 515.736L937.699 464.158L901.529 467.488Z" fill="#ECCD82"/>
    <path d="M916.105 515.734L894.602 501.871L887.314 534.906L916.105 515.734Z" fill="#E3B97B"/>
    <path d="M901.529 467.488L894.602 501.874L916.105 515.736L901.529 467.488Z" fill="#EECE8E"/>
    <path d="M894.599 501.87L901.526 467.484L879.931 477.386L894.599 501.87Z" fill="#E7C485"/>
    <path d="M812.368 516.723L783.577 503.672V534.905L812.368 516.723Z" fill="#73583A"/>
    <path d="M812.007 514.475L809.667 501.875L783.574 503.676L812.365 516.727L812.007 514.475Z" fill="#7B5D3B"/>
    <path d="M853.665 473.879L857.893 507.903L879.935 477.39L853.665 473.879Z" fill="#DDB068"/>
    <path d="M809.667 501.872V473.877L783.574 477.388L809.667 501.872Z" fill="#DBB264"/>
    <path d="M809.667 501.872L853.664 473.877H809.667V501.872Z" fill="#DDAE71"/>
    <path d="M809.667 501.871L857.893 507.903L853.664 473.879L809.667 501.871Z" fill="#E0B772"/>
    <path d="M857.893 507.904L812.006 514.476L812.368 516.727L831.711 530.679L857.893 507.904Z" fill="#8B6742"/>
    <path d="M812.007 514.475L857.893 507.903L809.667 501.871L812.007 514.475ZM1370.64 581.352L1329.43 511.953L1302.53 570.011L1370.64 581.352Z" fill="#9A693C"/>
    <path d="M783.577 477.391V503.673L809.67 501.872L783.577 477.391Z" fill="#E4B46F"/>
    <path d="M783.577 503.672L755.687 516.723L783.577 534.905V503.672Z" fill="#95633B"/>
    <path d="M783.577 503.671L767.832 489.631L755.687 516.725L783.577 503.671Z" fill="#E7BB79"/>
    <path d="M767.832 489.633L783.577 503.673V477.391L767.832 489.633Z" fill="#E3BE83"/>
    <path d="M755.687 516.723L730.045 521.854L755.687 527.255V516.723Z" fill="#8E6240"/>
    <path d="M730.045 521.855L724.288 498.271L715.291 504.932L730.045 521.855Z" fill="#DFC788"/>
    <path d="M755.687 516.723L724.288 498.271L730.045 521.855L755.687 516.723Z" fill="#EAC581"/>
    <path d="M755.687 516.722L751.458 492.6L724.288 498.27L755.687 516.722Z" fill="#E3BA74"/>
    <path d="M751.458 492.601L755.687 516.723L767.832 489.629L751.458 492.601Z" fill="#DBB677"/>
    <path d="M1169.28 511.052L1113.14 493.051L1105.94 530.227L1169.28 511.052Z" fill="#A6703B"/>
    <path d="M1217.6 459.385L1213.37 426.531L1151.56 467.485L1217.6 459.385Z" fill="#E6BB6C"/>
    <path d="M1279.86 501.6L1223.26 496.561L1231.9 556.328L1279.86 501.6Z" fill="#8E6638"/>
    <path d="M1250.62 433.191L1279.86 501.601L1337.08 453.803L1250.62 433.191Z" fill="#D49F4A"/>
    <path d="M1250.62 433.191L1217.6 459.385L1279.86 501.601L1250.62 433.191Z" fill="#C98F43"/>
    <path d="M1217.6 459.385L1250.62 433.191L1213.37 426.531L1217.6 459.385Z" fill="#D09442"/>
    <path d="M1169.28 511.052L1217.6 459.385L1151.56 467.485L1169.28 511.052Z" fill="#AC783D"/>
    <path d="M1223.26 496.561L1169.28 511.051L1191.32 545.617L1223.26 496.561Z" fill="#A2733E"/>
    <path d="M1223.26 496.562L1217.6 459.389L1169.28 511.056L1223.26 496.562Z" fill="#C98F46"/>
    <path d="M1217.6 459.385L1223.26 496.558L1279.86 501.598L1217.6 459.385Z" fill="#D29B49"/>
    <path d="M1213.37 426.531L1169.28 390.348L1151.56 467.488L1213.37 426.531Z" fill="#F1DC9A"/>
    <path d="M1213.37 426.533L1226.41 383.238L1169.28 390.349L1213.37 426.533Z" fill="#EFE4B2"/>
    <path d="M1226.41 383.238L1213.37 426.533L1250.62 433.193L1226.41 383.238Z" fill="#F0E5AE"/>
    <path d="M1250.62 433.192L1292.45 359.832L1226.41 383.235L1250.62 433.192Z" fill="#F5EAB6"/>
    <path d="M1292.45 359.832L1250.62 433.192L1337.08 453.804L1292.45 359.832Z" fill="#EEDD9C"/>
    <path d="M1038.82 474.688L1017.86 430.312L983.313 444.353L1038.82 474.688Z" fill="#F1D698"/>
    <path d="M1133.65 406.909L1151.56 467.488L1169.28 390.348L1133.65 406.909Z" fill="#F5E5B0"/>
    <path d="M1082.37 469.648L1105.31 408.26L1069.14 413.299L1082.37 469.648Z" fill="#F4E0A9"/>
    <path d="M1105.31 408.26L1082.37 469.648L1129.52 462.718L1105.31 408.26Z" fill="#E9D294"/>
    <path d="M1113.14 493.051L1065.01 506.644L1105.94 530.227L1113.14 493.051Z" fill="#E6B86E"/>
    <path d="M1151.56 467.488L1113.14 493.051L1169.28 511.052L1151.56 467.488Z" fill="#9A6838"/>
    <path d="M1113.14 493.052L1129.51 462.717L1082.37 469.647L1113.14 493.052Z" fill="#E2AC63"/>
    <path d="M1129.51 462.715L1151.55 467.485L1133.65 406.906L1129.51 462.715Z" fill="#EFDA9C"/>
    <path d="M1151.56 467.489L1129.52 462.719L1113.14 493.054L1151.56 467.489Z" fill="#BE8950"/>
    <path d="M1038.82 474.689L1082.37 469.649L1035.13 428.873L1038.82 474.689Z" fill="#F1E6AF"/>
    <path d="M1082.37 469.648L1065 506.644L1113.14 493.051L1082.37 469.648Z" fill="#F2D9A0"/>
    <path d="M1038.82 474.687L1065.01 506.64L1082.37 469.645L1038.82 474.687Z" fill="#EEE0AE"/>
    <path d="M1065.01 506.641L1035.13 523.745L1052.14 550.027L1065.01 506.641Z" fill="#DCA75E"/>
    <path d="M1038.82 474.688L1035.13 523.744L1065.01 506.641L1038.82 474.688Z" fill="#F0D396"/>
    <path d="M1038.82 474.688L1015.16 507.452L1035.14 523.744L1038.82 474.688Z" fill="#EDDBA1"/>
    <path d="M1015.16 507.452L1038.82 474.688L991.59 503.672L1015.16 507.452Z" fill="#E5C581"/>
    <path d="M1069.14 413.299L1035.13 428.871L1082.37 469.647L1069.14 413.299Z" fill="#F5E6AC"/>
    <path d="M1035.13 428.873L1017.86 430.313L1038.82 474.689L1035.13 428.873Z" fill="#F2DFA9"/>
    <path d="M1133.65 406.91L1105.31 408.261L1129.52 462.719L1133.65 406.91Z" fill="#EFD398"/>
    <path d="M1361.19 406.91L1337.08 453.807L1393.13 485.583L1361.19 406.91Z" fill="#EDCB87"/>
    <path d="M1337.08 453.807L1361.19 406.91L1292.45 359.832L1337.08 453.807Z" fill="#F1D78B"/>
    <path d="M1377.2 520.145L1329.43 511.953L1370.63 581.352L1377.2 520.145Z" fill="#97683C"/>
    <path d="M1377.2 520.145L1393.13 485.582L1329.43 511.956L1377.2 520.145Z" fill="#CB954E"/>
    <path d="M1393.13 485.58L1415.08 478.019V433.193L1361.19 406.91L1393.13 485.58Z" fill="#EFD08D"/>
    <path d="M1329.43 511.953L1337.08 453.807L1279.86 501.601L1329.43 511.953Z" fill="#E2B05A"/>
    <path d="M1337.08 453.807L1329.43 511.953L1393.13 485.579L1337.08 453.807Z" fill="#E7BB6A"/>
    <path d="M1366.32 356.233L1361.19 406.91L1401.59 345.703L1366.32 356.233Z" fill="#EDCE88"/>
    <path d="M1361.19 406.91L1366.32 356.232L1292.45 359.832L1361.19 406.91Z" fill="#F1D693"/>
    <path d="M1415.08 433.192V403.398L1361.19 406.909L1415.08 433.192Z" fill="#F0D89C"/>
    <path d="M1415.08 403.398V356.232L1401.59 345.699L1361.19 406.906L1415.08 403.398Z" fill="#F0D391"/>
    <path d="M-26.9678 600.436L37.0927 605.117L15.4983 507.904L-26.9678 600.436Z" fill="#845E3B"/>
    <path d="M-26.9678 600.436L-20.9384 641.3L37.0927 605.117L-26.9678 600.436Z" fill="#755B40"/>
    <path d="M-57.2893 532.388L-26.9678 600.436L15.4983 507.904L-57.2893 532.388Z" fill="#94663D"/>
    <path d="M37.0898 605.116L86.1243 557.591L15.4985 507.903L37.0898 605.116ZM484.153 534.905L517.803 527.525L494.951 496.381L484.153 534.905Z" fill="#695136"/>
    <path d="M15.4983 507.905L-24.7201 430.133L-57.2893 532.389L15.4983 507.905Z" fill="#CD9243"/>
    <path d="M116.804 346.781L113.656 387.015L154.952 370.812L116.804 346.781Z" fill="#EED199"/>
    <path d="M19.2772 410.779L15.4985 458.488L65.3414 410.782H19.2772V410.779Z" fill="#A5713E"/>
    <path d="M15.4983 458.489L19.277 410.783L-24.717 430.136L15.4983 458.489Z" fill="#C7874A"/>
    <path d="M37.0896 375.584L65.3411 410.778L81.5369 344.078L37.0896 375.584Z" fill="#D1A064"/>
    <path d="M113.656 387.018L126.25 437.514L172.315 425.453L113.656 387.018Z" fill="#C18A4A"/>
    <path d="M73.5296 464.156L65.3414 410.779L15.4985 458.488L73.5296 464.156Z" fill="#99653E"/>
    <path d="M73.5296 506.641L15.4985 507.903L86.1243 557.591L73.5296 506.641Z" fill="#715438"/>
    <path d="M73.5296 506.642V464.156L15.4985 507.904L73.5296 506.642Z" fill="#8E6239"/>
    <path d="M73.5295 506.642L113.656 521.856L73.5295 464.156V506.642Z" fill="#865E3B"/>
    <path d="M113.656 521.854L73.5295 506.641L86.1242 557.588L113.656 521.854Z" fill="#72533A"/>
    <path d="M73.5293 464.156L126.251 437.512L65.3411 410.779L73.5293 464.156Z" fill="#97643C"/>
    <path d="M126.25 437.514L113.656 521.854L162.69 493.05L126.25 437.514Z" fill="#785B3D"/>
    <path d="M113.656 521.854L126.251 437.514L73.5295 464.158L113.656 521.854Z" fill="#88613F"/>
    <path d="M15.4985 458.488V507.904L73.5296 464.159L15.4985 458.488Z" fill="#8D623D"/>
    <path d="M15.4982 507.903V458.488L-24.7202 430.135L15.4982 507.903Z" fill="#B87E40"/>
    <path d="M37.0896 375.586L19.2739 410.78H65.338L37.0896 375.586Z" fill="#D5A25E"/>
    <path d="M19.277 410.78L37.0927 375.586L-26.9678 391.967L19.277 410.78Z" fill="#E4B57C"/>
    <path d="M113.656 387.018L65.3411 410.782L126.251 437.514L113.656 387.018Z" fill="#A46E3C"/>
    <path d="M65.3411 410.779L113.656 387.015L81.5368 344.082L65.3411 410.779Z" fill="#DBAB6A"/>
    <path d="M-26.9678 391.969L-24.7201 430.135L19.2739 410.782L-26.9678 391.969Z" fill="#ECC889"/>
    <path d="M116.804 346.781L81.5369 344.082L113.656 387.018L116.804 346.781Z" fill="#EBCD80"/>
    <path d="M135.789 324.098L116.807 346.78L154.955 370.814L135.789 324.098Z" fill="#E4B76D"/>
    <path d="M135.789 324.098L81.5369 344.081L116.807 346.78L135.789 324.098Z" fill="#D5B48B"/>
    <path d="M458.152 514.025L425.941 534.91H463.19L458.152 514.025Z" fill="#72573B"/>
    <path d="M458.152 514.025L423.155 514.206L425.944 534.91L458.152 514.025Z" fill="#765941"/>
    <path d="M559.011 611.056L572.686 630.77L589.06 605.297L559.011 611.056Z" fill="#B27135"/>
    <path d="M440.698 634.189L429.901 609.797L418.745 641.3L440.698 634.189Z" fill="#B2894B"/>
    <path d="M552.354 639.14L559.011 636.261V611.057L552.354 639.14Z" fill="#7F674C"/>
    <path d="M530.848 620.869L552.35 639.14L559.008 611.057L530.848 620.869Z" fill="#836835"/>
    <path d="M460.581 634.19L482.714 627.438L458.783 607.004L460.581 634.19Z" fill="#9F7B45"/>
    <path d="M429.901 646.79L440.698 634.189L418.745 641.3L429.901 646.79Z" fill="#977D5C"/>
    <path d="M440.698 634.189L445.735 620.869L429.901 609.797L440.698 634.189Z" fill="#927846"/>
    <path d="M445.738 620.869L460.583 634.189L458.783 607.006L445.738 620.869Z" fill="#927556"/>
    <path d="M445.738 572.352L463.192 534.906H425.944L445.738 572.352Z" fill="#795F3D"/>
    <path d="M445.738 572.352L476.868 581.353L463.192 534.906L445.738 572.352Z" fill="#6F5C3A"/>
    <path d="M491.352 608.446L458.783 607.006L482.714 627.44L491.352 608.446Z" fill="#947047"/>
    <path d="M491.352 608.446L476.868 581.352L458.783 607.006L491.352 608.446Z" fill="#8B6F4C"/>
    <path d="M445.738 572.352L458.783 607.007L476.868 581.352L445.738 572.352Z" fill="#9E713C"/>
    <path d="M458.783 607.006L429.904 609.797L445.738 620.869L458.783 607.006Z" fill="#83643F"/>
    <path d="M445.738 572.352L429.901 609.798L458.78 607.007L445.738 572.352Z" fill="#926C44"/>
    <path d="M429.901 609.798L445.735 572.352L419.823 602.776L429.901 609.798Z" fill="#A88044"/>
    <path d="M546.594 586.395L530.848 556.332L529.409 590.806L546.594 586.395Z" fill="#5F4D33"/>
    <path d="M530.848 556.329L552.35 553.627L538.225 511.322L530.848 556.329Z" fill="#7D5B38"/>
    <path d="M546.594 586.394L552.35 553.629L530.848 556.331L546.594 586.394Z" fill="#705335"/>
    <path d="M552.354 553.629L571.428 587.475L587.893 571.272L552.354 553.629Z" fill="#755638"/>
    <path d="M571.425 587.473L559.008 611.056L589.057 605.296L571.425 587.473Z" fill="#845F39"/>
    <path d="M559.011 611.056L546.594 586.395L530.848 620.869L559.011 611.056Z" fill="#6F5235"/>
    <path d="M546.594 586.394L571.425 587.475L552.351 553.629L546.594 586.394Z" fill="#8F633C"/>
    <path d="M529.409 590.803V590.984L530.848 620.869L546.594 586.395L529.409 590.803Z" fill="#695539"/>
    <path d="M528.509 590.985L529.409 590.804L530.848 556.33L514.025 576.764L528.509 590.985Z" fill="#6F563E"/>
    <path d="M517.803 527.525L530.848 556.329L538.225 511.322L517.803 527.525Z" fill="#7F5D3A"/>
    <path d="M530.848 556.329L517.803 527.525L484.153 534.906L530.848 556.329Z" fill="#725131"/>
    <path d="M530.848 556.329L507.367 553.627L514.025 576.76L530.848 556.329Z" fill="#766149"/>
    <path d="M507.367 553.632L530.848 556.334L484.153 534.91L507.367 553.632Z" fill="#7E694E"/>
    <path d="M552.354 553.632L573.945 543.28L571.425 522.037L552.354 553.632Z" fill="#625338"/>
    <path d="M573.945 543.279L552.354 553.631L587.893 571.274L573.945 543.279Z" fill="#6C5D42"/>
    <path d="M600.038 630.77L589.06 605.297L572.686 630.77H600.038Z" fill="#8D7142"/>
    <path d="M593.469 640.492L600.038 630.771H572.686L593.469 640.492Z" fill="#B1946F"/>
    <path d="M600.038 532.388L628.378 541.389L609.935 511.326L600.038 532.388Z" fill="#D29446"/>
    <path d="M589.06 605.297L587.89 571.273L571.425 587.477L589.06 605.297Z" fill="#8C6449"/>
    <path d="M628.378 541.386L640.434 534.904L636.655 520.141L628.378 541.386Z" fill="#886249"/>
    <path d="M640.434 534.906L628.378 541.389L650.331 545.35L640.434 534.906Z" fill="#957247"/>
    <path d="M628.378 541.387L645.293 549.217L650.331 545.348L628.378 541.387Z" fill="#A07149"/>
    <path d="M628.378 541.387L642.504 565.96L645.293 549.217L628.378 541.387Z" fill="#AA6C3E"/>
    <path d="M611.824 549.218L628.378 541.387L600.038 532.387L611.824 549.218Z" fill="#C58849"/>
    <path d="M628.378 541.387L611.824 549.217L642.504 565.96L628.378 541.387Z" fill="#B77B47"/>
    <path d="M660.858 557.588L650.331 545.346L645.293 549.215L642.504 565.957L660.858 557.588Z" fill="#6E5F3D"/>
    <path d="M257.97 534.905L292.159 536.795L283.971 503.672L257.97 534.905Z" fill="#BE885A"/>
    <path d="M333.455 545.349L373.943 561.822L384.109 501.785L333.455 545.349Z" fill="#C7964A"/>
    <path d="M409.749 615.376L418.745 641.3L429.901 609.797L409.749 615.376Z" fill="#AF8355"/>
    <path d="M408.04 561.818L409.749 591.703L445.738 572.351L408.04 561.818Z" fill="#C88B42"/>
    <path d="M373.94 561.818L409.749 591.703L408.04 561.818H373.94Z" fill="#C79A5A"/>
    <path d="M373.94 561.819L405.339 526.444L384.106 501.779L373.94 561.819Z" fill="#9D713D"/>
    <path d="M409.749 591.704L419.826 602.776L445.738 572.352L409.749 591.704Z" fill="#BA924B"/>
    <path d="M419.826 602.775L409.749 615.376L429.901 609.794L419.826 602.775Z" fill="#8C7447"/>
    <path d="M425.945 534.906L408.04 561.82L445.738 572.352L425.945 534.906Z" fill="#8F6B3B"/>
    <path d="M408.04 561.818L405.339 526.443L373.94 561.818H408.04Z" fill="#BD924F"/>
    <path d="M405.339 526.443L408.04 561.818L425.944 534.905L405.339 526.443Z" fill="#796644"/>
    <path d="M243.032 331.027L283.97 379.003L300.166 347.589L243.032 331.027Z" fill="#C18E4E"/>
    <path d="M238.354 366.945L283.967 379.006L243.032 331.027L238.354 366.945Z" fill="#D3944B"/>
    <path d="M189.592 358.753L192.289 324.098H135.789L189.592 358.753Z" fill="#D3A254"/>
    <path d="M283.97 503.672L223.419 511.322L257.97 534.905L283.97 503.672Z" fill="#BF864A"/>
    <path d="M405.339 430.131L423.151 452.363L434.399 420.41L405.339 430.131Z" fill="#D6AC67"/>
    <path d="M384.106 501.782L338.492 500.342L333.455 545.349L384.106 501.782Z" fill="#CB924E"/>
    <path d="M350.187 438.954L405.339 430.134L354.685 413.303L350.187 438.954Z" fill="#C8924A"/>
    <path d="M350.187 438.955L390.402 473.429L405.336 430.135L350.187 438.955Z" fill="#986F42"/>
    <path d="M298.454 459.385L283.97 401.686L249.781 413.296L298.454 459.385Z" fill="#E8BC71"/>
    <path d="M423.155 466.496L409.749 493.048L454.285 487.558L423.155 466.496Z" fill="#66553A"/>
    <path d="M369.352 483.15L390.405 473.429L350.189 438.955L369.352 483.15Z" fill="#8D6444"/>
    <path d="M384.106 501.781L409.749 493.05L390.405 473.428L384.106 501.781Z" fill="#695630"/>
    <path d="M390.405 473.429L414.158 458.038L405.342 430.135L390.405 473.429Z" fill="#AC7E48"/>
    <path d="M409.749 493.05L423.155 514.204L454.285 487.561L409.749 493.05Z" fill="#745A42"/>
    <path d="M369.353 483.148L384.106 501.781L390.405 473.428L369.353 483.148Z" fill="#5F4337"/>
    <path d="M423.155 452.363V466.496L454.285 469.017L423.155 452.363Z" fill="#BC915A"/>
    <path d="M423.155 466.497L414.158 458.035L390.405 473.427L409.749 493.049L423.155 466.497Z" fill="#695240"/>
    <path d="M423.155 452.363L414.158 458.034L423.155 466.496V452.363Z" fill="#724F2E"/>
    <path d="M414.158 458.038L423.155 452.367L405.342 430.135L414.158 458.038Z" fill="#B68956"/>
    <path d="M283.97 503.673L298.455 459.386L217.571 456.414L283.97 503.673Z" fill="#E0B273"/>
    <path d="M350.186 438.955L338.489 499.984L369.35 483.153L350.186 438.955Z" fill="#865F44"/>
    <path d="M350.186 438.955L298.454 459.389L338.492 499.984L350.186 438.955Z" fill="#DEAF64"/>
    <path d="M298.454 459.386L350.186 438.952L317.437 431.391L298.454 459.386Z" fill="#C59A52"/>
    <path d="M338.223 500.343L336.153 500.162L283.97 503.673L292.158 536.796L338.223 500.343Z" fill="#CEA664"/>
    <path d="M338.492 499.982V500.343L384.106 501.783L369.353 483.15L338.492 499.982Z" fill="#775742"/>
    <path d="M338.492 500.342H338.223L292.158 536.795L333.455 545.346L338.492 500.342Z" fill="#E4B774"/>
    <path d="M336.153 500.161L338.492 499.98L298.454 459.385L283.97 503.672L336.153 500.161Z" fill="#EBC78C"/>
    <path d="M283.97 379.007L322.119 375.585L303.133 348.941L300.163 347.59L283.97 379.007Z" fill="#BD8A4C"/>
    <path d="M354.688 366.945V413.3L384.109 371.354L354.688 366.945Z" fill="#DDA954"/>
    <path d="M283.97 401.689V379.006L249.781 413.299L283.97 401.689Z" fill="#E6BA6E"/>
    <path d="M283.97 401.691L322.119 375.586L283.97 379.008V401.691Z" fill="#EDCD8A"/>
    <path d="M354.688 413.299L317.44 431.392L350.19 438.953L354.688 413.299Z" fill="#E2BD72"/>
    <path d="M317.44 431.395L354.688 413.302L322.119 375.586L317.44 431.395Z" fill="#EAC484"/>
    <path d="M283.97 401.691L317.44 431.395L322.119 375.586L283.97 401.691Z" fill="#EDCE8F"/>
    <path d="M317.44 431.394L283.97 401.689L298.454 459.389L317.44 431.394Z" fill="#DBAA61"/>
    <path d="M354.688 366.945L322.119 375.588L354.688 413.303V366.945Z" fill="#E0AF62"/>
    <path d="M322.116 358.752L344.788 351.461L300.163 347.592L303.133 348.943L322.116 358.752Z" fill="#917346"/>
    <path d="M322.116 375.583V358.752L303.13 348.939L322.116 375.583Z" fill="#BD9752"/>
    <path d="M322.116 358.754V375.585L344.788 351.463L322.116 358.754Z" fill="#B08047"/>
    <path d="M344.791 351.463L354.688 366.946L392.925 351.463H344.791Z" fill="#B68550"/>
    <path d="M354.688 366.946L344.791 351.463L322.119 375.585L354.688 366.946Z" fill="#AB7640"/>
    <path d="M428.642 370.814L417.576 378.556L442.318 383.776L428.642 370.814Z" fill="#A4753C"/>
    <path d="M392.925 351.463L428.642 370.815L434.399 362.804L392.925 351.463Z" fill="#A87C53"/>
    <path d="M428.642 370.815L392.925 351.463L417.579 378.557L428.642 370.815Z" fill="#A37B4D"/>
    <path d="M405.339 430.133L392.922 407.539L354.685 413.299L405.339 430.133Z" fill="#D9A75B"/>
    <path d="M392.925 407.541L405.342 430.135L434.402 420.414L392.925 407.541Z" fill="#E3BA73"/>
    <path d="M384.106 371.355L392.922 351.463L354.685 366.946L384.106 371.355Z" fill="#AE854B"/>
    <path d="M384.106 371.355L417.576 378.557L392.922 351.463L384.106 371.355Z" fill="#9E7C4B"/>
    <path d="M392.925 407.541L384.109 371.357L354.688 413.304L392.925 407.541Z" fill="#DAA75D"/>
    <path d="M417.575 378.555L392.922 407.539L434.399 420.409L417.575 378.555Z" fill="#C79851"/>
    <path d="M392.925 407.54L417.579 378.556L384.109 371.354L392.925 407.54Z" fill="#C09149"/>
    <path d="M189.591 453.806L172.318 425.453L126.254 437.514L189.591 453.806Z" fill="#87603C"/>
    <path d="M249.781 413.299L217.571 456.415L298.455 459.387L249.781 413.299Z" fill="#ECC887"/>
    <path d="M189.592 358.753L238.356 366.945L243.035 331.031L189.592 358.753Z" fill="#CB924F"/>
    <path d="M196.968 390.168L217.57 456.418L249.781 413.301L196.968 390.168Z" fill="#EBC687"/>
    <path d="M217.57 456.418L172.315 425.451L189.588 453.804L217.57 456.418Z" fill="#C0974E"/>
    <path d="M223.419 511.322L217.57 456.414L205.153 493.048L223.419 511.322Z" fill="#C99352"/>
    <path d="M217.571 456.418L223.419 511.326L283.97 503.674L217.571 456.418Z" fill="#D4A15F"/>
    <path d="M189.592 453.807L193.19 478.021L217.571 456.42L189.592 453.807Z" fill="#B5834D"/>
    <path d="M162.69 493.05L189.591 453.806L126.25 437.514L162.69 493.05Z" fill="#6E543A"/>
    <path d="M189.591 453.807L162.69 493.051L193.189 478.018L189.591 453.807Z" fill="#6A5943"/>
    <path d="M193.189 478.019L205.156 493.052L217.573 456.418L193.189 478.019Z" fill="#CF8F54"/>
    <path d="M154.952 370.814L189.592 358.753L135.789 324.098L154.952 370.814Z" fill="#E4B162"/>
    <path d="M196.968 390.168L172.315 425.451L217.57 456.418L196.968 390.168Z" fill="#E2AE6F"/>
    <path d="M172.315 425.45L154.949 370.814L113.653 387.018L172.315 425.45Z" fill="#BF8446"/>
    <path d="M196.968 390.167L154.952 370.814L172.318 425.45L196.968 390.167Z" fill="#D99355"/>
    <path d="M189.592 358.754L196.968 390.168L238.353 366.946L189.592 358.754Z" fill="#D2964D"/>
    <path d="M196.968 390.168L189.591 358.754L154.952 370.815L196.968 390.168Z" fill="#DBA75A"/>
    <path d="M249.781 413.3L238.356 366.945L196.971 390.167L249.781 413.3Z" fill="#E2B35E"/>
    <path d="M238.354 366.945L249.778 413.3L283.967 379.007L238.354 366.945Z" fill="#D59A4D"/>
    <path d="M243.032 331.027L192.289 324.098L189.592 358.753L243.032 331.027Z" fill="#CE974C"/>
    <path d="M609.934 511.322L571.428 506.641L600.038 532.384L609.934 511.322Z" fill="#C38544"/>
    <path d="M609.934 511.321L580.694 481.258L571.428 506.639L609.934 511.321Z" fill="#D1904A"/>
    <path d="M636.655 520.146L609.935 511.326L628.378 541.389L636.655 520.146Z" fill="#BB833B"/>
    <path d="M603.635 474.688L609.934 511.322L620.012 493.047L603.635 474.688Z" fill="#AF7D48"/>
    <path d="M636.655 520.145L620.009 493.051L609.931 511.325L636.655 520.145Z" fill="#967342"/>
    <path d="M580.694 481.258L592.211 453.806L550.825 450.926L580.694 481.258Z" fill="#C8843F"/>
    <path d="M603.636 474.688L580.694 481.259L609.935 511.322L603.636 474.688Z" fill="#DAA147"/>
    <path d="M603.636 474.687L592.208 453.803L580.691 481.255L603.636 474.687Z" fill="#9B6D3F"/>
    <path d="M515.555 444.356L463.192 434.543L476.868 458.488L515.555 444.356Z" fill="#DDAF57"/>
    <path d="M527.7 415.548L474.256 398.086L515.552 444.352L527.7 415.548Z" fill="#856440"/>
    <path d="M538.228 511.322L494.953 496.381L517.806 527.525L538.228 511.322Z" fill="#694D31"/>
    <path d="M454.285 469.017L463.193 434.543L423.155 452.367L454.285 469.017Z" fill="#CBA25A"/>
    <path d="M546.055 474.688L554.871 489.99L580.691 481.259L546.055 474.688Z" fill="#C89452"/>
    <path d="M538.228 511.322L554.874 489.99L546.058 474.688L538.228 511.322Z" fill="#704D42"/>
    <path d="M571.425 522.036L538.225 511.326L552.351 553.631L571.425 522.036Z" fill="#735242"/>
    <path d="M515.556 444.354L550.826 450.926L527.703 415.551L515.556 444.354Z" fill="#A27543"/>
    <path d="M515.556 474.688L538.228 511.322L546.055 474.688H515.556Z" fill="#795E40"/>
    <path d="M538.228 511.322L515.555 474.688L494.953 496.381L538.228 511.322Z" fill="#6D5239"/>
    <path d="M571.425 506.641L554.871 489.99L538.225 511.322L571.425 506.641Z" fill="#7D5E3B"/>
    <path d="M554.871 489.989L571.425 506.639L580.691 481.258L554.871 489.989Z" fill="#BA8B46"/>
    <path d="M571.425 506.641V522.032L600.035 532.384L571.425 506.641Z" fill="#B6915C"/>
    <path d="M571.425 522.036V506.645L538.225 511.326L571.425 522.036Z" fill="#765949"/>
    <path d="M515.556 474.687V444.352L476.868 458.484L515.556 474.687Z" fill="#DFA65D"/>
    <path d="M515.556 444.355V474.691L550.826 450.927L515.556 444.355Z" fill="#DFAE60"/>
    <path d="M546.054 474.688L550.822 450.924L515.552 474.688H546.054Z" fill="#E4B872"/>
    <path d="M550.822 450.924L546.055 474.688L580.694 481.259L550.822 450.924Z" fill="#D69F52"/>
    <path d="M550.822 450.926L564.317 437.514L527.7 415.551L550.822 450.926Z" fill="#966B3D"/>
    <path d="M564.317 437.514L550.822 450.926L592.207 453.806L564.317 437.514Z" fill="#A77C4E"/>
    <path d="M454.285 469.018L476.868 458.486L463.192 434.541L454.285 469.018Z" fill="#D7A358"/>
    <path d="M476.868 458.488L494.953 496.385L515.556 474.691L476.868 458.488Z" fill="#7A6448"/>
    <path d="M454.285 487.561V469.017L423.155 466.496L454.285 487.561Z" fill="#625940"/>
    <path d="M476.868 458.488L454.285 487.562L494.95 496.382L476.868 458.488Z" fill="#7C5F42"/>
    <path d="M454.285 487.562L476.868 458.488L454.285 469.021V487.562Z" fill="#745E3F"/>
    <path d="M465.621 507.541L494.95 496.381L454.285 487.561L465.621 507.541Z" fill="#5F4E37"/>
    <path d="M465.621 507.541L465.44 508.981L484.153 534.905L494.95 496.381L465.621 507.541Z" fill="#6F593C"/>
    <path d="M465.44 508.983L465.621 507.543L458.152 514.022L463.189 534.907L465.44 508.983Z" fill="#6A513B"/>
    <path d="M458.152 514.024L454.285 487.561L423.155 514.204L458.152 514.024Z" fill="#6C5438"/>
    <path d="M454.285 487.561L458.152 514.024L465.621 507.544L454.285 487.561Z" fill="#665237"/>
    <path d="M442.318 383.777L434.399 420.411L474.256 398.087L442.318 383.777Z" fill="#9F7645"/>
    <path d="M434.399 420.409L442.318 383.775L417.576 378.555L434.399 420.409Z" fill="#CB9551"/>
    <path d="M474.256 398.09L463.189 434.543L515.552 444.356L474.256 398.09Z" fill="#A37649"/>
    <path d="M434.399 420.411L463.189 434.543L474.256 398.09L434.399 420.411Z" fill="#BC8D47"/>
    <path d="M463.193 434.542L434.402 420.41L423.155 452.363L463.193 434.542Z" fill="#E1B86D"/>
    <path d="M460.581 375.586L442.318 383.778L474.256 398.091L460.581 375.586Z" fill="#917357"/>
    <path d="M434.399 362.803L442.318 383.776L460.58 375.584L434.399 362.803Z" fill="#7F6847"/>
    <path d="M442.318 383.776L434.399 362.803L428.642 370.814L442.318 383.776Z" fill="#A17950"/>
    <path d="M-28 392L18 411" stroke="black" stroke-miterlimit="10"/>
    <path d="M18 411L36 376" stroke="black" stroke-miterlimit="10"/>
    <path d="M-28 392L36 376" stroke="black" stroke-miterlimit="10"/>
    <path d="M36 376L80 344" stroke="black" stroke-miterlimit="10"/>
    <path d="M80 344L64 411" stroke="black" stroke-miterlimit="10"/>
    <path d="M64 411H18" stroke="black" stroke-miterlimit="10"/>
    <path d="M36 376L64 411" stroke="black" stroke-miterlimit="10"/>
    <path d="M64 411L112 387" stroke="black" stroke-miterlimit="10"/>
    <path d="M112 387L80 344" stroke="black" stroke-miterlimit="10"/>
    <path d="M80 344L115 347" stroke="black" stroke-miterlimit="10"/>
    <path d="M115 347L112 387" stroke="black" stroke-miterlimit="10"/>
    <path d="M112 387L154 371" stroke="black" stroke-miterlimit="10"/>
    <path d="M154 371L115 347" stroke="black" stroke-miterlimit="10"/>
    <path d="M115 347L134 324" stroke="black" stroke-miterlimit="10"/>
    <path d="M134 324L80 344" stroke="black" stroke-miterlimit="10"/>
    <path d="M134 324L154 371" stroke="black" stroke-miterlimit="10"/>
    <path d="M154 371L188 359" stroke="black" stroke-miterlimit="10"/>
    <path d="M188 359L191 324" stroke="black" stroke-miterlimit="10"/>
    <path d="M191 324H134" stroke="black" stroke-miterlimit="10"/>
    <path d="M134 324L188 359" stroke="black" stroke-miterlimit="10"/>
    <path d="M188 359L242 331" stroke="black" stroke-miterlimit="10"/>
    <path d="M242 331L191 324" stroke="black" stroke-miterlimit="10"/>
    <path d="M242 331L299 347" stroke="black" stroke-miterlimit="10"/>
    <path d="M299 347L283 379" stroke="black" stroke-miterlimit="10"/>
    <path d="M283 379L242 331" stroke="black" stroke-miterlimit="10"/>
    <path d="M242 331L237 367" stroke="black" stroke-miterlimit="10"/>
    <path d="M237 367L188 359" stroke="black" stroke-miterlimit="10"/>
    <path d="M237 367L283 379" stroke="black" stroke-miterlimit="10"/>
    <path d="M283 379L321 376" stroke="black" stroke-miterlimit="10"/>
    <path d="M321 376L302 349" stroke="black" stroke-miterlimit="10"/>
    <path d="M302 349L321 359" stroke="black" stroke-miterlimit="10"/>
    <path d="M321 359L344 351" stroke="black" stroke-miterlimit="10"/>
    <path d="M344 351L299 347" stroke="black" stroke-miterlimit="10"/>
    <path d="M321 359V376" stroke="black" stroke-miterlimit="10"/>
    <path d="M321 376L344 351" stroke="black" stroke-miterlimit="10"/>
    <path d="M344 351H392" stroke="black" stroke-miterlimit="10"/>
    <path d="M392 351L354 367" stroke="black" stroke-miterlimit="10"/>
    <path d="M354 367L344 351" stroke="black" stroke-miterlimit="10"/>
    <path d="M354 367L321 376" stroke="black" stroke-miterlimit="10"/>
    <path d="M354 367V413" stroke="black" stroke-miterlimit="10"/>
    <path d="M354 413L321 376" stroke="black" stroke-miterlimit="10"/>
    <path d="M354 413L383 371" stroke="black" stroke-miterlimit="10"/>
    <path d="M383 371L354 367" stroke="black" stroke-miterlimit="10"/>
    <path d="M383 371L392 351" stroke="black" stroke-miterlimit="10"/>
    <path d="M18 411L-26 430" stroke="black" stroke-miterlimit="10"/>
    <path d="M-26 430L14 508" stroke="black" stroke-miterlimit="10"/>
    <path d="M14 508L-59 532" stroke="black" stroke-miterlimit="10"/>
    <path d="M14 508V458" stroke="black" stroke-miterlimit="10"/>
    <path d="M14 458L-26 430" stroke="black" stroke-miterlimit="10"/>
    <path d="M14 458L72 464" stroke="black" stroke-miterlimit="10"/>
    <path d="M72 464L64 411" stroke="black" stroke-miterlimit="10"/>
    <path d="M64 411L14 458" stroke="black" stroke-miterlimit="10"/>
    <path d="M14 458L18 411" stroke="black" stroke-miterlimit="10"/>
    <path d="M14 508L72 464" stroke="black" stroke-miterlimit="10"/>
    <path d="M72 464L125 437" stroke="black" stroke-miterlimit="10"/>
    <path d="M125 437L64 411" stroke="black" stroke-miterlimit="10"/>
    <path d="M125 437L112 387" stroke="black" stroke-miterlimit="10"/>
    <path d="M112 387L171 425" stroke="black" stroke-miterlimit="10"/>
    <path d="M171 425L125 437" stroke="black" stroke-miterlimit="10"/>
    <path d="M171 425L154 371" stroke="black" stroke-miterlimit="10"/>
    <path d="M154 371L196 390" stroke="black" stroke-miterlimit="10"/>
    <path d="M196 390L171 425" stroke="black" stroke-miterlimit="10"/>
    <path d="M196 390L188 359" stroke="black" stroke-miterlimit="10"/>
    <path d="M196 390L237 367" stroke="black" stroke-miterlimit="10"/>
    <path d="M237 367L249 413" stroke="black" stroke-miterlimit="10"/>
    <path d="M249 413L196 390" stroke="black" stroke-miterlimit="10"/>
    <path d="M249 413L283 379" stroke="black" stroke-miterlimit="10"/>
    <path d="M283 379V402" stroke="black" stroke-miterlimit="10"/>
    <path d="M283 402L249 413" stroke="black" stroke-miterlimit="10"/>
    <path d="M283 402L321 376" stroke="black" stroke-miterlimit="10"/>
    <path d="M321 376L316 431" stroke="black" stroke-miterlimit="10"/>
    <path d="M316 431L283 402" stroke="black" stroke-miterlimit="10"/>
    <path d="M316 431L354 413" stroke="black" stroke-miterlimit="10"/>
    <path d="M392 351L433 363" stroke="black" stroke-miterlimit="10"/>
    <path d="M433 363L428 371" stroke="black" stroke-miterlimit="10"/>
    <path d="M428 371L392 351" stroke="black" stroke-miterlimit="10"/>
    <path d="M392 351L416 378" stroke="black" stroke-miterlimit="10"/>
    <path d="M416 378L428 371" stroke="black" stroke-miterlimit="10"/>
    <path d="M416 378L383 371" stroke="black" stroke-miterlimit="10"/>
    <path d="M383 371L392 408" stroke="black" stroke-miterlimit="10"/>
    <path d="M392 408L416 378" stroke="black" stroke-miterlimit="10"/>
    <path d="M416 378L433 420" stroke="black" stroke-miterlimit="10"/>
    <path d="M433 420L441 384" stroke="black" stroke-miterlimit="10"/>
    <path d="M441 384L416 378" stroke="black" stroke-miterlimit="10"/>
    <path d="M441 384L433 363" stroke="black" stroke-miterlimit="10"/>
    <path d="M428 371L441 384" stroke="black" stroke-miterlimit="10"/>
    <path d="M441 384L460 376" stroke="black" stroke-miterlimit="10"/>
    <path d="M460 376L433 363" stroke="black" stroke-miterlimit="10"/>
    <path d="M460 376L473 398" stroke="black" stroke-miterlimit="10"/>
    <path d="M473 398L441 384" stroke="black" stroke-miterlimit="10"/>
    <path d="M473 398L433 420" stroke="black" stroke-miterlimit="10"/>
    <path d="M473 398L527 415" stroke="black" stroke-miterlimit="10"/>
    <path d="M527 415L515 444" stroke="black" stroke-miterlimit="10"/>
    <path d="M515 444L473 398" stroke="black" stroke-miterlimit="10"/>
    <path d="M515 444L462 435" stroke="black" stroke-miterlimit="10"/>
    <path d="M462 435L473 398" stroke="black" stroke-miterlimit="10"/>
    <path d="M462 435L433 420" stroke="black" stroke-miterlimit="10"/>
    <path d="M527 415L563 437" stroke="black" stroke-miterlimit="10"/>
    <path d="M563 437L550 451" stroke="black" stroke-miterlimit="10"/>
    <path d="M550 451L527 415" stroke="black" stroke-miterlimit="10"/>
    <path d="M515 444L550 451" stroke="black" stroke-miterlimit="10"/>
    <path d="M550 451L591 454" stroke="black" stroke-miterlimit="10"/>
    <path d="M591 454L563 437" stroke="black" stroke-miterlimit="10"/>
    <path d="M591 454L603 475" stroke="black" stroke-miterlimit="10"/>
    <path d="M603 475L580 481" stroke="black" stroke-miterlimit="10"/>
    <path d="M580 481L591 454" stroke="black" stroke-miterlimit="10"/>
    <path d="M550 451L580 481" stroke="black" stroke-miterlimit="10"/>
    <path d="M580 481L609 511" stroke="black" stroke-miterlimit="10"/>
    <path d="M609 511L603 475" stroke="black" stroke-miterlimit="10"/>
    <path d="M603 475L619 493" stroke="black" stroke-miterlimit="10"/>
    <path d="M619 493L609 511" stroke="black" stroke-miterlimit="10"/>
    <path d="M609 511L636 520" stroke="black" stroke-miterlimit="10"/>
    <path d="M636 520L619 493" stroke="black" stroke-miterlimit="10"/>
    <path d="M636 520L640 535" stroke="black" stroke-miterlimit="10"/>
    <path d="M640 535L627 541" stroke="black" stroke-miterlimit="10"/>
    <path d="M627 541L636 520" stroke="black" stroke-miterlimit="10"/>
    <path d="M609 511L627 541" stroke="black" stroke-miterlimit="10"/>
    <path d="M316 431L349 439" stroke="black" stroke-miterlimit="10"/>
    <path d="M349 441L354 413" stroke="black" stroke-miterlimit="10"/>
    <path d="M354 413L404 430" stroke="black" stroke-miterlimit="10"/>
    <path d="M404 430L346 439" stroke="black" stroke-miterlimit="10"/>
    <path d="M392 408L404 430" stroke="black" stroke-miterlimit="10"/>
    <path d="M354 413L392 408" stroke="black" stroke-miterlimit="10"/>
    <path d="M392 408L433 420" stroke="black" stroke-miterlimit="10"/>
    <path d="M433 420L404 430" stroke="black" stroke-miterlimit="10"/>
    <path d="M404 430L422 452" stroke="black" stroke-miterlimit="10"/>
    <path d="M422 452L433 420" stroke="black" stroke-miterlimit="10"/>
    <path d="M422 452L462 435" stroke="black" stroke-miterlimit="10"/>
    <path d="M462 435L453 469" stroke="black" stroke-miterlimit="10"/>
    <path d="M453 469L422 452" stroke="black" stroke-miterlimit="10"/>
    <path d="M453 469L476 458" stroke="black" stroke-miterlimit="10"/>
    <path d="M476 458L462 435" stroke="black" stroke-miterlimit="10"/>
    <path d="M476 458L515 444" stroke="black" stroke-miterlimit="10"/>
    <path d="M515 444V475" stroke="black" stroke-miterlimit="10"/>
    <path d="M476 458L515 475" stroke="black" stroke-miterlimit="10"/>
    <path d="M515 475L550 451" stroke="black" stroke-miterlimit="10"/>
    <path d="M550 451L545 475" stroke="black" stroke-miterlimit="10"/>
    <path d="M545 475H515" stroke="black" stroke-miterlimit="10"/>
    <path d="M545 475L580 481" stroke="black" stroke-miterlimit="10"/>
    <path d="M580 481L554 490" stroke="black" stroke-miterlimit="10"/>
    <path d="M554 490L545 475" stroke="black" stroke-miterlimit="10"/>
    <path d="M554 490L571 507" stroke="black" stroke-miterlimit="10"/>
    <path d="M571 507L580 481" stroke="black" stroke-miterlimit="10"/>
    <path d="M571 507L609 511" stroke="black" stroke-miterlimit="10"/>
    <path d="M609 511L599 532" stroke="black" stroke-miterlimit="10"/>
    <path d="M599 532L571 507" stroke="black" stroke-miterlimit="10"/>
    <path d="M599 532L627 541" stroke="black" stroke-miterlimit="10"/>
    <path d="M627 541L611 549" stroke="black" stroke-miterlimit="10"/>
    <path d="M611 549L599 532" stroke="black" stroke-miterlimit="10"/>
    <path d="M611 549L642 566" stroke="black" stroke-miterlimit="10"/>
    <path d="M642 566L627 541" stroke="black" stroke-miterlimit="10"/>
    <path d="M640 535L649 545" stroke="black" stroke-miterlimit="10"/>
    <path d="M649 545L645 549" stroke="black" stroke-miterlimit="10"/>
    <path d="M645 549L627 541" stroke="black" stroke-miterlimit="10"/>
    <path d="M645 549L642 566" stroke="black" stroke-miterlimit="10"/>
    <path d="M642 566L660 558" stroke="black" stroke-miterlimit="10"/>
    <path d="M660 558L649 545" stroke="black" stroke-miterlimit="10"/>
    <path d="M627 541L649 545" stroke="black" stroke-miterlimit="10"/>
    <path d="M-22 641L36 605" stroke="black" stroke-miterlimit="10"/>
    <path d="M36 605L85 558" stroke="black" stroke-miterlimit="10"/>
    <path d="M85 558L14 508" stroke="black" stroke-miterlimit="10"/>
    <path d="M14 508L36 605" stroke="black" stroke-miterlimit="10"/>
    <path d="M36 605L-28 600" stroke="black" stroke-miterlimit="10"/>
    <path d="M-28 600L14 508" stroke="black" stroke-miterlimit="10"/>
    <path d="M85 558L72 507" stroke="black" stroke-miterlimit="10"/>
    <path d="M72 507L14 508" stroke="black" stroke-miterlimit="10"/>
    <path d="M72 507V464" stroke="black" stroke-miterlimit="10"/>
    <path d="M72 464L112 522" stroke="black" stroke-miterlimit="10"/>
    <path d="M112 522L72 507" stroke="black" stroke-miterlimit="10"/>
    <path d="M112 522L85 558" stroke="black" stroke-miterlimit="10"/>
    <path d="M112 522L125 437" stroke="black" stroke-miterlimit="10"/>
    <path d="M125 437L161 493" stroke="black" stroke-miterlimit="10"/>
    <path d="M161 493L112 522" stroke="black" stroke-miterlimit="10"/>
    <path d="M125 437L188 454" stroke="black" stroke-miterlimit="10"/>
    <path d="M188 454L161 493" stroke="black" stroke-miterlimit="10"/>
    <path d="M161 493L192 478" stroke="black" stroke-miterlimit="10"/>
    <path d="M192 478L188 454" stroke="black" stroke-miterlimit="10"/>
    <path d="M188 454L171 425" stroke="black" stroke-miterlimit="10"/>
    <path d="M171 425L216 456" stroke="black" stroke-miterlimit="10"/>
    <path d="M216 456L222 511" stroke="black" stroke-miterlimit="10"/>
    <path d="M222 511L204 493" stroke="black" stroke-miterlimit="10"/>
    <path d="M204 493L216 456" stroke="black" stroke-miterlimit="10"/>
    <path d="M216 456L188 454" stroke="black" stroke-miterlimit="10"/>
    <path d="M192 478L216 456" stroke="black" stroke-miterlimit="10"/>
    <path d="M192 478L204 493" stroke="black" stroke-miterlimit="10"/>
    <path d="M196 390L216 456" stroke="black" stroke-miterlimit="10"/>
    <path d="M216 456L249 413" stroke="black" stroke-miterlimit="10"/>
    <path d="M249 413L297 459" stroke="black" stroke-miterlimit="10"/>
    <path d="M297 459L216 456" stroke="black" stroke-miterlimit="10"/>
    <path d="M216 456L283 504" stroke="black" stroke-miterlimit="10"/>
    <path d="M283 504L257 535" stroke="black" stroke-miterlimit="10"/>
    <path d="M257 535L222 511" stroke="black" stroke-miterlimit="10"/>
    <path d="M222 511L283 504" stroke="black" stroke-miterlimit="10"/>
    <path d="M283 504L297 459" stroke="black" stroke-miterlimit="10"/>
    <path d="M283 402L297 459" stroke="black" stroke-miterlimit="10"/>
    <path d="M297 459L316 431" stroke="black" stroke-miterlimit="10"/>
    <path d="M297 459L349 439" stroke="black" stroke-miterlimit="10"/>
    <path d="M349 439L337 500" stroke="black" stroke-miterlimit="10"/>
    <path d="M337 500L297 459" stroke="black" stroke-miterlimit="10"/>
    <path d="M283 504L337 500" stroke="black" stroke-miterlimit="10"/>
    <path d="M337 500L291 537" stroke="black" stroke-miterlimit="10"/>
    <path d="M291 537L283 504" stroke="black" stroke-miterlimit="10"/>
    <path d="M257 535L291 537" stroke="black" stroke-miterlimit="10"/>
    <path d="M291 537L332 545" stroke="black" stroke-miterlimit="10"/>
    <path d="M332 545L337 500" stroke="black" stroke-miterlimit="10"/>
    <path d="M337 500L368 483" stroke="black" stroke-miterlimit="10"/>
    <path d="M368 483L349 439" stroke="black" stroke-miterlimit="10"/>
    <path d="M368 483L383 502" stroke="black" stroke-miterlimit="10"/>
    <path d="M383 502L335 500" stroke="black" stroke-miterlimit="10"/>
    <path d="M383 502L332 545" stroke="black" stroke-miterlimit="10"/>
    <path d="M349 439L389 473" stroke="black" stroke-miterlimit="10"/>
    <path d="M389 473L368 483" stroke="black" stroke-miterlimit="10"/>
    <path d="M389 473L383 502" stroke="black" stroke-miterlimit="10"/>
    <path d="M389 473L404 430" stroke="black" stroke-miterlimit="10"/>
    <path d="M404 430L413 458" stroke="black" stroke-miterlimit="10"/>
    <path d="M413 458L422 452" stroke="black" stroke-miterlimit="10"/>
    <path d="M422 452V467" stroke="black" stroke-miterlimit="10"/>
    <path d="M422 467L413 458" stroke="black" stroke-miterlimit="10"/>
    <path d="M422 467L453 469" stroke="black" stroke-miterlimit="10"/>
    <path d="M413 458L389 473" stroke="black" stroke-miterlimit="10"/>
    <path d="M383 502L409 493" stroke="black" stroke-miterlimit="10"/>
    <path d="M409 493L389 473" stroke="black" stroke-miterlimit="10"/>
    <path d="M422 467L409 493" stroke="black" stroke-miterlimit="10"/>
    <path d="M409 493L453 488" stroke="black" stroke-miterlimit="10"/>
    <path d="M453 488L422 467" stroke="black" stroke-miterlimit="10"/>
    <path d="M453 469V488" stroke="black" stroke-miterlimit="10"/>
    <path d="M453 488L476 458" stroke="black" stroke-miterlimit="10"/>
    <path d="M476 458L494 496" stroke="black" stroke-miterlimit="10"/>
    <path d="M494 496L453 488" stroke="black" stroke-miterlimit="10"/>
    <path d="M515 475L494 496" stroke="black" stroke-miterlimit="10"/>
    <path d="M332 545L373 562" stroke="black" stroke-miterlimit="10"/>
    <path d="M373 562L383 502" stroke="black" stroke-miterlimit="10"/>
    <path d="M383 502L404 526" stroke="black" stroke-miterlimit="10"/>
    <path d="M404 526L373 562" stroke="black" stroke-miterlimit="10"/>
    <path d="M373 562H407" stroke="black" stroke-miterlimit="10"/>
    <path d="M407 562L409 592" stroke="black" stroke-miterlimit="10"/>
    <path d="M409 592L373 562" stroke="black" stroke-miterlimit="10"/>
    <path d="M404 526L407 562" stroke="black" stroke-miterlimit="10"/>
    <path d="M407 562L425 535" stroke="black" stroke-miterlimit="10"/>
    <path d="M425 535L404 526" stroke="black" stroke-miterlimit="10"/>
    <path d="M425 535L445 572" stroke="black" stroke-miterlimit="10"/>
    <path d="M445 572L407 562" stroke="black" stroke-miterlimit="10"/>
    <path d="M445 572L409 592" stroke="black" stroke-miterlimit="10"/>
    <path d="M409 493L422 514" stroke="black" stroke-miterlimit="10"/>
    <path d="M422 514L453 488" stroke="black" stroke-miterlimit="10"/>
    <path d="M453 488L457 514" stroke="black" stroke-miterlimit="10"/>
    <path d="M457 514H422" stroke="black" stroke-miterlimit="10"/>
    <path d="M422 514L425 535" stroke="black" stroke-miterlimit="10"/>
    <path d="M425 535L457 514" stroke="black" stroke-miterlimit="10"/>
    <path d="M457 514L462 535" stroke="black" stroke-miterlimit="10"/>
    <path d="M462 535H425" stroke="black" stroke-miterlimit="10"/>
    <path d="M462 535L445 572" stroke="black" stroke-miterlimit="10"/>
    <path d="M462 535L476 581" stroke="black" stroke-miterlimit="10"/>
    <path d="M476 581L445 572" stroke="black" stroke-miterlimit="10"/>
    <path d="M445 572L458 607" stroke="black" stroke-miterlimit="10"/>
    <path d="M458 607L429 610" stroke="black" stroke-miterlimit="10"/>
    <path d="M429 610L445 572" stroke="black" stroke-miterlimit="10"/>
    <path d="M445 572L419 603" stroke="black" stroke-miterlimit="10"/>
    <path d="M419 603L429 610" stroke="black" stroke-miterlimit="10"/>
    <path d="M419 603L409 592" stroke="black" stroke-miterlimit="10"/>
    <path d="M419 603L409 615" stroke="black" stroke-miterlimit="10"/>
    <path d="M409 615L429 610" stroke="black" stroke-miterlimit="10"/>
    <path d="M429 610L418 641" stroke="black" stroke-miterlimit="10"/>
    <path d="M418 641L409 615" stroke="black" stroke-miterlimit="10"/>
    <path d="M418 641L440 634" stroke="black" stroke-miterlimit="10"/>
    <path d="M440 634L429 610" stroke="black" stroke-miterlimit="10"/>
    <path d="M429 610L445 621" stroke="black" stroke-miterlimit="10"/>
    <path d="M445 621L440 634" stroke="black" stroke-miterlimit="10"/>
    <path d="M418 641L429 647" stroke="black" stroke-miterlimit="10"/>
    <path d="M429 647L440 634" stroke="black" stroke-miterlimit="10"/>
    <path d="M445 621L458 607" stroke="black" stroke-miterlimit="10"/>
    <path d="M458 607L460 634" stroke="black" stroke-miterlimit="10"/>
    <path d="M460 634L445 621" stroke="black" stroke-miterlimit="10"/>
    <path d="M460 634L482 627" stroke="black" stroke-miterlimit="10"/>
    <path d="M482 627L458 607" stroke="black" stroke-miterlimit="10"/>
    <path d="M458 607L490 608" stroke="black" stroke-miterlimit="10"/>
    <path d="M490 608L482 627" stroke="black" stroke-miterlimit="10"/>
    <path d="M490 608L476 581" stroke="black" stroke-miterlimit="10"/>
    <path d="M476 581L458 607" stroke="black" stroke-miterlimit="10"/>
    <path d="M462 535L465 507" stroke="black" stroke-miterlimit="10"/>
    <path d="M465 507L457 514" stroke="black" stroke-miterlimit="10"/>
    <path d="M465 507L453 488" stroke="black" stroke-miterlimit="10"/>
    <path d="M465 507L494 496" stroke="black" stroke-miterlimit="10"/>
    <path d="M494 496L483 535" stroke="black" stroke-miterlimit="10"/>
    <path d="M483 535L465 509" stroke="black" stroke-miterlimit="10"/>
    <path d="M483 535L517 528" stroke="black" stroke-miterlimit="10"/>
    <path d="M517 528L494 496" stroke="black" stroke-miterlimit="10"/>
    <path d="M494 496L537 511" stroke="black" stroke-miterlimit="10"/>
    <path d="M537 511L517 528" stroke="black" stroke-miterlimit="10"/>
    <path d="M537 511L515 475" stroke="black" stroke-miterlimit="10"/>
    <path d="M545 475L537 511" stroke="black" stroke-miterlimit="10"/>
    <path d="M537 511L554 490" stroke="black" stroke-miterlimit="10"/>
    <path d="M537 511L571 522" stroke="black" stroke-miterlimit="10"/>
    <path d="M571 522V507" stroke="black" stroke-miterlimit="10"/>
    <path d="M571 507L537 511" stroke="black" stroke-miterlimit="10"/>
    <path d="M571 522L551 554" stroke="black" stroke-miterlimit="10"/>
    <path d="M551 554L537 511" stroke="black" stroke-miterlimit="10"/>
    <path d="M537 511L530 556" stroke="black" stroke-miterlimit="10"/>
    <path d="M530 556L551 554" stroke="black" stroke-miterlimit="10"/>
    <path d="M530 556L517 528" stroke="black" stroke-miterlimit="10"/>
    <path d="M483 535L530 556" stroke="black" stroke-miterlimit="10"/>
    <path d="M483 535L506 554" stroke="black" stroke-miterlimit="10"/>
    <path d="M506 554L530 556" stroke="black" stroke-miterlimit="10"/>
    <path d="M506 554L513 577" stroke="black" stroke-miterlimit="10"/>
    <path d="M513 577L530 556" stroke="black" stroke-miterlimit="10"/>
    <path d="M530 556L528 592" stroke="black" stroke-miterlimit="10"/>
    <path d="M528 592L513 577" stroke="black" stroke-miterlimit="10"/>
    <path d="M530 556L546 586" stroke="black" stroke-miterlimit="10"/>
    <path d="M546 586L527 591" stroke="black" stroke-miterlimit="10"/>
    <path d="M546 586L551 554" stroke="black" stroke-miterlimit="10"/>
    <path d="M551 554L571 588" stroke="black" stroke-miterlimit="10"/>
    <path d="M571 588L546 586" stroke="black" stroke-miterlimit="10"/>
    <path d="M546 586L530 621" stroke="black" stroke-miterlimit="10"/>
    <path d="M530 621L528 590" stroke="black" stroke-miterlimit="10"/>
    <path d="M530 621L551 639" stroke="black" stroke-miterlimit="10"/>
    <path d="M551 639L558 636" stroke="black" stroke-miterlimit="10"/>
    <path d="M558 636V611" stroke="black" stroke-miterlimit="10"/>
    <path d="M558 611L551 639" stroke="black" stroke-miterlimit="10"/>
    <path d="M558 611L530 621" stroke="black" stroke-miterlimit="10"/>
    <path d="M558 611L546 586" stroke="black" stroke-miterlimit="10"/>
    <path d="M571 588L558 611" stroke="black" stroke-miterlimit="10"/>
    <path d="M558 611L588 605" stroke="black" stroke-miterlimit="10"/>
    <path d="M588 605L571 588" stroke="black" stroke-miterlimit="10"/>
    <path d="M571 588L587 571" stroke="black" stroke-miterlimit="10"/>
    <path d="M587 571L551 554" stroke="black" stroke-miterlimit="10"/>
    <path d="M571 522L573 543" stroke="black" stroke-miterlimit="10"/>
    <path d="M573 543L551 554" stroke="black" stroke-miterlimit="10"/>
    <path d="M573 543L587 571" stroke="black" stroke-miterlimit="10"/>
    <path d="M587 571L588 605" stroke="black" stroke-miterlimit="10"/>
    <path d="M588 605L572 631" stroke="black" stroke-miterlimit="10"/>
    <path d="M572 631L558 611" stroke="black" stroke-miterlimit="10"/>
    <path d="M572 631H599" stroke="black" stroke-miterlimit="10"/>
    <path d="M599 631L588 605" stroke="black" stroke-miterlimit="10"/>
    <path d="M599 631L593 640" stroke="black" stroke-miterlimit="10"/>
    <path d="M593 640L572 631" stroke="black" stroke-miterlimit="10"/>
    <path d="M571 522L599 532" stroke="black" stroke-miterlimit="10"/>
    <path d="M1401 346L1361 407" stroke="black" stroke-miterlimit="10"/>
    <path d="M1361 407L1366 356" stroke="black" stroke-miterlimit="10"/>
    <path d="M1361 407L1292 360" stroke="black" stroke-miterlimit="10"/>
    <path d="M1292 360L1366 356" stroke="black" stroke-miterlimit="10"/>
    <path d="M1292 360L1337 454" stroke="black" stroke-miterlimit="10"/>
    <path d="M1337 454L1361 407" stroke="black" stroke-miterlimit="10"/>
    <path d="M1361 407L1393 486" stroke="black" stroke-miterlimit="10"/>
    <path d="M1393 486L1337 454" stroke="black" stroke-miterlimit="10"/>
    <path d="M1361 407L1415 433" stroke="black" stroke-miterlimit="10"/>
    <path d="M1415 403L1361 407" stroke="black" stroke-miterlimit="10"/>
    <path d="M1292 360L1250 433" stroke="black" stroke-miterlimit="10"/>
    <path d="M1250 433L1337 454" stroke="black" stroke-miterlimit="10"/>
    <path d="M1250 433L1226 383" stroke="black" stroke-miterlimit="10"/>
    <path d="M1226 383L1292 360" stroke="black" stroke-miterlimit="10"/>
    <path d="M1226 383L1213 426" stroke="black" stroke-miterlimit="10"/>
    <path d="M1213 426L1250 433" stroke="black" stroke-miterlimit="10"/>
    <path d="M1226 383L1169 390" stroke="black" stroke-miterlimit="10"/>
    <path d="M1169 390L1213 426" stroke="black" stroke-miterlimit="10"/>
    <path d="M1213 426L1151 467" stroke="black" stroke-miterlimit="10"/>
    <path d="M1151 467L1169 390" stroke="black" stroke-miterlimit="10"/>
    <path d="M1169 390L1133 407" stroke="black" stroke-miterlimit="10"/>
    <path d="M1133 407L1151 467" stroke="black" stroke-miterlimit="10"/>
    <path d="M1151 467L1129 463" stroke="black" stroke-miterlimit="10"/>
    <path d="M1129 463L1133 407" stroke="black" stroke-miterlimit="10"/>
    <path d="M1133 407L1105 408" stroke="black" stroke-miterlimit="10"/>
    <path d="M1105 408L1129 463" stroke="black" stroke-miterlimit="10"/>
    <path d="M1105 408L1082 470" stroke="black" stroke-miterlimit="10"/>
    <path d="M1082 470L1129 463" stroke="black" stroke-miterlimit="10"/>
    <path d="M1105 408L1069 413" stroke="black" stroke-miterlimit="10"/>
    <path d="M1069 413L1082 470" stroke="black" stroke-miterlimit="10"/>
    <path d="M1069 413L1035 429" stroke="black" stroke-miterlimit="10"/>
    <path d="M1035 429L1082 470" stroke="black" stroke-miterlimit="10"/>
    <path d="M1035 429L1038 475" stroke="black" stroke-miterlimit="10"/>
    <path d="M1038 475L1082 470" stroke="black" stroke-miterlimit="10"/>
    <path d="M1035 429L1017 430" stroke="black" stroke-miterlimit="10"/>
    <path d="M1017 430L1038 475" stroke="black" stroke-miterlimit="10"/>
    <path d="M1017 430L983 444" stroke="black" stroke-miterlimit="10"/>
    <path d="M983 444L1038 475" stroke="black" stroke-miterlimit="10"/>
    <path d="M983 444L991 504" stroke="black" stroke-miterlimit="10"/>
    <path d="M991 504L1038 475" stroke="black" stroke-miterlimit="10"/>
    <path d="M983 444L953 504" stroke="black" stroke-miterlimit="10"/>
    <path d="M953 504H991" stroke="black" stroke-miterlimit="10"/>
    <path d="M953 504L937 464" stroke="black" stroke-miterlimit="10"/>
    <path d="M937 464L983 444" stroke="black" stroke-miterlimit="10"/>
    <path d="M937 464L916 516" stroke="black" stroke-miterlimit="10"/>
    <path d="M916 516L953 504" stroke="black" stroke-miterlimit="10"/>
    <path d="M937 464L901 467" stroke="black" stroke-miterlimit="10"/>
    <path d="M901 467L916 516" stroke="black" stroke-miterlimit="10"/>
    <path d="M916 516L894 502" stroke="black" stroke-miterlimit="10"/>
    <path d="M894 502L901 467" stroke="black" stroke-miterlimit="10"/>
    <path d="M901 467L879 477" stroke="black" stroke-miterlimit="10"/>
    <path d="M879 477L894 502" stroke="black" stroke-miterlimit="10"/>
    <path d="M894 502L857 508" stroke="black" stroke-miterlimit="10"/>
    <path d="M857 508L879 477" stroke="black" stroke-miterlimit="10"/>
    <path d="M879 477L853 474" stroke="black" stroke-miterlimit="10"/>
    <path d="M853 474L857 508" stroke="black" stroke-miterlimit="10"/>
    <path d="M857 508L809 502" stroke="black" stroke-miterlimit="10"/>
    <path d="M809 502L853 474" stroke="black" stroke-miterlimit="10"/>
    <path d="M853 474H809" stroke="black" stroke-miterlimit="10"/>
    <path d="M809 474V502" stroke="black" stroke-miterlimit="10"/>
    <path d="M809 502L783 477" stroke="black" stroke-miterlimit="10"/>
    <path d="M783 477L809 474" stroke="black" stroke-miterlimit="10"/>
    <path d="M783 477V504" stroke="black" stroke-miterlimit="10"/>
    <path d="M783 504L809 502" stroke="black" stroke-miterlimit="10"/>
    <path d="M783 477L767 490" stroke="black" stroke-miterlimit="10"/>
    <path d="M767 490L783 504" stroke="black" stroke-miterlimit="10"/>
    <path d="M783 504L755 517" stroke="black" stroke-miterlimit="10"/>
    <path d="M755 517L767 490" stroke="black" stroke-miterlimit="10"/>
    <path d="M767 490L751 493" stroke="black" stroke-miterlimit="10"/>
    <path d="M751 493L755 517" stroke="black" stroke-miterlimit="10"/>
    <path d="M755 517L723 498" stroke="black" stroke-miterlimit="10"/>
    <path d="M723 498L751 493" stroke="black" stroke-miterlimit="10"/>
    <path d="M723 498L729 522" stroke="black" stroke-miterlimit="10"/>
    <path d="M729 522L755 517" stroke="black" stroke-miterlimit="10"/>
    <path d="M723 498L715 505" stroke="black" stroke-miterlimit="10"/>
    <path d="M715 505L729 522" stroke="black" stroke-miterlimit="10"/>
    <path d="M729 522H701" stroke="black" stroke-miterlimit="10"/>
    <path d="M701 522L715 505" stroke="black" stroke-miterlimit="10"/>
    <path d="M715 505L699 511" stroke="black" stroke-miterlimit="10"/>
    <path d="M699 511L701 522" stroke="black" stroke-miterlimit="10"/>
    <path d="M701 522L684 517" stroke="black" stroke-miterlimit="10"/>
    <path d="M684 517L699 511" stroke="black" stroke-miterlimit="10"/>
    <path d="M684 517L686 534" stroke="black" stroke-miterlimit="10"/>
    <path d="M686 534L701 522" stroke="black" stroke-miterlimit="10"/>
    <path d="M701 522L711 544" stroke="black" stroke-miterlimit="10"/>
    <path d="M711 544L686 534" stroke="black" stroke-miterlimit="10"/>
    <path d="M711 544L729 522" stroke="black" stroke-miterlimit="10"/>
    <path d="M729 522L742 544" stroke="black" stroke-miterlimit="10"/>
    <path d="M742 544H711" stroke="black" stroke-miterlimit="10"/>
    <path d="M742 544L755 527" stroke="black" stroke-miterlimit="10"/>
    <path d="M755 527L729 522" stroke="black" stroke-miterlimit="10"/>
    <path d="M755 517V527" stroke="black" stroke-miterlimit="10"/>
    <path d="M755 527L783 535" stroke="black" stroke-miterlimit="10"/>
    <path d="M783 535L755 538" stroke="black" stroke-miterlimit="10"/>
    <path d="M755 538V527" stroke="black" stroke-miterlimit="10"/>
    <path d="M755 538L742 544" stroke="black" stroke-miterlimit="10"/>
    <path d="M783 504V535" stroke="black" stroke-miterlimit="10"/>
    <path d="M783 535L755 517" stroke="black" stroke-miterlimit="10"/>
    <path d="M783 535L812 517" stroke="black" stroke-miterlimit="10"/>
    <path d="M812 517L783 504" stroke="black" stroke-miterlimit="10"/>
    <path d="M783 535L812 531" stroke="black" stroke-miterlimit="10"/>
    <path d="M812 531V517" stroke="black" stroke-miterlimit="10"/>
    <path d="M812 517L809 502" stroke="black" stroke-miterlimit="10"/>
    <path d="M812 517L831 531" stroke="black" stroke-miterlimit="10"/>
    <path d="M831 531H812" stroke="black" stroke-miterlimit="10"/>
    <path d="M831 531L857 508" stroke="black" stroke-miterlimit="10"/>
    <path d="M812 514L857 508" stroke="black" stroke-miterlimit="10"/>
    <path d="M857 508L887 535" stroke="black" stroke-miterlimit="10"/>
    <path d="M887 535L857 531" stroke="black" stroke-miterlimit="10"/>
    <path d="M857 531V508" stroke="black" stroke-miterlimit="10"/>
    <path d="M831 531H857" stroke="black" stroke-miterlimit="10"/>
    <path d="M894 502L887 535" stroke="black" stroke-miterlimit="10"/>
    <path d="M887 535L916 516" stroke="black" stroke-miterlimit="10"/>
    <path d="M916 516L934 533" stroke="black" stroke-miterlimit="10"/>
    <path d="M934 533L953 504" stroke="black" stroke-miterlimit="10"/>
    <path d="M953 504L964 532" stroke="black" stroke-miterlimit="10"/>
    <path d="M934 533L964 532" stroke="black" stroke-miterlimit="10"/>
    <path d="M964 532L978 516" stroke="black" stroke-miterlimit="10"/>
    <path d="M978 516L953 504" stroke="black" stroke-miterlimit="10"/>
    <path d="M991 504L978 516" stroke="black" stroke-miterlimit="10"/>
    <path d="M978 516L991 528" stroke="black" stroke-miterlimit="10"/>
    <path d="M991 528V504" stroke="black" stroke-miterlimit="10"/>
    <path d="M964 532L991 528" stroke="black" stroke-miterlimit="10"/>
    <path d="M991 528L1015 507" stroke="black" stroke-miterlimit="10"/>
    <path d="M991 504L1015 507" stroke="black" stroke-miterlimit="10"/>
    <path d="M1015 507L1038 475" stroke="black" stroke-miterlimit="10"/>
    <path d="M1038 475L1035 524" stroke="black" stroke-miterlimit="10"/>
    <path d="M1035 524L1015 507" stroke="black" stroke-miterlimit="10"/>
    <path d="M991 530L1035 524" stroke="black" stroke-miterlimit="10"/>
    <path d="M1035 524L1065 507" stroke="black" stroke-miterlimit="10"/>
    <path d="M1065 507L1038 475" stroke="black" stroke-miterlimit="10"/>
    <path d="M1082 470L1065 507" stroke="black" stroke-miterlimit="10"/>
    <path d="M1065 507L1113 493" stroke="black" stroke-miterlimit="10"/>
    <path d="M1113 493L1082 470" stroke="black" stroke-miterlimit="10"/>
    <path d="M1129 463L1113 493" stroke="black" stroke-miterlimit="10"/>
    <path d="M1113 493L1151 467" stroke="black" stroke-miterlimit="10"/>
    <path d="M1151 467L1217 459" stroke="black" stroke-miterlimit="10"/>
    <path d="M1217 459L1213 426" stroke="black" stroke-miterlimit="10"/>
    <path d="M1217 459L1250 433" stroke="black" stroke-miterlimit="10"/>
    <path d="M1250 433L1280 502" stroke="black" stroke-miterlimit="10"/>
    <path d="M1280 502L1217 459" stroke="black" stroke-miterlimit="10"/>
    <path d="M1280 502L1337 454" stroke="black" stroke-miterlimit="10"/>
    <path d="M1337 454L1329 512" stroke="black" stroke-miterlimit="10"/>
    <path d="M1329 512L1280 502" stroke="black" stroke-miterlimit="10"/>
    <path d="M1329 512L1393 486" stroke="black" stroke-miterlimit="10"/>
    <path d="M1377 520L1329 512" stroke="black" stroke-miterlimit="10"/>
    <path d="M1370 581L1329 512" stroke="black" stroke-miterlimit="10"/>
    <path d="M1329 512L1302 570" stroke="black" stroke-miterlimit="10"/>
    <path d="M1302 570L1370 581" stroke="black" stroke-miterlimit="10"/>
    <path d="M1302 570L1280 502" stroke="black" stroke-miterlimit="10"/>
    <path d="M1280 502L1232 556" stroke="black" stroke-miterlimit="10"/>
    <path d="M1232 556L1302 570" stroke="black" stroke-miterlimit="10"/>
    <path d="M1223 497L1232 556" stroke="black" stroke-miterlimit="10"/>
    <path d="M1223 497L1280 502" stroke="black" stroke-miterlimit="10"/>
    <path d="M1217 459L1223 497" stroke="black" stroke-miterlimit="10"/>
    <path d="M1223 497L1169 511" stroke="black" stroke-miterlimit="10"/>
    <path d="M1169 511L1217 459" stroke="black" stroke-miterlimit="10"/>
    <path d="M1151 467L1169 511" stroke="black" stroke-miterlimit="10"/>
    <path d="M1169 511L1113 493" stroke="black" stroke-miterlimit="10"/>
    <path d="M1113 493L1105 530" stroke="black" stroke-miterlimit="10"/>
    <path d="M1105 530L1169 511" stroke="black" stroke-miterlimit="10"/>
    <path d="M1169 511L1191 546" stroke="black" stroke-miterlimit="10"/>
    <path d="M1191 546L1223 497" stroke="black" stroke-miterlimit="10"/>
    <path d="M1191 546L1232 556" stroke="black" stroke-miterlimit="10"/>
    <path d="M1232 556L1202 562" stroke="black" stroke-miterlimit="10"/>
    <path d="M1202 562L1191 546" stroke="black" stroke-miterlimit="10"/>
    <path d="M1169 511L1137 570" stroke="black" stroke-miterlimit="10"/>
    <path d="M1137 570L1105 530" stroke="black" stroke-miterlimit="10"/>
    <path d="M1137 570L1191 546" stroke="black" stroke-miterlimit="10"/>
    <path d="M1191 546L1176 586" stroke="black" stroke-miterlimit="10"/>
    <path d="M1176 586L1202 562" stroke="black" stroke-miterlimit="10"/>
    <path d="M1176 586L1137 570" stroke="black" stroke-miterlimit="10"/>
    <path d="M1137 570L1153 607" stroke="black" stroke-miterlimit="10"/>
    <path d="M1153 607L1169 591" stroke="black" stroke-miterlimit="10"/>
    <path d="M1169 591L1137 570" stroke="black" stroke-miterlimit="10"/>
    <path d="M1169 591L1176 586" stroke="black" stroke-miterlimit="10"/>
    <path d="M1137 570L1082 589" stroke="black" stroke-miterlimit="10"/>
    <path d="M1082 589L1105 530" stroke="black" stroke-miterlimit="10"/>
    <path d="M1105 530L1065 507" stroke="black" stroke-miterlimit="10"/>
    <path d="M1065 507L1052 550" stroke="black" stroke-miterlimit="10"/>
    <path d="M1052 550L1105 530" stroke="black" stroke-miterlimit="10"/>
    <path d="M1052 550L1082 589" stroke="black" stroke-miterlimit="10"/>
    <path d="M1082 589L1117 605" stroke="black" stroke-miterlimit="10"/>
    <path d="M1117 605L1137 570" stroke="black" stroke-miterlimit="10"/>
    <path d="M1117 605L1153 607" stroke="black" stroke-miterlimit="10"/>
    <path d="M1153 607L1137 624" stroke="black" stroke-miterlimit="10"/>
    <path d="M1137 624L1117 605" stroke="black" stroke-miterlimit="10"/>
    <path d="M1117 605L1110 634" stroke="black" stroke-miterlimit="10"/>
    <path d="M1110 634L1137 624" stroke="black" stroke-miterlimit="10"/>
    <path d="M887 535L911 555" stroke="black" stroke-miterlimit="10"/>
    <path d="M911 555L916 516" stroke="black" stroke-miterlimit="10"/>
    <path d="M911 555L934 533" stroke="black" stroke-miterlimit="10"/>
    <path d="M1052 550L1035 524" stroke="black" stroke-miterlimit="10"/>
    <path d="M1035 524L1003 549" stroke="black" stroke-miterlimit="10"/>
    <path d="M1003 549L1052 550" stroke="black" stroke-miterlimit="10"/>
    <path d="M991 530L1003 549" stroke="black" stroke-miterlimit="10"/>
    <path d="M1005 547L978 571" stroke="black" stroke-miterlimit="10"/>
    <path d="M991 530L978 571" stroke="black" stroke-miterlimit="10"/>
    <path d="M978 571L959 546" stroke="black" stroke-miterlimit="10"/>
    <path d="M959 546L991 530" stroke="black" stroke-miterlimit="10"/>
    <path d="M959 546L964 532" stroke="black" stroke-miterlimit="10"/>
    <path d="M934 533L959 546" stroke="black" stroke-miterlimit="10"/>
    <path d="M959 546L945 556" stroke="black" stroke-miterlimit="10"/>
    <path d="M945 556L934 533" stroke="black" stroke-miterlimit="10"/>
    <path d="M934 533L923 567" stroke="black" stroke-miterlimit="10"/>
    <path d="M923 567L945 556" stroke="black" stroke-miterlimit="10"/>
    <path d="M945 556L978 571" stroke="black" stroke-miterlimit="10"/>
    <path d="M978 571L946 587" stroke="black" stroke-miterlimit="10"/>
    <path d="M946 587L945 556" stroke="black" stroke-miterlimit="10"/>
    <path d="M923 567L946 587" stroke="black" stroke-miterlimit="10"/>
    <path d="M911 555L923 567" stroke="black" stroke-miterlimit="10"/>
    <path d="M923 567L905 578" stroke="black" stroke-miterlimit="10"/>
    <path d="M905 578L911 555" stroke="black" stroke-miterlimit="10"/>
    <path d="M1003 549L1025 589" stroke="black" stroke-miterlimit="10"/>
    <path d="M1025 589L1052 550" stroke="black" stroke-miterlimit="10"/>
    <path d="M1025 589H1082" stroke="black" stroke-miterlimit="10"/>
    <path d="M1082 589L1079 640" stroke="black" stroke-miterlimit="10"/>
    <path d="M1079 640L1117 605" stroke="black" stroke-miterlimit="10"/>
    <path d="M1079 640L1110 634" stroke="black" stroke-miterlimit="10"/>
    <path d="M1110 634L1079 652" stroke="black" stroke-miterlimit="10"/>
    <path d="M1079 652V640" stroke="black" stroke-miterlimit="10"/>
    <path d="M1079 640L1058 634" stroke="black" stroke-miterlimit="10"/>
    <path d="M1058 634L1043 656" stroke="black" stroke-miterlimit="10"/>
    <path d="M1043 656L1079 652" stroke="black" stroke-miterlimit="10"/>
    <path d="M1079 652L1058 634" stroke="black" stroke-miterlimit="10"/>
    <path d="M1058 634L1082 589" stroke="black" stroke-miterlimit="10"/>
    <path d="M1082 589L1035 614" stroke="black" stroke-miterlimit="10"/>
    <path d="M1035 614L1058 634" stroke="black" stroke-miterlimit="10"/>
    <path d="M1035 614L1025 589" stroke="black" stroke-miterlimit="10"/>
    <path d="M1025 589L1017 631" stroke="black" stroke-miterlimit="10"/>
    <path d="M1017 631L1035 614" stroke="black" stroke-miterlimit="10"/>
    <path d="M1017 631L1058 634" stroke="black" stroke-miterlimit="10"/>
    <path d="M1017 631L1043 656" stroke="black" stroke-miterlimit="10"/>
    <path d="M992 595L1025 589" stroke="black" stroke-miterlimit="10"/>
    <path d="M992 595L1003 549" stroke="black" stroke-miterlimit="10"/>
    <path d="M978 571L992 595" stroke="black" stroke-miterlimit="10"/>
    <path d="M978 571L983 602" stroke="black" stroke-miterlimit="10"/>
    <path d="M983 602L992 595" stroke="black" stroke-miterlimit="10"/>
    <path d="M992 595L1017 631" stroke="black" stroke-miterlimit="10"/>
    <path d="M1017 631L992 637" stroke="black" stroke-miterlimit="10"/>
    <path d="M992 637V595" stroke="black" stroke-miterlimit="10"/>
    <path d="M983 602L992 637" stroke="black" stroke-miterlimit="10"/>
    <path d="M992 637L1021 654" stroke="black" stroke-miterlimit="10"/>
    <path d="M1021 654L1017 631" stroke="black" stroke-miterlimit="10"/>
    <path d="M1021 654L1043 656" stroke="black" stroke-miterlimit="10"/>
    <path d="M1000 642L1017 631" stroke="black" stroke-miterlimit="10"/>
    <path d="M1000 642L992 652" stroke="black" stroke-miterlimit="10"/>
    <path d="M992 652L1021 654" stroke="black" stroke-miterlimit="10"/>
    <path d="M1021 654L1038 672" stroke="black" stroke-miterlimit="10"/>
    <path d="M1038 672L1043 656" stroke="black" stroke-miterlimit="10"/>
    <path d="M1038 672L1030 686" stroke="black" stroke-miterlimit="10"/>
    <path d="M1030 686L1021 654" stroke="black" stroke-miterlimit="10"/>
    <path d="M1021 654L1009 679" stroke="black" stroke-miterlimit="10"/>
    <path d="M1009 679L992 652" stroke="black" stroke-miterlimit="10"/>
    <path d="M1009 679L1030 686" stroke="black" stroke-miterlimit="10"/>
    <path d="M1009 679H985" stroke="black" stroke-miterlimit="10"/>
    <path d="M985 679L992 652" stroke="black" stroke-miterlimit="10"/>
    <path d="M985 679L997 692" stroke="black" stroke-miterlimit="10"/>
    <path d="M997 692L1009 679" stroke="black" stroke-miterlimit="10"/>
    <path d="M1009 679L1027 703" stroke="black" stroke-miterlimit="10"/>
    <path d="M1027 703L1030 686" stroke="black" stroke-miterlimit="10"/>
    <path d="M1027 703L997 692" stroke="black" stroke-miterlimit="10"/>
    <path d="M997 692L983 697" stroke="black" stroke-miterlimit="10"/>
    <path d="M983 697L985 679" stroke="black" stroke-miterlimit="10"/>
    <path d="M983 697L985 715" stroke="black" stroke-miterlimit="10"/>
    <path d="M985 715L1009 706" stroke="black" stroke-miterlimit="10"/>
    <path d="M1009 706L985 697" stroke="black" stroke-miterlimit="10"/>
    <path d="M1009 706L997 692" stroke="black" stroke-miterlimit="10"/>
    <path d="M1009 706L1027 703" stroke="black" stroke-miterlimit="10"/>
    <path d="M1027 703L1025 722" stroke="black" stroke-miterlimit="10"/>
    <path d="M1025 722L1009 706" stroke="black" stroke-miterlimit="10"/>
    <path d="M1009 706L1011 734" stroke="black" stroke-miterlimit="10"/>
    <path d="M1011 734L1025 722" stroke="black" stroke-miterlimit="10"/>
    <path d="M1025 722V739" stroke="black" stroke-miterlimit="10"/>
    <path d="M1025 739L1011 734" stroke="black" stroke-miterlimit="10"/>
    <path d="M1025 739L1006 751" stroke="black" stroke-miterlimit="10"/>
    <path d="M1006 751L1011 734" stroke="black" stroke-miterlimit="10"/>
    <path d="M1006 751L991 739" stroke="black" stroke-miterlimit="10"/>
    <path d="M991 739L1011 734" stroke="black" stroke-miterlimit="10"/>
    <path d="M1011 734L985 715" stroke="black" stroke-miterlimit="10"/>
    <path d="M985 715L991 739" stroke="black" stroke-miterlimit="10"/>
    <path d="M946 587L983 602" stroke="black" stroke-miterlimit="10"/>
    <path d="M983 602L961 614" stroke="black" stroke-miterlimit="10"/>
    <path d="M961 614L946 587" stroke="black" stroke-miterlimit="10"/>
    <path d="M961 614L992 637" stroke="black" stroke-miterlimit="10"/>
    <path d="M992 637H959" stroke="black" stroke-miterlimit="10"/>
    <path d="M959 637L961 613" stroke="black" stroke-miterlimit="10"/>
    <path d="M961 613L945 626" stroke="black" stroke-miterlimit="10"/>
    <path d="M945 626L946 587" stroke="black" stroke-miterlimit="10"/>
    <path d="M946 587L919 610" stroke="black" stroke-miterlimit="10"/>
    <path d="M919 610L923 567" stroke="black" stroke-miterlimit="10"/>
    <path d="M905 578L919 610" stroke="black" stroke-miterlimit="10"/>
    <path d="M910 555L899 568" stroke="black" stroke-miterlimit="10"/>
    <path d="M899 568L905 578" stroke="black" stroke-miterlimit="10"/>
    <path d="M899 568L890 583" stroke="black" stroke-miterlimit="10"/>
    <path d="M890 583L905 578" stroke="black" stroke-miterlimit="10"/>
    <path d="M905 578L899 599" stroke="black" stroke-miterlimit="10"/>
    <path d="M899 599L890 581" stroke="black" stroke-miterlimit="10"/>
    <path d="M899 599L919 610" stroke="black" stroke-miterlimit="10"/>
    <path d="M919 610L945 626" stroke="black" stroke-miterlimit="10"/>
    <path d="M945 626L959 637" stroke="black" stroke-miterlimit="10"/>
    <path d="M959 637L978 654" stroke="black" stroke-miterlimit="10"/>
    <path d="M978 654L992 637" stroke="black" stroke-miterlimit="10"/>
    <path d="M978 654L961 672" stroke="black" stroke-miterlimit="10"/>
    <path d="M961 672L959 637" stroke="black" stroke-miterlimit="10"/>
    <path d="M959 637L937 659" stroke="black" stroke-miterlimit="10"/>
    <path d="M937 659L961 672" stroke="black" stroke-miterlimit="10"/>
    <path d="M961 672L957 691" stroke="black" stroke-miterlimit="10"/>
    <path d="M957 691L941 688" stroke="black" stroke-miterlimit="10"/>
    <path d="M941 688L961 672" stroke="black" stroke-miterlimit="10"/>
    <path d="M937 659L941 688" stroke="black" stroke-miterlimit="10"/>
    <path d="M959 637H930" stroke="black" stroke-miterlimit="10"/>
    <path d="M930 637L945 626" stroke="black" stroke-miterlimit="10"/>
    <path d="M919 610L930 637" stroke="black" stroke-miterlimit="10"/>
    <path d="M930 637L937 659" stroke="black" stroke-miterlimit="10"/>
    <path d="M937 659L916 663" stroke="black" stroke-miterlimit="10"/>
    <path d="M916 663L930 637" stroke="black" stroke-miterlimit="10"/>
    <path d="M930 637L909 645" stroke="black" stroke-miterlimit="10"/>
    <path d="M909 645L916 663" stroke="black" stroke-miterlimit="10"/>
    <path d="M916 663L886 652" stroke="black" stroke-miterlimit="10"/>
    <path d="M886 652L909 645" stroke="black" stroke-miterlimit="10"/>
    <path d="M909 645L895 619" stroke="black" stroke-miterlimit="10"/>
    <path d="M895 619L919 610" stroke="black" stroke-miterlimit="10"/>
    <path d="M919 610L909 645" stroke="black" stroke-miterlimit="10"/>
    <path d="M895 619L899 599" stroke="black" stroke-miterlimit="10"/>
    <path d="M890 583L886 604" stroke="black" stroke-miterlimit="10"/>
    <path d="M886 604L899 599" stroke="black" stroke-miterlimit="10"/>
    <path d="M886 604L895 619" stroke="black" stroke-miterlimit="10"/>
    <path d="M895 619L876 616" stroke="black" stroke-miterlimit="10"/>
    <path d="M876 616L886 604" stroke="black" stroke-miterlimit="10"/>
    <path d="M886 604L866 598" stroke="black" stroke-miterlimit="10"/>
    <path d="M866 598L876 616" stroke="black" stroke-miterlimit="10"/>
    <path d="M866 598L891 582" stroke="black" stroke-miterlimit="10"/>
    <path d="M866 598L848 610" stroke="black" stroke-miterlimit="10"/>
    <path d="M848 610L864 618" stroke="black" stroke-miterlimit="10"/>
    <path d="M864 618L866 598" stroke="black" stroke-miterlimit="10"/>
    <path d="M864 618L876 616" stroke="black" stroke-miterlimit="10"/>
    <path d="M876 616L860 627" stroke="black" stroke-miterlimit="10"/>
    <path d="M860 627L864 618" stroke="black" stroke-miterlimit="10"/>
    <path d="M848 610L860 627" stroke="black" stroke-miterlimit="10"/>
    <path d="M860 627L839 625" stroke="black" stroke-miterlimit="10"/>
    <path d="M839 625L848 610" stroke="black" stroke-miterlimit="10"/>
    <path d="M839 625L849 640" stroke="black" stroke-miterlimit="10"/>
    <path d="M849 640L860 627" stroke="black" stroke-miterlimit="10"/>
    <path d="M860 627L868 650" stroke="black" stroke-miterlimit="10"/>
    <path d="M868 650L849 640" stroke="black" stroke-miterlimit="10"/>
    <path d="M868 650L886 652" stroke="black" stroke-miterlimit="10"/>
    <path d="M886 652L877 639" stroke="black" stroke-miterlimit="10"/>
    <path d="M877 639L868 650" stroke="black" stroke-miterlimit="10"/>
    <path d="M877 639L860 627" stroke="black" stroke-miterlimit="10"/>
    <path d="M876 616L877 639" stroke="black" stroke-miterlimit="10"/>
    <path d="M877 639L895 619" stroke="black" stroke-miterlimit="10"/>
    <path d="M895 619L886 652" stroke="black" stroke-miterlimit="10"/>
    <path d="M916 663L942 687" stroke="black" stroke-miterlimit="10"/>
    <path d="M886 652L887 672" stroke="black" stroke-miterlimit="10"/>
    <path d="M887 672L868 650" stroke="black" stroke-miterlimit="10"/>
    <path d="M868 650L866 674" stroke="black" stroke-miterlimit="10"/>
    <path d="M866 674L888 672" stroke="black" stroke-miterlimit="10"/>
    <path d="M888 672L881 697" stroke="black" stroke-miterlimit="10"/>
    <path d="M881 697L866 674" stroke="black" stroke-miterlimit="10"/>
    <path d="M866 674L865 697" stroke="black" stroke-miterlimit="10"/>
    <path d="M865 697H881" stroke="black" stroke-miterlimit="10"/>
    <path d="M881 697L866 715" stroke="black" stroke-miterlimit="10"/>
    <path d="M865 697L866 715" stroke="black" stroke-miterlimit="10"/>
    <path d="M866 715L892 718" stroke="black" stroke-miterlimit="10"/>
    <path d="M892 718L881 697" stroke="black" stroke-miterlimit="10"/>
    <path d="M881 697H912" stroke="black" stroke-miterlimit="10"/>
    <path d="M912 697L888 672" stroke="black" stroke-miterlimit="10"/>
    <path d="M888 672L916 663" stroke="black" stroke-miterlimit="10"/>
    <path d="M916 663L912 697" stroke="black" stroke-miterlimit="10"/>
    <path d="M912 697L942 687" stroke="black" stroke-miterlimit="10"/>
    <path d="M942 687L930 707" stroke="black" stroke-miterlimit="10"/>
    <path d="M930 707L912 697" stroke="black" stroke-miterlimit="10"/>
    <path d="M930 707L953 705" stroke="black" stroke-miterlimit="10"/>
    <path d="M953 705L942 687" stroke="black" stroke-miterlimit="10"/>
    <path d="M957 691L953 705" stroke="black" stroke-miterlimit="10"/>
    <path d="M953 705L944 718" stroke="black" stroke-miterlimit="10"/>
    <path d="M944 718L930 707" stroke="black" stroke-miterlimit="10"/>
    <path d="M930 707L921 716" stroke="black" stroke-miterlimit="10"/>
    <path d="M921 716L944 718" stroke="black" stroke-miterlimit="10"/>
    <path d="M921 717L912 697" stroke="black" stroke-miterlimit="10"/>
    <path d="M912 697L892 718" stroke="black" stroke-miterlimit="10"/>
    <path d="M891 716H921" stroke="black" stroke-miterlimit="10"/>
    <path d="M891 716L909 730" stroke="black" stroke-miterlimit="10"/>
    <path d="M909 730L921 716" stroke="black" stroke-miterlimit="10"/>
    <path d="M909 730L908 716" stroke="black" stroke-miterlimit="10"/>
    <path d="M908 717L912 697" stroke="black" stroke-miterlimit="10"/>
    <path d="M866 715L875 730" stroke="black" stroke-miterlimit="10"/>
    <path d="M875 730L891 716" stroke="black" stroke-miterlimit="10"/>
    <path d="M891 716L894 748" stroke="black" stroke-miterlimit="10"/>
    <path d="M894 748L875 730" stroke="black" stroke-miterlimit="10"/>
    <path d="M894 748L909 730" stroke="black" stroke-miterlimit="10"/>
    <path d="M909 730L924 741" stroke="black" stroke-miterlimit="10"/>
    <path d="M924 741L921 716" stroke="black" stroke-miterlimit="10"/>
    <path d="M921 716L936 730" stroke="black" stroke-miterlimit="10"/>
    <path d="M936 730L924 741" stroke="black" stroke-miterlimit="10"/>
    <path d="M936 730L944 718" stroke="black" stroke-miterlimit="10"/>
    <path d="M944 718L940 751" stroke="black" stroke-miterlimit="10"/>
    <path d="M940 751L924 741" stroke="black" stroke-miterlimit="10"/>
    <path d="M936 730L940 751" stroke="black" stroke-miterlimit="10"/>
    <path d="M940 751L930 764" stroke="black" stroke-miterlimit="10"/>
    <path d="M930 764L924 741" stroke="black" stroke-miterlimit="10"/>
    <path d="M924 741L917 765" stroke="black" stroke-miterlimit="10"/>
    <path d="M917 765L930 764" stroke="black" stroke-miterlimit="10"/>
    <path d="M917 765L907 757" stroke="black" stroke-miterlimit="10"/>
    <path d="M907 757L924 741" stroke="black" stroke-miterlimit="10"/>
    <path d="M909 730L907 757" stroke="black" stroke-miterlimit="10"/>
    <path d="M907 757L894 768" stroke="black" stroke-miterlimit="10"/>
    <path d="M894 768V746" stroke="black" stroke-miterlimit="10"/>
    <path d="M894 746L907 757" stroke="black" stroke-miterlimit="10"/>
    <path d="M894 768L877 764" stroke="black" stroke-miterlimit="10"/>
    <path d="M877 764L892 747" stroke="black" stroke-miterlimit="10"/>
    <path d="M892 747L871 752" stroke="black" stroke-miterlimit="10"/>
    <path d="M871 752L877 764" stroke="black" stroke-miterlimit="10"/>
    <path d="M875 730L871 752" stroke="black" stroke-miterlimit="10"/>
    <path d="M871 752L866 715" stroke="black" stroke-miterlimit="10"/>
    </g>
    <defs>
    <clipPath id="clip0_114_1248">
    <rect width="1363" height="846" fill="white"/>
    </clipPath>
    </defs>
    </svg>

        
        
        `, "Digital Humanities", 962, 528, 1590, 750);
    }

    lock("Digital Humanities");

    connect("Projetos", "Digital Humanities");
    if (!exist("Projeto Humanidades Digitais")) {
        newidoc("https://www.ranoya.com/pt/humanidades/?temptheme=cleantext&nomenu=true", "Projeto Humanidades Digitais", 840, 810, 2640, 840);
    }
    connect("Digital Humanities", "Projeto Humanidades Digitais");

    if (!exist("Bibliografia Digital Humanities")) {
        newidoc("https://www.ranoya.com/pt/canvasbiblioteka/?titulo=Humanidades%20Digitais&p=t&bg=eceef4&fg=555555&filtra=_DHumanities", "Bibliografia Digital Humanities", 660, 810, 3630, 840);
    }

    if (!exist("Bibliografia Conceitos em Digital Humanities")) {
        newidoc("https://www.ranoya.com/pt/canvasbiblioteka/?titulo=Conceitos&p=t&bg=eceef4&fg=555555&filtra=_DHConcept", "Bibliografia Conceitos em Digital Humanities", 660, 810, 4440, 840);
    }

    if (!exist("Bibliografia Cultura e Digital Humanities")) {
        newidoc("https://www.ranoya.com/pt/canvasbiblioteka/?titulo=Cultura&p=t&bg=eceef4&fg=555555&filtra=_DHCulture", "Bibliografia Cultura e Digital Humanities", 660, 810, 5250, 840);
    }

    if (!exist("Expressões das Digital Humanities")) {
        newidoc("https://www.ranoya.com/pt/canvasbiblioteka/?titulo=Express%C3%B5es%20das%20Digital%20Humanities&p=t&bg=eceef4&fg=555555&filtra=_DHExpressions", "Expressões das Digital Humanities", 660, 810, 6060, 840);
    }

    connect("Bibliografia Cultura e Digital Humanities", "Expressões das Digital Humanities");
    connect("Bibliografia Cultura e Digital Humanities", "Bibliografia Conceitos em Digital Humanities");
    connect("Bibliografia Digital Humanities", "Bibliografia Conceitos em Digital Humanities");
    connect("Bibliografia Digital Humanities", "Projeto Humanidades Digitais");

    if (!exist("Glossários")) {
        newidoc("https://omnidocs.vercel.app/glossario/?&p=t&fg=53506b&bg=fbe4dd&filtra=&titulo=Gloss%C3%A1rios", "Glossários", 660, 810, 810, 840);
    }

    connect("Glossários", "Digital Humanities");

    center("Projeto Humanidades Digitais");
}

window.bibliografiaDHGeral = function () {
    if (!exist("Bibliografia Digital Humanities")) {
        newidoc("https://www.ranoya.com/pt/canvasbiblioteka/?titulo=Humanidades%20Digitais&p=t&bg=eceef4&fg=555555&filtra=_DHumanities", "Bibliografia Digital Humanities", 660, 810, 3630, 840);
    }

    connect("Bibliografia Digital Humanities", "Bibliografia Conceitos em Digital Humanities");
    connect("Bibliografia Digital Humanities", "Projeto Humanidades Digitais");
    connect("Glossários", "Digital Humanities");
    center("Bibliografia Digital Humanities");
}

window.bibliografiaDHConceitos = function () {
    if (!exist("Bibliografia Conceitos em Digital Humanities")) {
        newidoc("https://www.ranoya.com/pt/canvasbiblioteka/?titulo=Conceitos&p=t&bg=eceef4&fg=555555&filtra=_DHConcept", "Bibliografia Conceitos em Digital Humanities", 660, 810, 4440, 840);
    }

    connect("Bibliografia Cultura e Digital Humanities", "Bibliografia Conceitos em Digital Humanities");
    connect("Bibliografia Digital Humanities", "Bibliografia Conceitos em Digital Humanities");
    center("Bibliografia Conceitos em Digital Humanities");

}

window.bibliografiaDHCultura = function () {
    if (!exist("Bibliografia Cultura e Digital Humanities")) {
        newidoc("https://www.ranoya.com/pt/canvasbiblioteka/?titulo=Cultura&p=t&bg=eceef4&fg=555555&filtra=_DHCulture", "Bibliografia Cultura e Digital Humanities", 660, 810, 5250, 840);
    }

    connect("Bibliografia Cultura e Digital Humanities", "Bibliografia Conceitos em Digital Humanities");
    center("Bibliografia Cultura e Digital Humanities");
}

window.bibliografiaDHExpressoes = function () {
    if (!exist("Expressões das Digital Humanities")) {
        newidoc("https://www.ranoya.com/pt/canvasbiblioteka/?titulo=Express%C3%B5es%20das%20Digital%20Humanities&p=t&bg=eceef4&fg=555555&filtra=_DHExpressions", "Expressões das Digital Humanities", 660, 810, 6060, 840);
    }

    connect("Bibliografia Cultura e Digital Humanities", "Expressões das Digital Humanities");
    center("Expressões das Digital Humanities")
    
}

window.glossarios = function () {
    if (!exist("Glossários")) {
        newidoc("https://omnidocs.vercel.app/glossario/?&p=t&fg=53506b&bg=fbe4dd&filtra=&titulo=Gloss%C3%A1rios", "Glossários", 660, 810, 810, 840);
    }

    connect("Glossários", "Digital Humanities");
    center("Glossários");
}

window.projetomidiasoftware = function () {
    if (!exist("Mídia+Software")) {
        svg("https://visse.vercel.app/assets/covers/EstudosMidiaSoftware.svg", "Mídia+Software", 962, 528, 1590, -1050);
    }
    lock("Mídia+Software");
    connect("Mídia+Software", "Digital Humanities");

    if (!exist("Estudos em Mídia/Software")) {
        newidoc("https://www.ranoya.com/pt/midiasoftware/?nomenu=true&temptheme=cleantext", "Estudos em Mídia/Software", 840, 810, 2640, -1050);
    }

    if (!exist("Bibliografia Estudos em Mídia/Software")) {
        newidoc("https://www.ranoya.com/pt/canvasbiblioteka/?titulo=Estudos%20em%20M%C3%ADdia/Software&p=t&bg=eceef4&fg=555555&filtra=_ems", "Bibliografia Estudos em Mídia/Software", 660, 810, 3630, -1050);
    }

    connect("Bibliografia Estudos em Mídia/Software", "Estudos em Mídia/Software");
    connect("Mídia+Software", "Estudos em Mídia/Software");
    connect("Mídia+Software", "Projetos");
    center("Estudos em Mídia/Software");
}

window.bibliografiaems = function () {
    if (!exist("Bibliografia Estudos em Mídia/Software")) {
        newidoc("https://www.ranoya.com/pt/canvasbiblioteka/?titulo=Estudos%20em%20M%C3%ADdia/Software&p=t&bg=eceef4&fg=555555&filtra=_ems", "Bibliografia Estudos em Mídia/Software", 660, 810, 3630, -1050);
    }

    connect("Bibliografia Estudos em Mídia/Software", "Estudos em Mídia/Software");
    center("Bibliografia Estudos em Mídia/Software");
}

window.grupodepesquisa = function () {

    if (!exist("Publicações")) {
        newidoc("https://www.ranoya.com/pt/canvasbiblioteka/?titulo=Publica%C3%A7%C3%B5es%20do%20Grupo&p=t&bg=eceef4&fg=555555&filtra=(Artigo|Cap%C3%ADtulo|Livro)%20Ranoya", "Publicações", 660, 810, -450, -2040);
    }
    
    if (!exist("Teses e Dissertações")) {
        newidoc("https://www.ranoya.com/pt/canvasbiblioteka/?titulo=Teses%20e%20Disserta%C3%A7%C3%B5es&p=t&bg=eceef4&fg=555555&filtra=(Mestrado|Doutorado)%20Ranoya", "Teses e Dissertações", 660, 810, -1320, -2040);
    }
        
    if (!exist("Grupo de Pesquisa")) {
        newidoc("https://www.ranoya.com/pt/grupodc/?temptheme=cleantext&nomenu=true", "Grupo de Pesquisa", 1050, 810, 420, -2040);
        
    }

    connect("Publicações", "Grupo de Pesquisa");
    connect("Teses e Dissertações", "Publicações");
    connect("Periódicos", "Publicações");
    center("Grupo de Pesquisa");


}


window.periodicos = function () {
    
    if (!exist("Periódicos")) {
        newidoc("https://www.ranoya.com/pt/grupodc/periodicos.html?titulo=Peri%C3%B3dicos&bg=eceef4&fg=555555", "Periódicos", 660, 990, -450, -3300);
    }
    connect("Periódicos", "Publicações");
    center("Periódicos");

}

window.openmenu = function (id, dados) {
        var el = document.getElementById(id);
        el.innerHTML =
            `
            <style>

                

                .menu_menuopt {
                
                display: flex;
                flex-direction: column;
                align-items: start;
                height: 100%;
                background-color: var(--panel-border);
                
                }

                .menu_menuopt div {

                cursor: pointer;
                font-size: 14px;
                line-height: 14px;
                padding-top: 20px;
                padding-bottom: 20px;
                height: auto;
                width: 100%;
                color: var(--text);
                background-color: var(--panel-border);
                padding-left: 20px;
                padding-right: 30px;
                border-top: 1px dotted var(--muted);
                }

                .menu_menuopt div:last-child {
                  border-bottom: 1px dotted var(--muted);
                }

                .menu_menuopt div:hover {
                background-color: var(--win-header);
                }

                .menu_menuopt div.secao {
                cursor: default;
                background-color: var(--accent);
                color: var(--bg);
                }

                .menu_menuopt div.secao:hover {
                background-color: var(--accent);
                cursor: default;
                }


            </style>

            <div class="menu_menuopt">
                <div class="secao">Grupo</div>
                <div onclick="window.grupodepesquisa();">Sobre o Grupo</div>
                <div onclick="window.agendas();">Agendar Orientação</div>

                <div class="secao">Projetos</div>
                <div onclick="window.mapaprojetos();">Pesquisa em Estética da Interação</div>
                <div onclick="window.projetomidiasoftware();">Estudos em Mídia/Software</div>
                <div onclick="window.projetonarrativas();">Narrativas Interativas</div>
                <div onclick="window.projetodigitalhumanities();">Digital Humanities</div>
                <div onclick="window.relatorios();">Relatórios</div>

                <div class="secao">Recursos</div>
                <div onclick="window.acervos();">Acervos e Materiais</div>
                <div onclick="window.recursos();">Recursos de IA</div>
                <div onclick="window.quadro();">Quadro Compartilhado</div>
                                
                <div class="secao">Outros</div>
                <div onclick="window.nomenu();">Fecha Menu</div>
            </div>
          
          
          
          
            `;
        
}

window.acervos = function () {
    if (!exist("Acervos e MAteriais")) {
        newidoc("https://docs.superhuman.com/embed/dvr6S_yBtg/_sulQQ3r5?hideSections=true", "Acervos e Materiais", 960, 930, 1590, 3780);
    }
    connect("Acervos e Materiais", "Projetos");
    connect("Acervos e Materiais", "Notebooks");
    center("Acervos e MAteriais");
}
      
window.relatorios = function () {
    if (!exist("Relatório Estética da Interação")) {
        newidoc("https://www.ranoya.com/pt/pesquisa/jornadacompleta.php?nomenu=true&temptheme=cleantext", "Relatório Estética da Interação", 1440, 810, 4440, -2040);
    }

    if (!exist("Relatório Futuro")) {
        newidoc("https://www.ranoya.com/pt/futuro/relatorio.php?nomenu=true&temptheme=cleantext", "Relatório Futuro", 1410, 810, 6000, -2040);
    }
    connect("Estética da Interação", "Relatório Estética da Interação");
    connect("Relatório Futuro", "Relatório Estética da Interação");
    center("Relatório Estética da Interação")
}

window.agendas = function () {
    
    if (!exist("Agenda Ranoya")) {
        newidoc("https://calendar.google.com/calendar/u/0/embed?height=600&wkst=2&ctz=America/Recife&showPrint=0&showTitle=0&showTabs=0&showCalendars=0&showTz=0&mode=WEEK&src=Z3VpbGhlcm1lLnJhbm95YUB1ZnBlLmJy&src=ZXEzbG0wNTk4OTFxdmljaWxjM2FkNGVjMWdAZ3JvdXAuY2FsZW5kYXIuZ29vZ2xlLmNvbQ&src=Y19jbGFzc3Jvb20zYjMwN2ZlNkBncm91cC5jYWxlbmRhci5nb29nbGUuY29t&src=dWZwZS5icl9jbGFzc3Jvb21iNDhlNTAwMUBncm91cC5jYWxlbmRhci5nb29nbGUuY29t&src=dWZwZS5icl9jbGFzc3Jvb203ZTc3N2UxMEBncm91cC5jYWxlbmRhci5nb29nbGUuY29t&src=dWZwZS5icl9jbGFzc3Jvb20yZjhjMmE2YkBncm91cC5jYWxlbmRhci5nb29nbGUuY29t&src=dWZwZS5icl9jbGFzc3Jvb202Njk1YjljMUBncm91cC5jYWxlbmRhci5nb29nbGUuY29t&src=dWZwZS5icl9jbGFzc3Jvb203ZjU0MmJlYkBncm91cC5jYWxlbmRhci5nb29nbGUuY29t&src=Y19jbGFzc3Jvb20yMWU2YTkyNUBncm91cC5jYWxlbmRhci5nb29nbGUuY29t&src=Y19jbGFzc3Jvb21lNDI3ZWIyYkBncm91cC5jYWxlbmRhci5nb29nbGUuY29t&src=Y19jbGFzc3Jvb21kMjY2MzBhOUBncm91cC5jYWxlbmRhci5nb29nbGUuY29t&src=dWZwZS5icl9jbGFzc3Jvb21hOWNlOGE0NUBncm91cC5jYWxlbmRhci5nb29nbGUuY29t&src=cmFub3lhQGdtYWlsLmNvbQ&src=cHQuYnJhemlsaWFuI2hvbGlkYXlAZ3JvdXAudi5jYWxlbmRhci5nb29nbGUuY29t&color=%23D81B60&color=%23F6BF26&color=%239E69AF&color=%23c00077&color=%238E24AA&color=%237986CB&color=%23616161&color=%23808e15&color=%237986CB&color=%237CB342&color=%239E69AF&color=%230043ae&color=%23009688&color=%230B8043", "Agenda Ranoya", 1050, 810, 420, -1050);
    }

    if (!exist("Agendamento")) {
        newidoc("https://calendar.google.com/calendar/u/0/appointments/schedules/AcZssZ0Yd7hzjGj6WZ2cv2a1QseBLt7fQfnpPKoJewZapi9o025rriwDAObP2Ly9ZyXe6uIepld1OarR?gv=true", "Agendamento", 1050, 810, -840, -1050);
    }

    connect("Grupo de Pesquisa", "Agenda Ranoya");
    connect("Agenda Ranoya", "Agendamento");

    center("Agendamento");
}

window.quadro = function () {
    if (!exist("Quadro")) {
        newidoc("https://www.tldraw.com/f/vYokaPVx1n2Bp4HGdi-eT?d=v-222.0.1372.847.Ll9N-241MP2hPHObskmz2", "Quadro", 1530, 1050, -2160, -90);
    }

    center("Quadro");
}

window.codaplay = function () {
    if (!exist("Coda Playground")) {
        newidoc('https://docs.superhuman.com/embed/Tua_hUol4P/_suOvudPW?viewMode=embedplay', 'Coda Playground', 1530, 960, -2160, 1110);
    }

    center("Coda Playground");
}

window.tutoriais = function () {
    if (!exist("Tutoriais")) {
        newidoc("https://omnidocs.vercel.app/materiais/recursos/?bg=f9dbad&nomenu=true&titulo=Instru%C3%A7%C3%B5es%20e%20Tutoriais&filtra=Tutoriais", "Tutoriais", 660, 930, 2760, 4860);
    }
    center("Tutoriais");
}

window.recursos = function () {
    if (!exist("Notebooks")) {
        newidoc("https://omnidocs.vercel.app/materiais/recursos/?&nomenu=true&titulo=Bibliografias%20em%20NotebookLM&filtra=NotebookLM", "Notebooks", 660, 930, 2760, 3780);
        
    }
    connect("Acervos e Materiais", "Notebooks");
    if (!exist("Skills")) {
        newidoc("https://omnidocs.vercel.app/materiais/recursos/?&nomenu=true&titulo=Skills%20de%20IA&filtra=Skill", "Skills", 660, 930, 3630, 3780);
    }
    connect("Skills", "Notebooks");
    center("Notebooks");
}

window.notebookslm = function () {
    if (!exist("Notebooks")) {
        newidoc("https://omnidocs.vercel.app/materiais/recursos/?&nomenu=true&titulo=Bibliografias%20em%20NotebookLM&filtra=NotebookLM", "Notebooks", 660, 930, 2760, 3780);
    }
    connect("Skills", "Notebooks");
    connect("Acervos e Materiais", "Notebooks");
    center("Notebooks");
}

window.materiaisdepesquisa = function () { 
    if (!exist("Materiais de Pesquisa")) {
        newidoc("https://omnidocs.vercel.app/materiais/recursos/?bg=afffcb&filtra=dashboards&nomenu=true&titulo=Materiais%20de%20Pesquisa", "Materiais de Pesquisa", 660, 810, -180, 840);
        center("Materiais de Pesquisa");
    }
}

window.materiaiscep = function () {
    if (!exist("CEP")) {
        newidoc("https://omnicode.vercel.app/canvas/poe.html?start=MODELOS%20CEP&text=5b212c&accent=f5844f&source=https://docs.google.com/spreadsheets/d/1K821gEs1HUvW4brTu_VRziZ6nr1wPvItNMQz5P3srtg/edit?gid=1427240092#gid=1427240092", "CEP", 660, 930, 690, 3780);
    }

    center("CEP");
}

window.marcabancas = function () {
    if (!exist("Bancas")) {
        newidoc("https://omnicode.vercel.app/canvas/poe.html?start=BANCAS&text=5b212c&accent=f5844f&source=https://docs.google.com/spreadsheets/d/1K821gEs1HUvW4brTu_VRziZ6nr1wPvItNMQz5P3srtg/edit?gid=1427240092#gid=1427240092", "Bancas", 660, 930, -210, 3780);
    }

    center("Bancas");
}

window.poepesq = function () {

    if (!exist("Citações")) {
        newidoc("https://poepesquisa.vercel.app/csv/?title=COLAB&json=https://docs.google.com/spreadsheets/d/1OAFTp3hglr3zj-cQzXJUqV-QROtaWtSYnCuGjwZIM5Y/edit#gid=88153848&custommenu=https://docs.google.com/spreadsheets/d/1OAFTp3hglr3zj-cQzXJUqV-QROtaWtSYnCuGjwZIM5Y/edit#gid=1204780574&textos=https://docs.google.com/spreadsheets/d/1d9eKw82lnM5GvVkBUe8wLcHSxpmDm5B6dUqWRbazOik/edit#gid=1493544759&plugins=https://docs.google.com/spreadsheets/d/1OAFTp3hglr3zj-cQzXJUqV-QROtaWtSYnCuGjwZIM5Y/edit#gid=2135951357&files=https://docs.google.com/spreadsheets/d/1OAFTp3hglr3zj-cQzXJUqV-QROtaWtSYnCuGjwZIM5Y/edit#gid=0&run=true&nofocus=true&startcommand=", "Citações", 1170, 930, 4500, 3780);
    }

    connect("Notebooks", "Citações");
    center("Citações");
}

window.calendario = function () {
    if (!exist("Calendário")) {
        newidoc("https://docs.superhuman.com/embed/zqwbHc-iSo/_su01AsSm?hideSections=true", "Calendário", 1110, 810, -2160, -1050);
    }

    center("Calendário");
}

let getcssv = function (v) {
    return getComputedStyle(document.documentElement).getPropertyValue(v).slice(1);
}

window.poe = function () {
  if (!exist("POE")) {

    let b = getcssv("--bg");
    let t = getcssv("--text");
    let a = getcssv("--accent");
    let m = getcssv("--muted");
    let pb = getcssv("--panel-border");
    let wh = getcssv("--win-header");

    newidoc(`https://omnicode.vercel.app/canvas/poe.html?text=${t}&accent=${a}&muted=${m}&bg=${b}&panel-border=${pb}&win-header=${wh}&source=https://docs.google.com/spreadsheets/d/1K821gEs1HUvW4brTu_VRziZ6nr1wPvItNMQz5P3srtg/edit?gid=1427240092#gid=1427240092`, "POE");
    widget("POE");
    setPosition("POE", "60%", "50%", "20%", "20%");
    lock("POE");
  }

}

window.togglepoe = function () {
            if (!exist("POE")) {
                    window.poe();
                  } else {
                    remove("POE");
                  }
}

window.aulasoutros = function () {
  if (!exist("Aulas Online")) {

    newidoc("https://slidelines.vercel.app/timelineh/?&filtra=githubpoet-&inverttopicos=true&startmiddle=true&startvisible=true&allblocks=true&pattern=true&allowverticalscroll=true&timeheight=110&followbg=true&file=https://docs.google.com/spreadsheets/d/1Hja-7ozKTpcfhVX9sc3FkDH-NLj_RXllFIDTO8EIFV0/edit?gid=958227439#gid=958227439&theme=https://slidelines.vercel.app/styles/pensadoresdc.css", "Aulas Online", 1530, 960, -2160, 2190);

  }

  center("Aulas Online");
  
}

window.refp5js = function () {
    if (!exist("Referência P5")) {
        newidoc("https://p5js.org/reference/", "Referência P5", 1530, 960, -3900, 1110);
    }

    center("Referência P5");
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

window.ferramentas = function () {

    if (!exist("Ferramentas")) {
        newidoc("https://visse.vercel.app/ferramentas/paralaxe2.html?fg=ffffff&cv=793e3eee&bg=f19b71&filtra=", "Ferramentas", 799, 943, 5880, 3780);
    }

    center("Ferramentas");
}

// Menu antigo desligado
/*
window.nomenu = function () {
        localStorage.setItem('permamenu', 'desligado');
        remove("Menu (F1)");
}

window.menu = function () {
        localStorage.setItem('permamenu', 'aberto');
        if (!exist("Menu (F1)")) {
          run("Menu (F1)", "openmenu", {}, 250, 450, "80%", "5%");
        }
        widget("Menu (F1)");
}

document.addEventListener('keydown', function (e) {
    if (e.key === 'F1' || e.keyCode == 112) {

      e.cancelBubble = true;
      e.cancelable = true;
      e.stopPropagation();
      e.preventDefault();
      e.returnValue = false;

      menu();
    }
});

  
if (typeof localStorage.getItem('firsttime') == 'undefined' || localStorage.getItem('firsttime') == null || localStorage.getItem('firsttime') == '' || localStorage.getItem('permamenu') == "aberto") {
    localStorage.setItem('firsttime', "foi");
    menu();
}

*/

let nap = true;
let inspectwin = false;
let devmstate = "normal";
let pintura = false;

document.addEventListener('keydown', function (e) {


    
            if (e.key === 'F4' || e.keyCode == 115) {

                   e.cancelBubble = true;
                    e.cancelable = true;
                    e.stopPropagation();
                    e.preventDefault();
                    e.returnValue = false;

                if (!nap) {
                    snap();
                    nap = true;
                } else {
                    nosnap();
                    nap = false;
                }
            }
  
            if (e.key === 'F6' || e.keyCode == 117) {

                   e.cancelBubble = true;
                    e.cancelable = true;
                    e.stopPropagation();
                    e.preventDefault();
                    e.returnValue = false;

                if (!pintura) {
                    pintura = true;
                    draw();
                } else {
                    pintura = false;
                    removedraw();
                }
            }
  
            if (event.ctrlKey && event.key === '/') {
                  // Evita comportamentos padrão do navegador, se houver
                  e.cancelBubble = true;
                        e.cancelable = true;
                        e.stopPropagation();
                        e.preventDefault();
                        e.returnValue = false;
              
                  if (!exist("POE")) {
                    window.poe();
                  } else {
                    remove("POE");
                  }
            }

  
  
});


supermenubar("GRUPO DE PESQUISA INTEGRADA EM DESIGN + COMPUTAÇÃO <b style='color: var(--accent); font-weight: bolder;'>[D+C]</b>");
registermenu(30, "PROJETOS", [ 
    { label: "Grupo de Pesquisa", run: "window.grupodepesquisa()" },
    { label: "--" },
    { label: 'Pesquisa "Guarda-Chuva"', run: "window.mapaprojetos()" },
    { label: "--" },
    { label: "Narrativas Interativas", run: "window.projetonarrativas()" },
    { label: "Digital Humanities", run: "window.projetodigitalhumanities()" },
    { label: "Estudos em Mídia/Software", run: "window.projetomidiasoftware()" },
    { label: "ART/ANC/ODE", run: "window.arte()" },
    { label: "Futuro do Design", run: "window.projetofuturo()" },
    { label: "A Escrita Dinâmica", run: "window.escritadin()" },
    { label: "--" },
    { label: "Relatórios", run: "window.relatorios()" }

]);
registermenu(120, "BIBLIOGRAFIAS", [
    { label: "Anotações de leituras em NotebookLM", run: "window.notebookslm()" },
    { label: "--" },
    { label: "Biblioteca Completa", run: "window.biblioteca()" },
    { label: "--" },
    { label: "Bibliografia sobre Narrativas", run: "window.bibliografianarrativa()" },
    { label: "Bibliografia sobre Mídia+Software", run: "window.bibliografiaems()" },
    { label: "Bibliografia de Digital Humanities", run: "window.bibliografiaDHGeral()" },
    { label: "Bibliografia de Conceitos em Digital Humanities", run: "window.bibliografiaDHConceitos()" },
    { label: "Bibliografia de Aspectos Culturais nas Digital Humanities", run: "window.bibliografiaDHCultura()" },
    { label: "Bibliografia sobre Expressões das Digital Humanities", run: "window.bibliografiaDHExpressoes()" },
    { label: "Bibliografia de Poéticas Computacionais", run: "window.bibliografiapoetica()" },
    { label: "Bibliografia de Construcionismo e STEAM", run: "window.bibliografiaconstrucionismo()" },
    { label: "--" },
    { label: "Glossários", run: "window.glossarios()"},
]);
                                
registermenu(240, "RECURSOS", [
    { label: "Agendar Orientação", run: "window.agendas()" },
    { label: "Marcação de Bancas", run: "window.marcabancas()" },
    { label: "Calendário Acadêmico e de Eventos", run: "window.calendario()" },
    { label: "--" },
    { label: "Quadro Compartilhado", run: "window.quadro()" },
    { label: "Coda Playground", run: "window.codaplay()" },
    { label: "--" },
    { label: "Relação de Periódicos", run: "window.periodicos()" },
    { label: "--" },
    { label: "Acervos e Materiais", run: "window.acervos()" },
    { label: "Instruções e Tutoriais", run: "window.tutoriais()" },
    { label: "Software e Ferramentas", run: "window.ferramentas()" },
    { label: "Recursos de IA", run: "window.recursos()" },
    { label: "Materiais de Pesquisa", run: "window.materiaisdepesquisa()" },
    { label: "Coleção de Citações", run: "window.poepesq()"},
    { label: "--" },
    { label: "Materiais e Modelos da CEP", run: "window.materiaiscep()" },
    { label: "--" },
    { label: "Aulas de Programação Online", run: "aulasoutros()"}
    
    
]);

registermenu(330, "CANVAS", [
    { label: "Limpa a tela", run: "removeall()" },
    { label: "--" },
    { label: "Zoom 100%", run: "setZoom(1)" },
    { label: "Zoom 75%", run: "setZoom(.75)" },
    { label: "Zoom 65%", run: "setZoom(.65)"},
    { label: "Zoom 50%", run: "setZoom(.5)" },
    { label: "--" },
    { label: "Anotações", run: "draw()" },
    { label: "--" },
    { label: "Command Palette", run: "window.poe()" },
    { label: "--" },
    { label: "Linha de Comando", run: "floatdevmode()" }
]);


miniMap();
setZoom(.8);
grupodepesquisa();
highlight();
