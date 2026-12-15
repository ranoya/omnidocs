setTempTheme("light");
setTransparentBackground();
setZoom(.35);
multicolor();
groovy();
centerControls();
nodev();


svg(`https://omnidocs.vercel.app/canvas/postit1980.svg`, "Postit 1980", 399, 254, 317, 1100);

lock("Postit 1980");



svg(`https://omnidocs.vercel.app/canvas/postitSarabanda.svg`, "Postit Sarabanda", 474, 249, -3461, -991);

lock("Postit Sarabanda");


polaroid("https://omnifolio.vercel.app/omnifiles/atari800_computer.png", "Computador Atari 800, 1979", "Atari 800", 350, 340, 300, 300);

newidoc("https://www.ranoya.com/Art/Singles/1980.html?bgcolor=417cd7&fcolor=FFFFFF", "1980", 600, 500, 600, 700);
connect("Atari 800", "1980");
lock("Atari800");
lock("1980");

polaroid("https://omnifolio.vercel.app/omnifiles/manual_Atari800_VideoEasel.jpg", "Video Easel, 1979", "Video Easel", 400, 550, -300, -200);
connect("Atari 800", "Video Easel");
lock("Video Easel");

polaroid("https://www.youtube.com/embed/mnznqaGYc-U?si=V1cubWhP-TyMbbI_", "Demonstração do Video Easel, 1979", "Demo", 670, 500, 230, -320);
connect("Demo", "Video Easel");
connect("Demo", "Atari 800");

polaroid("https://omnifolio.vercel.app/omnifiles/Sharp_HotBit_MSX_computer.jpg", "Computador MSX Sharp Hotbit HB-8000, 1985", "MSX", 500, 350, 1780, 681);


polaroid("https://omnifolio.vercel.app/omnifiles/computers_Apple2_cgi.png", "Computador Apple II, 1979", "Apple II", 500, 490, 1050, 50);

connect("1980", "MSX");
connect("1980", "Apple II");
connect("1980", "Atari 800");
lock("MSX");
lock("Apple II");

svg(`https://omnidocs.vercel.app/canvas/postitAtariBasic.svg`, "Postit Atari BASIC", 362, 260, -798, 306);
lock("Postit Atari BASIC");

newframe("https://namco.vercel.app/a8/?cart=bas.c", "BASIC", 560, 450, -600, 450);
connect("BASIC", "Atari 800");
lock("BASIC");

newframe("https://slidelines.vercel.app/timelineh/?inverttopicos=true&allblocks=true&startmiddle=true&pattern=true&allowverticalscroll=true&timeheight=110&followbg=true&file=https://docs.google.com/spreadsheets/d/1Hja-7ozKTpcfhVX9sc3FkDH-NLj_RXllFIDTO8EIFV0/edit?gid=745718333#gid=745718333&theme=https://slidelines.vercel.app/level/altsmall.css", "Computação Pessoal", 700, 650, 970, -690);

connect("Computação Pessoal", "Atari 800");
connect("Computação Pessoal", "MSX");
connect("Computação Pessoal", "Apple II");


newframe("https://namco.vercel.app/sx/?DISK_FILES=print2.bas&BASIC_RUN=print2.bas", "10 Print, MSX", 600, 450, 2300, 100);
connect("10 Print, MSX", "MSX");
lock("10 Print");

newframe("https://apple2ts.com/?appmode=embed&crtdistort=off&color=amber&scanlines=on&ghosting=off&text=TO%20MAGIC%20%3ASTART%20%3AANGLE%20%3AINC%20%3AN%0AFORWARD%20%3ASTART%20RIGHT%20%3AANGLE%0AIF%20%3AN%20%3D%200%20%5BSTOP%5D%0AMAGIC%20%3ASTART%20%2B%20%3AINC%20%3AANGLE%20%3AINC%20%3AN%20-%201%0AEND%0A%0AMAGIC%205%20135%203%2040%0A%0A#https://namco.vercel.app/a2/disk/Apple_LOGO.dsk", "Logo", 600, 400, 1900, -400);
connect("Logo", "Apple II");
lock("Logo");

svg(`https://omnidocs.vercel.app/canvas/postitLogo.svg`, "Postit Logo", 240, 443, 3640, -417);
lock("Postit Logo");

newframe("https://namco.vercel.app/sx/?ROM=logo.rom", "MSX Logo", 595, 438, 3201, -657);
connect("Logo", "MSX Logo");
connect("10 Print, MSX", "MSX Logo");


polaroid("https://www.youtube.com/embed/m9joBLOZVEo?si=sUP37vdG5LHp5c-H", "Demonstração do 10 PRINT original, em um computador Commodore 64", "C64 10 PRINT", 500, 360, -450, 1000);
connect("C64 10 PRINT", "BASIC");
connect("C64 10 PRINT", "10 Print, MSX");
lock("C64 10 PRINT");

svg(`https://omnidocs.vercel.app/canvas/postitExpiritae.svg`, "Postit Expiritae", 268, 300, 1183, 1789);
lock("Postit Expiritae");

