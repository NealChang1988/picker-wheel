export const SITE_NAME = "Pick and Wheel";

const D = "\u2013";

export const DISCLAIMER = {
  en: "This tool picks at random. If you run a draw with prizes, check your local rules yourself.",
  es: "Esta herramienta elige al azar. Si haces un sorteo con premios, consulta tú mismo las normas de tu zona.",
  fr: "Cet outil choisit au hasard. Si tu organises un tirage avec des lots à gagner, renseigne-toi toi-même sur les règles locales.",
  ja: "このツールはランダムに選びます。賞品のある抽選をする場合は、お住まいの地域のルールをご自身で確認してください。",
};

export const COIN_NOTE = {
  en: "For fun and fair decisions, not for betting.",
  es: "Para decidir de forma divertida y justa, no para apostar.",
  fr: "Pour décider de façon amusante et équitable, pas pour parier.",
  ja: "楽しく公平に決めるためのもので、賭けには使えません。",
};

export const TD_NOTE = {
  en: "Pick dares that are safe, legal, and fun for everyone. Skip any you don't like.",
  es: "Elige retos que sean seguros, legales y divertidos para todos. Salta los que no te gusten.",
};

export const RNG_SENTENCE = {
  en: "Every pick uses your browser's secure random generator.",
  es: "Cada elección usa el generador aleatorio seguro de tu navegador.",
  fr: "Chaque tirage utilise le générateur aléatoire sécurisé de ton navigateur.",
  ja: "選ぶたびに、ブラウザの安全な乱数生成機能を使っています。",
};

export const ABOUT_LINE = "This site is for everyday choices and games. It is not a gambling site.";

export const GROUP_TOOLS = {
  wheels: ["wheel", "yesno", "numwheel", "food", "td"],
  pick: ["name", "list", "team", "card", "pair", "seat"],
  numbers: ["coin", "dice", "rng", "letter", "decision", "date", "state"],
  play: ["rps", "bracket", "draft"],
};

export const GROUP_LABELS = {
  en: { wheels: "Wheels", pick: "Pick & Shuffle", numbers: "Numbers & Chance", play: "Play & Tournaments" },
  es: { wheels: "Ruletas", pick: "Sortear y mezclar", numbers: "Números y azar", play: "Juegos y torneos" },
  fr: { wheels: "Roues", pick: "Tirer et mélanger", numbers: "Nombres et hasard", play: "Jeux et tournois" },
  ja: { wheels: "ルーレット", pick: "抽選・並べ替え", numbers: "数字・コイン・サイコロ", play: "遊び・大会" },
};

export const ENGLISH_ONLY = new Set(["rps", "bracket", "decision", "date", "state", "pair", "draft", "seat"]);

export const BACKLINKS = {
  "/coin-flip/": [["/rock-paper-scissors/", "Rock Paper Scissors"], ["/online-decision-ball/", "Online Yes/No Decision Ball"]],
  "/dice-roller/": [["/rock-paper-scissors/", "Rock Paper Scissors"]],
  "/yes-or-no-wheel/": [["/rock-paper-scissors/", "Rock Paper Scissors"], ["/online-decision-ball/", "Online Yes/No Decision Ball"]],
  "/food-wheel/": [["/online-decision-ball/", "Online Yes/No Decision Ball"]],
  "/random-number-generator/": [["/random-date-generator/", "Random Date Generator"], ["/random-state-generator/", "Random State Generator"]],
  "/random-letter-generator/": [["/random-date-generator/", "Random Date Generator"], ["/random-state-generator/", "Random State Generator"]],
  "/list-randomizer/": [["/random-state-generator/", "Random State Generator"], ["/draft-order-generator/", "Draft Order Generator"]],
  "/random-name-picker/": [["/random-pair-generator/", "Random Pair Generator"], ["/random-seat-generator/", "Random Seat Generator"]],
  "/random-team-generator/": [["/bracket-generator/", "Bracket Generator"], ["/random-pair-generator/", "Random Pair Generator"], ["/draft-order-generator/", "Draft Order Generator"], ["/random-seat-generator/", "Random Seat Generator"]],
  "/number-wheel/": [["/random-seat-generator/", "Random Seat Generator"]],
};