newidoc("https://artndcode.vercel.app/Singles/pathwavesexpiritae.html?fcolor=44FFFF&bgcolor=4272cf", "Pathwaves Expiritae", 600, 500, 900, 2000);
connect("1980", "Pathwaves Expiritae");
lock("Pathwaves Expiritae");


polaroid("https://www.youtube.com/embed/Pz5MQ8DTvKI?si=vn8FMNZaRCiqUVHL", "A comunidade de Arte Generativa Brasileira e o Processing Community Day Brasil, 2021", "Processing", 600, 400, -40, 1530);

newidoc("https://www.ranoya.com/pt/futuro/pcdpapertimeline.php", "PCD", 1100, 476, -560, 2880);

lock("PCD");
connect("PCD", "Processing");

connect("Processing", "Pathwaves Expiritae");
lock("Processing");

svg(`https://omnidocs.vercel.app/canvas/postitFuturo.svg`, "Postit Futuro", 258, 320, -569, 2282);
lock("Postit Futuro");

newidoc("https://www.ranoya.com/pt/futuro/?nomenu=true&temptheme=cleantext", "Futuro", 600, 600, -870, 1830);

lock("Futuro");


newidoc("https://booklines.vercel.app/livros/javascript/?go=", "Livro", 670, 890, -2480, 2100);
connect("Futuro", "Livro");
lock("Livro");


newframe("https://omnidocs.vercel.app/docs/designgenerativo", "Design Generativo", 501, 528, -1490, 2920);
connect("Futuro", "Design Generativo");
connect("Livro", "Design Generativo");
lock("Design Generativo");

newidoc("https://artegerativabrasileira.vercel.app/", "Arte Generativa Brasileira", 600, 800, 830, 2800);
connect("Processing", "Arte Generativa Brasileira");
connect("Pathwaves Expiritae", "Arte Generativa Brasileira");
lock("Arte Generativa Brasileira");


polaroid("https://omnifolio.vercel.app/omnifiles/ibm-pc-5150.webp", "Computador IBM PC XT, 1981", "PC-XT", 516, 579, -1322, -665);

newframe("https://namco.vercel.app/interfaces/?rom=tp3", "Turbo Pascal 3.0", 500, 360, -1948, 1501);

connect("Turbo Pascal 3.0", "PC-XT");
connect("Futuro", "PC-XT");
connect("Futuro", "Turbo Pascal 3.0");
connect("PC-XT", "Computação Pessoal");
lock("Turbo Pascal 3.0");
lock("PC-XT");
lock("Computação Pessoal");

    

svg(`https://omnidocs.vercel.app/canvas/postitBBS.svg`, "Postit TheDraw", 290, 214, 2035, -1298);
lock("Postit TheDraw");


polaroid("https://winworldpc.com/res/img/screenshots/4x-2a6c50c90e0131fad1624943cf6d4d22-Thedraw%204%20-%20Tron.png", "TheDraw 4.0, 1991 - Editor de arte ASCII e animações ANSI, utilizadas na construção de artes para os Bulletin Board Systems (BBS)", "TheDraw", 642, 466, 2211, -1194);
lock("TheDraw");

connect("PC-XT", "TheDraw");
newframe(
  "https://omniboards.vercel.app/?limita=0&titulo=BBS&subtitulo=Bullet%20Board%20Systems&filtra=_BBSs&nomenu=true&contentonly=true&nomenu=true&contentonly=true",
  "BBS",

  615,
  732,
  3569, 615
);

connect("BBS", "PC-XT");
connect("BBS", "TheDraw");
lock("BBS");

polaroid("https://www.youtube.com/embed/mLkINlXCd7c?si=ZNAe2-2iZqwsOeAH", "Bullet Board Systems eram sistemas de comunicação digital que funcionavam em modo texto - a internet antes da internet.", "Modem", 569, 424, 4426, 143);
connect("Modem", "BBS");
lock("Modem");



polaroid("https://omnifolio.vercel.app/omnifiles/fractint.png", "Software Fractint para criação de fractais", "Fractint", 331, 307, -1908, 429);
lock("Fractint");


svg(`https://omnidocs.vercel.app/canvas/postitCamaleao.svg`, "Postit Fractal", 474, 249, -2992, 865);

lock("Postit Fractal");

polaroid("https://omnifolio.vercel.app/fractais/camaleaonamaiormuvuca_17770185844_o.jpg", "Camaleão na Maior Muvuca, 2007", "Fractais", 600, 360, -2798, 991);

lock("Fractais");

connect("Fractint", "PC-XT");
connect("Fractais", "Fractint");


polaroid("https://www.youtube.com/embed/xFlPWVOdGzw?si=rutAgPaKpkF1FImc", "TORUS.BAS, exemplo distribuído junto com o Borland Turbo Basic, um dos primeiros ambientes de programação usados no PC", "Turbo Basic", 500, 360, -2469, -62);
connect("Turbo Basic", "PC-XT");
connect("Turbo Pascal 3.0", "Turbo Basic");
lock("Turbo Basic");