export const LASTMOD = {
  "/": "2027-01-02",
  "/coin-flip/": "2027-01-02",
  "/dice-roller/": "2027-01-02",
  "/yes-or-no-wheel/": "2027-01-02",
  "/food-wheel/": "2027-01-02",
  "/random-number-generator/": "2027-01-02",
  "/random-letter-generator/": "2027-01-02",
  "/list-randomizer/": "2027-01-02",
  "/random-name-picker/": "2027-01-02",
  "/random-team-generator/": "2027-01-02",
  "/number-wheel/": "2027-01-02",
  "/rock-paper-scissors/": "2027-01-02",
  "/bracket-generator/": "2027-01-02",
  "/online-decision-ball/": "2027-01-02",
  "/random-date-generator/": "2027-01-02",
  "/random-state-generator/": "2027-01-02",
  "/random-pair-generator/": "2027-01-02",
  "/draft-order-generator/": "2027-01-02",
  "/random-seat-generator/": "2027-01-02",
  "/privacy": "2027-01-02",
};

export const FEATURED = {
  en: ["wheel", "name", "coin", "dice", "rng", "team"],
  es: ["wheel", "name", "coin", "dice", "rng", "team"],
  fr: ["wheel", "name", "coin", "dice", "rng"],
  ja: ["wheel", "name", "coin", "dice", "rng", "team"],
};

export const RELATED = {
  wheel: ["name", "yesno", "numwheel", "food", "team"],
  name: ["wheel", "list", "team", "numwheel"],
  list: ["name", "team", "wheel", "rng"],
  coin: ["yesno", "dice", "rng", "wheel"],
  yesno: ["coin", "wheel", "dice", "food"],
  letter: ["rng", "numwheel", "dice", "wheel"],
  rng: ["numwheel", "dice", "letter", "coin", "name"],
  numwheel: ["rng", "wheel", "dice", "name"],
  dice: ["coin", "rng", "card", "letter"],
  card: ["dice", "coin", "rng", "list"],
  team: ["name", "list", "wheel", "rng"],
  food: ["wheel", "yesno", "coin", "numwheel"],
  td: ["wheel", "yesno", "coin", "name"],
  rps: ["coin", "dice", "yesno", "bracket"],
  bracket: ["draft", "pair", "rps", "team"],
  decision: ["yesno", "coin", "food", "rps"],
  date: ["state", "rng", "letter", "seat"],
  state: ["date", "letter", "rng", "list"],
  pair: ["team", "name", "seat", "draft"],
  draft: ["list", "bracket", "pair", "team"],
  seat: ["pair", "team", "numwheel", "name"],
};

export const RELATED_FALLBACK = ["wheel", "name", "coin", "dice", "rng"];

export const LIST_TOOLS = new Set(["wheel", "name", "list", "team", "food", "td"]);
export const WHEEL_TOOLS = new Set(["wheel", "yesno", "numwheel", "food", "td"]);

function page(path, lang, tool, title, keyword, description, extra = {}) {
  return {
    path,
    lang,
    tool,
    title,
    toolName: extra.h1 || title.split(` ${D} `)[0],
    keyword,
    description,
    h1: extra.h1 || title,
    englishOnly: Boolean(extra.englishOnly),
    extension: Boolean(extra.extension),
  };
}

export const PAGES = [
  page("/", "en", "wheel", `Picker Wheel ${D} Spin to Pick a Random Name or Option`, "picker wheel", "Spin a picker wheel to choose a name or option from your list. Weights, a saved list, and a share link all stay in this browser."),
  page("/random-name-picker/", "en", "name", `Random Name Picker ${D} Pick One or Many Names Fairly`, "random name picker", "A random name picker for classrooms and hosts. Paste a long list, choose how many names, and copy or print the numbered result."),
  page("/list-randomizer/", "en", "list", `List Randomizer ${D} Shuffle Any List in One Click`, "list randomizer", "Use this list randomizer to shuffle a class roll, playlist, or task list. Copy the new order, print it, or download a text file."),
  page("/coin-flip/", "en", "coin", `Coin Flip ${D} Heads or Tails, One Coin or Many`, "coin flip", "Use this coin flip for a fair heads or tails call, or flip many coins and read the counts. The disc is a plain circle with the side name on it."),
  page("/yes-or-no-wheel/", "en", "yesno", `Yes or No Wheel ${D} Spin for a Quick Answer`, "yes or no wheel", "Spin a yes or no wheel when you want a quick answer. Set the yes chance, add Maybe if you want, and read the result on the page."),
  page("/random-letter-generator/", "en", "letter", `Random Letter Generator ${D} Pick a Letter or Spin the Letter Wheel`, "random letter generator", "This random letter generator picks A to Z for word games and class prompts. Exclude letters, use vowels only, or spin a letter wheel."),
  page("/random-number-generator/", "en", "rng", `Random Number Generator ${D} Pick Numbers in Any Range`, "random number generator", "Pick numbers with this random number generator. Set a minimum, a maximum, and how many. Sort them or keep repeats, then copy the list."),
  page("/number-wheel/", "en", "numwheel", `Number Wheel ${D} Spin to Pick a Number`, "number wheel", "Spin a number wheel for seats, questions, or groups. Skip numbers you do not need, then set aside each one after it is picked."),
  page("/dice-roller/", "en", "dice", `Dice Roller ${D} Roll One or Many Dice`, "dice roller", "Use this dice roller when the dice box is in another room. Roll 2d6, d20, d%, or a custom size, then read each face and the total."),
  page("/random-card-generator/", "en", "card", `Random Card Generator ${D} Draw Cards from a Deck`, "random card generator", "Draw cards with this random card generator when you have no physical deck. Take one card or several, with or without putting them back."),
  page("/random-team-generator/", "en", "team", `Random Team Generator ${D} Split a List into Fair Teams`, "random team generator", "A random team generator that splits a roster into groups differing by at most one person. Copy, print, or download the teams."),
  page("/food-wheel/", "en", "food", `Food Wheel ${D} Spin to Decide What to Eat`, "food wheel", "Spin a food wheel when the group cannot agree on a meal. Dinner, lunch, breakfast, and snack each keep their own list on this device."),
  page("/truth-or-dare-wheel/", "en", "td", `Truth or Dare Wheel ${D} Family-Friendly Questions and Dares`, "truth or dare wheel", "Spin a truth or dare wheel, then read a family-friendly question aloud. Easy and Party decks are original, and nothing here is a stunt for show."),
  page("/rock-paper-scissors/", "en", "rps", `Rock Paper Scissors ${D} Play Against the Computer`, "rock paper scissors", "Play Rock Paper Scissors against the computer or a second player. Best of 3 is the default, ties do not count, and the last 10 rounds stay on the page.", { h1: "Rock Paper Scissors", englishOnly: true, extension: true }),
  page("/bracket-generator/", "en", "bracket", `Bracket Generator ${D} Single-Elimination Tournament Brackets`, "bracket generator", "Build a single-elimination bracket from 2 to 64 names. Byes fill a short field, tap the advancing name, then download a PDF or PNG of the chart.", { h1: "Bracket Generator", englishOnly: true, extension: true }),
  page("/online-decision-ball/", "en", "decision", `Online Yes/No Decision Ball ${D} Get a Random Answer`, "online decision ball", "Reveal a random answer from an original yes, maybe, and no set. The question is optional, Yes / No only is even, and the last 10 answers stay listed.", { h1: "Online Yes/No Decision Ball", englishOnly: true, extension: true }),
  page("/random-date-generator/", "en", "date", `Random Date Generator ${D} Pick a Date Between Two Dates`, "random date generator", "Pick a random date between two dates, including both ends. Filter weekdays, exclude up to 100 days, and draw up to 30 dates with leap days kept.", { h1: "Random Date Generator", englishOnly: true, extension: true }),
  page("/random-state-generator/", "en", "state", `Random State Generator ${D} Pick a U.S. State`, "random state generator", "Pick a random U.S. state from the 50 states. Filter by Census region, add Washington, D.C. if you want, and draw again without repeats in the round.", { h1: "Random State Generator", englishOnly: true, extension: true }),
  page("/random-pair-generator/", "en", "pair", `Random Pair Generator ${D} Pair Names for a Group Activity`, "random pair generator", "Pair names for a group activity. An odd list makes one trio by default, you can lock up to 10 pairs, and duplicate names stay as separate people.", { h1: "Random Pair Generator", englishOnly: true, extension: true }),
  page("/draft-order-generator/", "en", "draft", `Draft Order Generator ${D} Set a Random Draft Order`, "draft order generator", "Set a random draft order for 2 to 40 people. Snake reverse is the default, linear order is optional, and locked slots stay put when the rest shuffle.", { h1: "Draft Order Generator", englishOnly: true, extension: true }),
  page("/random-seat-generator/", "en", "seat", `Random Seat Generator ${D} Assign People to Numbered Seats`, "random seat generator", "Assign people to numbered seats. Pin a person, disable a chair, switch to rows of 4, and leave unused seats labeled Open on the printed chart.", { h1: "Random Seat Generator", englishOnly: true, extension: true }),
  page("/es/", "es", "wheel", `Ruleta aleatoria ${D} gira la ruleta con tus opciones`, "ruleta aleatoria", "Gira una ruleta aleatoria con tus nombres u opciones. Los pesos, la lista guardada y el enlace para compartir se quedan en este navegador."),
  page("/es/sortear-nombres/", "es", "name", `Sortear nombres ${D} elige uno o varios al azar`, "sortear nombres", "Sirve para sortear nombres en clase o en una reunión. Pega una lista larga, elige cuántos nombres quieres y copia o imprime el resultado."),
  page("/es/cara-o-cruz/", "es", "coin", `Cara o cruz ${D} lanza una moneda al azar`, "cara o cruz", "Lanza cara o cruz para decidir un turno, o lanza varias monedas y mira el recuento. La ficha es un círculo liso con el nombre del lado."),
  page("/es/dado-online/", "es", "dice", `Dado online ${D} tira uno o varios dados`, "dado online", "Tira un dado online cuando no tienes los dados a mano. Escribe 2d6, d20 o d%, o elige el tamaño, y lee cada cara y el total."),
  page("/es/numero-aleatorio/", "es", "rng", `Generador de números aleatorios ${D} en cualquier rango`, "generador de números aleatorios", "Este generador de números aleatorios elige en el rango que tú marcas. Indica mínimo, máximo y cantidad, y copia el resultado."),
  page("/es/ruleta-de-numeros/", "es", "numwheel", `Ruleta de números ${D} gira y elige un número`, "ruleta de números", "Gira una ruleta de números para asientos, preguntas o grupos. Omite los que no quieras y aparta cada número cuando ya haya salido."),
  page("/es/ruleta-si-o-no/", "es", "yesno", `Ruleta sí o no ${D} respuesta rápida`, "ruleta si o no", "Gira una ruleta si o no cuando quieres una respuesta rápida. Ajusta la opción de sí, añade Quizás si quieres, y lee el resultado en la página."),
  page("/es/letra-aleatoria/", "es", "letter", `Letra aleatoria ${D} elige una letra o gira la ruleta`, "letra aleatoria", "Elige una letra aleatoria para un juego de palabras o una clase. Excluye letras, usa solo vocales o gira una ruleta con el abecedario."),
  page("/es/formar-grupos-aleatorios/", "es", "team", `Formar grupos aleatorios ${D} equipos justos desde una lista`, "formar grupos aleatorios", "Formar grupos aleatorios reparte una lista en equipos que se diferencian como máximo en una persona. Copia, imprime o descarga."),
  page("/es/carta-aleatoria/", "es", "card", `Carta aleatoria ${D} saca cartas de una baraja`, "carta aleatoria", "Saca una carta aleatoria cuando no tienes baraja a mano. Puedes sacar una o varias, devolviéndolas al mazo o dejándolas fuera."),
  page("/es/ruleta-de-comida/", "es", "food", `Ruleta de comida ${D} ¿qué comemos hoy?`, "ruleta de comida", "Gira una ruleta de comida cuando el grupo no se pone de acuerdo. Cena, comida, desayuno y merienda guardan cada uno su lista."),
  page("/es/verdad-o-reto/", "es", "td", `Ruleta de verdad o reto ${D} para toda la familia`, "verdad o reto ruleta", "Gira una verdad o reto ruleta y lee una pregunta apta para toda la familia. Los mazos Fácil y Fiesta son originales y tranquilos."),
  page("/fr/", "fr", "wheel", `Roue aléatoire ${D} fais tourner la roue avec tes choix`, "roue aléatoire", "Fais tourner une roue aléatoire avec tes noms ou tes choix. Les poids, la liste enregistrée et le lien restent dans ce navigateur."),
  page("/fr/tirage-au-sort/", "fr", "name", `Tirage au sort en ligne ${D} choisis un ou plusieurs noms`, "tirage au sort en ligne", "Ce tirage au sort en ligne choisit un ou plusieurs noms dans une longue liste. Copie le résultat numéroté ou imprime-le pour la classe."),
  page("/fr/pile-ou-face/", "fr", "coin", `Pile ou face en ligne ${D} lance une pièce`, "pile ou face en ligne", "Lance pile ou face en ligne pour un tour de rôle, ou lance plusieurs pièces et lis le compte. Le jeton est un cercle simple."),
  page("/fr/de-en-ligne/", "fr", "dice", `Dé en ligne ${D} lance un ou plusieurs dés`, "dé en ligne", "Lance un dé en ligne quand la boîte est restée à la maison. Écris 2d6, d20 ou d%, ou choisis la taille, puis lis le total."),
  page("/fr/nombre-aleatoire/", "fr", "rng", `Générateur de nombre aléatoire ${D} dans n'importe quelle plage`, "générateur de nombre aléatoire", "Ce générateur de nombre aléatoire pioche dans la plage que tu choisis. Indique le minimum, le maximum et combien de nombres."),
  page("/fr/roue-oui-ou-non/", "fr", "yesno", `Roue oui ou non ${D} une réponse rapide`, "roue oui ou non", "Tourne une roue oui ou non pour une réponse rapide. Règle la part de oui, ajoute Peut-être si tu veux, et lis le résultat."),
  page("/fr/lettre-aleatoire/", "fr", "letter", `Lettre aléatoire ${D} tire une lettre ou tourne la roue`, "lettre aléatoire", "Tire une lettre aléatoire pour un jeu de mots ou un cours. Exclus des lettres, garde les voyelles, ou tourne une roue des lettres."),
  page("/ja/", "ja", "wheel", `無料ルーレット作成 ${D} 選択肢を入れて回すだけ`, "ルーレット 無料", "ルーレット 無料で、クラスの名前や食事の候補を入れて回せます。重みを付けることも、選んだ後にその項目を外すこともできます。リストはこの端末だけに保存され、結果は輪の下に大きく出ます。共有リンクに結果は入りません。初めてでも例が入っています。"),
  page("/ja/chusen/", "ja", "name", `抽選ツール ${D} 名前をランダムに選ぶ`, "抽選 ツール", "抽選 ツールは、出席名簿から発表者を一人または複数選びます。重複なしが初期設定で、選んだ名前を名簿から外すこともできます。結果は番号つきで、コピー、CSV、印刷ができます。名簿はこのブラウザの中だけに残ります。例は8人です。入力内容はこの端末に残ります。"),
  page("/ja/coin-toss/", "ja", "coin", `コイントス ${D} オンラインでコインを投げる`, "コイントス", "コイントスは、先にやる人を決めるときや、授業で表と裏の回数を比べるときに使います。1枚でも1000枚でも投げられ、割合と連続した同じ面の長さを表示します。絵は名前の入った円だけです。開くと1枚の結果が出ます。回数はページを開いている間だけです。"),
  page("/ja/dice/", "ja", "dice", `ダイスロール ${D} サイコロを複数振れる`, "ダイス ロール", "ダイス ロールは、ボードゲームやオンラインの授業でサイコロがないときに使います。個数と面と修正値は 2d6+3 のような書き方と連動します。出目は絵で見え、合計と直近の履歴も残ります。最初は2個の6面です。結果はチャットへすぐに貼り付けできます。"),
  page("/ja/ransu/", "ja", "rng", `乱数生成 ${D} 範囲を決めて数字を選ぶ`, "乱数 生成", "乱数 生成は、席番号やゲームの数字を範囲の中から選びます。最小、最大、個数、重複の有無、並べ替え、小数の桁を指定できます。複数のときは合計も出ます。処理はこのブラウザの中だけで完結します。初期値は1から100の5個です。並べた状態で開きます。"),
  page("/ja/number-roulette/", "ja", "numwheel", `数字ルーレット ${D} 回して数字を選ぶ`, "ルーレット 数字", "ルーレット 数字は、1から10のような範囲を輪にして回せます。間隔や除外する数字も指定でき、出た数字を次から外すモードもあります。輪に載るのは200個までです。もっと広い範囲は別の数字ツールへ進んでください。初期表示は1から10の10個です。"),
  page("/ja/junban-gime/", "ja", "list", `順番決め ${D} リストをランダムに並べ替え`, "順番 決め", "順番 決めは、発表の順番や作業リストを混ぜて新しい順序を作ります。空行は数えて飛ばし、先頭の何件だけ残すことも、番号を付けることもできます。結果はコピー、CSV、TXT、印刷に使えます。最初から6件の作業例が入っていて、すぐにそのまま使えます。"),
  page("/ja/team-wake/", "ja", "team", `チーム分け ${D} 名簿をランダムにグループ分け`, "チーム 分け", "チーム 分けは、名簿をチーム数か1チームの人数で分けます。人数の差は最大1人で、余った人は前のチームに入ります。結果は文書へのコピー、印刷、横長の画像、CSVにできます。名簿はこの端末だけに残ります。例は10人を3チームに分けた状態になります。"),
  page("/ja/gohan-roulette/", "ja", "food", `ご飯ルーレット ${D} 今日の食事を決める`, "ご飯 ルーレット", "ご飯 ルーレットは、今日の食事が決まらないときに回します。夜ごはん、昼ごはん、朝ごはん、おやつは別々のリストで、編集も別々に保存されます。夜ごはんの初期リストは12品です。店の名前は出ません。例のリストが入った状態で、すぐに回して決められます。"),
];