newframe("https://slidelines.vercel.app/timelineh/?allblocks=true&startvisible=true&allowverticalscroll=true&followbg=true&timeheight=190&file=https://docs.google.com/spreadsheets/d/1Hja-7ozKTpcfhVX9sc3FkDH-NLj_RXllFIDTO8EIFV0/edit#gid=1569220645&theme=https://slidelines.vercel.app/level/arte.css", "Arte Generativa", 600, 780, 1600, 1400);
connect("Arte Generativa", "Pathwaves Expiritae");
connect("Arte Generativa", "1980");
connect("Arte Generativa", "Processing");
lock("Arte Generativa");

polaroid("https://omnifolio.vercel.app/omnifiles/Knowlton_1967_ComputerNudeStudiesInPerceptionI_b.jpg", "Computer Nude Kenneth C. Knowlton & Leon D. Harmon, 1967", "Precursores", 600, 366, 2540, 1480);
lock("Precursores");

newidoc("https://drive.google.com/file/d/1r04hsY6pYs6uj1u21SRQQxSctQz-dG_O/preview", "ASCII Art", 650, 800, 2350, 2180);

connect("ASCII Art", "Precursores");
connect("Arte Generativa", "Precursores");
lock("ASCII Art");


polaroid("https://namco.vercel.app/flash/?file=cortex/cortexmain.swf", "Cortex #1 - Revista eletrônica de poesia digital, editada e publicada em 2003 junto aos poetas Thiago R. e Lúcio Agra", "Cortex", 600, 500, 3200, 3100);
lock("Cortex");

newidoc(
  "https://drive.google.com/file/d/1yNAfpLxgX3xW1JQtY2KSI2xsSiLSV8K_/preview",
  "Erthos Albino de Souza",
  650, 800, 3250, 2000
);
lock("Erthos Albino de Souza");

connect("BBS", "ASCII Art");
connect("Arte Generativa", "Arte Generativa Brasileira");
connect("Cortex", "Arte Generativa Brasileira");
connect("ASCII Art", "Erthos Albino de Souza")
connect("Cortex", "Erthos Albino de Souza");
connect("Precursores", "Erthos Albino de Souza");

polaroid("https://revistavariavel.com/Banner-variavel.jpg", "Revista Variável, 2026, criada pela artista Monica Rizzolli como forma de dar voz à comunidade brasileira de artistas que trabalham com arte-tecnologia, e mais especificamente com programação criativa", "Variável", 600, 300, 230, 3800);

connect("Variável", "Cortex");
connect("Variável", "Arte Generativa Brasileira");
connect("Variável", "Processing");
lock("Variável");


newidoc("https://compoetica.github.io/", "Compoética", 1020, 825, -1480, 3850);
connect("Variável", "Compoética");
connect("Processing", "Compoética");
connect("Futuro", "Compoética");
connect("Arte Generativa Brasileira", "Compoética");
lock("Compoética");

polaroid("https://omnifolio.vercel.app/omnifiles/interface_arteria8_2.jpg", "Revista Artéria #8, 2003. Revista experimental de poesia criada em 1975 por Omar Khouri e Paulo Miranda. Sua edição #8 foi publicada online, com desenvolvimento do artista e pesquisador Fabio FON.", "Artéria #8", 530, 438, 4246, 3610);
lock("Artéria #8");
connect("Artéria #8", "Variável");
connect("Artéria #8", "Cortex");
connect("Artéria #8", "Erthos Albino de Souza");

polaroid("https://omnifolio.vercel.app/omnifiles/01wfd.jpg", "Sintetizador Korg 01/W", "Korg 01/W", 495, 244, -2748, -484);
polaroid("https://omnifolio.vercel.app/omnifiles/ballade25.png", "Software de composição musical Ballade 2.5 que acompanhava a placa de som Roland LAPD-1", "Ballade 2.5", 352, 276, -3003, 268);
polaroid("https://omnifolio.vercel.app/omnifiles/cakewalk35.png", "Sequencer Cakewalk 3.5", "Cakewalk 3.5", 360, 328, -3413, -202);

connect("PC-XT", "Korg 01/W");
connect("Korg 01/W", "Ballade 2.5");
connect("Korg 01/W", "Cakewalk 3.5");

lock("Korg 01/W");
lock("Ballade 2.5");
lock("Cakewalk 3.5");

newidoc("https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/tracks/soundcloud%253Atracks%253A249238319&color=%23ff5500&auto_play=false&hide_related=false&show_comments=true&show_user=true&show_reposts=false&show_teaser=true&visual=true", "Sarabanda", 568, 223, -3199, -852);
connect("Sarabanda", "Korg 01/W");
connect("Sarabanda", "Cakewalk 3.5");
lock("Sarabanda");

connect("Fractais", "1980");
connect("1980", "Pathwaves Expiritae");

polaroid("https://omnifolio.vercel.app/omnifiles/videotexto_1.jpg", "Videotexto, TELESP, 1983", "Videotexto", 504, 391, 4378, 909);
connect("Videotexto", "Modem");
connect("Videotexto", "BBS");

center("1980");



setTimeout(function () {

    tilt();

}, 30000);

setTimeout(function () {

    tilt();

}, 60000);