export const INFO_PAGES = [
  {
    path: "/about",
    lang: "en",
    tool: null,
    title: "About",
    toolName: "About",
    keyword: "about",
    h1: "About",
    description: "About this free browser site for everyday choices and games. Lists stay on your device, there is no account, and the project is independent.",
  },
  {
    path: "/privacy",
    lang: "en",
    tool: null,
    title: "Privacy",
    toolName: "Privacy",
    keyword: "privacy",
    h1: "Privacy",
    description: "Privacy notes: lists stay in this browser. Google Analytics 4 counts visits with ads off and without query strings. Future ads would be explained here first.",
  },
];

export const NOT_FOUND = {
  path: "/404.html",
  lang: "en",
  tool: null,
  title: "Page not found",
  toolName: "Page not found",
  keyword: "page not found",
  h1: "Page not found",
  description: "This address is a page not found. Go back to the home wheel and choose a tool from the header menu or the links on that page.",
};

export function toolPages() {
  return PAGES;
}

export function contentPages() {
  return [...PAGES, ...INFO_PAGES];
}

export function pagesForLang(lang) {
  return PAGES.filter((item) => item.lang === lang);
}

export function pageByPath(pathname) {
  return contentPages().find((item) => item.path === pathname) || null;
}

export function pageByTool(lang, tool) {
  return PAGES.find((item) => item.lang === lang && item.tool === tool) || null;
}

export function translationSet(tool) {
  return PAGES.filter((item) => item.tool === tool);
}

export function relatedTools(lang, tool) {
  const have = new Set(pagesForLang(lang).map((item) => item.tool));
  if (lang !== "en") {
    for (const key of ENGLISH_ONLY) have.add(key);
  }
  const picked = [];
  for (const key of RELATED[tool] || []) {
    if (key !== tool && have.has(key) && !picked.includes(key)) picked.push(key);
  }
  for (const key of RELATED_FALLBACK) {
    if (picked.length >= 3) break;
    if (key !== tool && have.has(key) && !picked.includes(key)) picked.push(key);
  }
  return picked.slice(0, 5).map((key) => pageByTool(lang, key) || pageByTool("en", key)).filter(Boolean);
}

export function navGroups(lang) {
  const have = new Set(pagesForLang(lang).map((item) => item.tool));
  return ["wheels", "pick", "numbers", "play"].map((id) => {
    const tools = GROUP_TOOLS[id].filter((key) => have.has(key) || (lang !== "en" && ENGLISH_ONLY.has(key))).map((key) => {
      const local = pageByTool(lang, key);
      if (local) return local;
      const english = pageByTool("en", key);
      return english ? { ...english, toolName: `${english.toolName} (English)` } : null;
    }).filter(Boolean);
    return { id, label: GROUP_LABELS[lang][id], tools, plain: tools.length === 1 };
  }).filter((group) => group.tools.length > 0);
}

export function featuredPages(lang) {
  return FEATURED[lang].map((key) => pageByTool(lang, key)).filter(Boolean);
}

export function moreToolGroups(lang) {
  const featured = new Set(FEATURED[lang]);
  return navGroups(lang).map((group) => ({
    ...group,
    tools: group.tools.filter((item) => !featured.has(item.tool)),
  })).filter((group) => group.tools.length > 0);
}

export function absoluteUrl(siteUrl, pagePath) {
  if (pagePath === "/") return `${siteUrl}/`;
  return `${siteUrl}${pagePath}`;
}

export function ogImagePath(tool) {
  return tool ? `/og/${tool}.png` : "/og/default.png";
}
