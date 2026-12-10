import { labels } from "./labels.js";

const INTRO = {
  wheel: {
    en: "Paste a list, spin the wheel, and get one clear pick for class, a meetup, or dinner.",
    es: "Pega una lista, gira la ruleta y obtén una elección clara para la clase, una reunión o la cena.",
    fr: "Colle une liste, fais tourner la roue et obtiens un choix clair pour la classe, une rencontre ou le dîner.",
    ja: "リストを貼り付けて回すと、授業や会合や食事のための一つの結果がはっきり出ます。",
  },
  name: {
    en: "Paste a long list and pick one or many names, with no repeats unless you ask for them.",
    es: "Pega una lista larga y elige uno o varios nombres, sin repetir salvo que tú lo pidas.",
    fr: "Colle une longue liste et choisis un ou plusieurs noms, sans répétition sauf si tu la demandes.",
    ja: "長い名簿を貼り付け、一人または複数を選びます。頼まない限り、同じ名前は出ません。",
  },
  list: {
    en: "Shuffle any list into a new order you can copy, print, or download.",
    ja: "どんなリストも新しい順番に混ぜて、コピー、印刷、ダウンロードできます。",
  },
  coin: {
    en: "Flip one coin or many and see how often each side lands.",
    es: "Lanza una moneda o varias y mira cuántas veces sale cada lado.",
    fr: "Lance une pièce ou plusieurs et vois combien de fois chaque côté tombe.",
    ja: "コインを1枚または何枚も投げて、それぞれの面が何回出たか見られます。",
  },
  yesno: {
    en: "Spin a two-slice wheel when you want a quick yes or no.",
    es: "Gira una ruleta de dos partes cuando quieres un sí o un no rápido.",
    fr: "Fais tourner une roue à deux parts quand tu veux un oui ou un non rapide.",
  },
  letter: {
    en: "Pick a letter for a word game, or spin a wheel with one letter on each slice.",
    es: "Elige una letra para un juego de palabras, o gira una ruleta con una letra en cada parte.",
    fr: "Tire une lettre pour un jeu de mots, ou tourne une roue avec une lettre par part.",
  },
  rng: {
    en: "Pick whole or decimal numbers from any range, one at a time or as a batch.",
    es: "Elige números enteros o con decimales en cualquier rango, de uno en uno o por lotes.",
    fr: "Choisis des nombres entiers ou décimaux dans n'importe quelle plage, un par un ou en lot.",
    ja: "整数でも小数でも、決めた範囲から一つまたはまとめて選べます。",
  },
  numwheel: {
    en: "Spin a wheel of numbers, then set aside the ones you have already used.",
    es: "Gira una ruleta de números y aparta los que ya hayan salido.",
    ja: "数字の輪を回し、すでに出た数字を次から外せます。",
  },
  dice: {
    en: "Roll one die or several, add a modifier, and read the total.",
    es: "Tira un dado o varios, suma un modificador y lee el total.",
    fr: "Lance un dé ou plusieurs, ajoute un modificateur et lis le total.",
    ja: "サイコロを一つまたは複数振り、修正値を足して合計を読みます。",
  },
  card: {
    en: "Draw cards from a 52-card deck when you do not have a physical deck nearby.",
    es: "Saca cartas de una baraja de 52 cuando no tienes una baraja física a mano.",
  },
  team: {
    en: "Split a roster into teams that differ by at most one person.",
    es: "Reparte una lista en equipos que se diferencian como máximo en una persona.",
    ja: "名簿を、人数の差が最大1人のチームに分けます。",
  },
  food: {
    en: "Spin a list of dishes when the group cannot agree on a meal.",
    es: "Gira una lista de platos cuando el grupo no se pone de acuerdo.",
    ja: "何を食べるかわからないとき、料理のリストを回して決めます。",
  },
  td: {
    en: "Spin Truth or Dare, then read a family-friendly question out loud.",
    es: "Gira Verdad o Reto y lee en voz alta una pregunta apta para toda la familia.",
  },
};

const LIMIT = {
  wheel: {
    en: "Up to 200 entries. Each line can be 60 characters.",
    es: "Hasta 200 opciones. Cada línea puede tener 60 caracteres.",
    fr: "Jusqu'à 200 choix. Chaque ligne peut avoir 60 caractères.",
    ja: "最大200件。各行は60文字までです。",
  },
  name: {
    en: "Up to 10,000 lines of 200 characters, and up to 500 picks.",
    es: "Hasta 10.000 líneas de 200 caracteres y hasta 500 elecciones.",
    fr: "Jusqu'à 10 000 lignes de 200 caractères, et jusqu'à 500 choix.",
    ja: "最大10,000行、各200文字、一度に500人までです。",
  },
  list: {
    en: "Up to 10,000 lines of 500 characters.",
    ja: "最大10,000行、各500文字までです。",
  },
  coin: {
    en: "Up to 1,000 coins each flip. Counts keep the latest 5,000 flips.",
    es: "Hasta 1.000 monedas por lanzamiento. El recuento guarda los últimos 5.000.",
    fr: "Jusqu'à 1 000 pièces par lancer. Les comptes gardent les 5 000 derniers lancers.",
    ja: "1回に1,000枚まで。回数は最新の5,000回を保持します。",
  },
  yesno: {
    en: "Yes chance is 1 to 99 percent. Each label can be 20 characters.",
    es: "La probabilidad de sí va del 1 al 99 por ciento. Cada texto puede tener 20 caracteres.",
    fr: "La part de oui va de 1 à 99 pour cent. Chaque texte peut avoir 20 caractères.",
  },
  letter: {
    en: "Up to 26 letters without repeats, or 100 with repeats.",
    es: "Hasta 26 letras sin repetir, o 100 si se permiten repeticiones.",
    fr: "Jusqu'à 26 lettres sans répétition, ou 100 avec répétitions.",
  },
  rng: {
    en: "Whole numbers from -1,000,000,000 to 1,000,000,000, and up to 1,000 results.",
    es: "Números enteros de -1.000.000.000 a 1.000.000.000 y hasta 1.000 resultados.",
    fr: "Nombres entiers de -1 000 000 000 à 1 000 000 000, et jusqu'à 1 000 résultats.",
    ja: "整数は -1,000,000,000 から 1,000,000,000 まで、一度に1,000個までです。",
  },
  numwheel: {
    en: "Up to 200 numbers on the wheel.",
    es: "Hasta 200 números en la ruleta.",
    ja: "輪に載る数字は200個までです。",
  },
  dice: {
    en: "Up to 100 dice. Each die has 2 to 1,000 sides. The modifier is -1,000 to 1,000.",
    es: "Hasta 100 dados. Cada dado tiene de 2 a 1.000 caras. El modificador va de -1.000 a 1.000.",
    fr: "Jusqu'à 100 dés. Chaque dé a de 2 à 1 000 faces. Le modificateur va de -1 000 à 1 000.",
    ja: "サイコロは100個まで。面は2から1,000。修正値は -1,000 から 1,000 です。",
  },
  card: {
    en: "Up to 52 cards, or 54 when the two extra cards are on.",
    es: "Hasta 52 cartas, o 54 si activas las dos cartas extra.",
  },
  team: {
    en: "Up to 500 names. The number of teams cannot be higher than the number of names.",
    es: "Hasta 500 nombres. El número de equipos no puede ser mayor que el de nombres.",
    ja: "名前は500人まで。チーム数は人数を超えられません。",
  },
  food: {
    en: "Up to 200 dishes. Dinner starts with 12. Each meal tab keeps its own list.",
    es: "Hasta 200 platos. La cena empieza con 12. Cada pestaña guarda su lista.",
    ja: "料理は200件まで。夜ごはんは12品から始まります。食事ごとにリストが分かれます。",
  },
  td: {
    en: "Each deck starts with at least 40 questions. You can store up to 200 in a deck.",
    es: "Cada mazo empieza con al menos 40 preguntas. Puedes guardar hasta 200 en un mazo.",
  },
};

function how(lang, tool) {
  const L = labels(lang);
  const text = {
    wheel: {
      en: [
        `Type one choice on each line, then press ${L.spin}.`,
        `Open ${L.more} to set ${L.removeMode}, a weight, or ${L.sound}.`,
        `Press ${L.copyResult} to paste the pick into a chat.`,
      ],
      es: [
        `Escribe una opción por línea y pulsa ${L.spin}.`,
        `Abre ${L.more} para elegir ${L.removeMode}, un peso o ${L.sound}.`,
        `Pulsa ${L.copyResult} para pegar la elección en un chat.`,
      ],
      fr: [
        `Écris un choix par ligne, puis appuie sur ${L.spin}.`,
        `Ouvre ${L.more} pour régler ${L.removeMode}, un poids ou ${L.sound}.`,
        `Appuie sur ${L.copyResult} pour coller le choix dans une discussion.`,
      ],
      ja: [
        `1行に1件書いて、${L.spin}を押します。`,
        `${L.more}で${L.removeMode}、重み、${L.sound}を設定します。`,
        `${L.copyResult}で、選んだ内容をチャットに貼れます。`,
      ],
    },
    name: {
      en: [
        `Paste one name per line and set ${L.howMany}.`,
        `Leave ${L.noRepeats} on, then press ${L.pick}.`,
        `Press ${L.print} or ${L.copyResult} to share the numbered list.`,
      ],
      es: [
        `Pega un nombre por línea y ajusta ${L.howMany}.`,
        `Deja ${L.noRepeats} activado y pulsa ${L.pick}.`,
        `Pulsa ${L.print} o ${L.copyResult} para compartir la lista numerada.`,
      ],
      fr: [
        `Colle un nom par ligne et règle ${L.howMany}.`,
        `Laisse ${L.noRepeats} activé, puis appuie sur ${L.pick}.`,
        `Appuie sur ${L.print} ou ${L.copyResult} pour partager la liste numérotée.`,
      ],
      ja: [
        `1行に1人の名前を貼り、${L.howMany}を決めます。`,
        `${L.noRepeats}をオンにして${L.pick}を押します。`,
        `${L.print}か${L.copyResult}で番号つきの一覧を渡せます。`,
      ],
    },
    list: {
      en: [
        `Paste one item per line, then press ${L.shuffleAgain}.`,
        `Use ${L.addNumbers} or ${L.keepFirst} if you need a shorter running order.`,
        `Press ${L.copyResult}, ${L.txt}, or ${L.print} to take the new order with you.`,
      ],
      ja: [
        `1行に1件貼って、${L.shuffleAgain}を押します。`,
        `短い順番にするなら${L.addNumbers}や${L.keepFirst}を使います。`,
        `${L.copyResult}、${L.txt}、${L.print}で新しい順番を持ち帰れます。`,
      ],
    },
    coin: {
      en: [
        `Set ${L.coins} and the two side names, then press ${L.flip}.`,
        `Read the counts under the disc, or press ${L.resetCounts} to start over.`,
        `Press ${L.copyResult} to paste the outcome into a chat.`,
      ],
      es: [
        `Elige ${L.coins} y los dos nombres, luego pulsa ${L.flip}.`,
        `Lee el recuento bajo la ficha, o pulsa ${L.resetCounts} para empezar de nuevo.`,
        `Pulsa ${L.copyResult} para pegar el resultado en un chat.`,
      ],
      fr: [
        `Choisis ${L.coins} et les deux noms, puis appuie sur ${L.flip}.`,
        `Lis les comptes sous le jeton, ou appuie sur ${L.resetCounts} pour recommencer.`,
        `Appuie sur ${L.copyResult} pour coller le résultat dans une discussion.`,
      ],
      ja: [
        `${L.coins}と二つの面の名前を決めて、${L.flip}を押します。`,
        `円の下の回数を読むか、${L.resetCounts}で最初からにします。`,
        `${L.copyResult}で結果をチャットに貼れます。`,
      ],
    },
    yesno: {
      en: [
        `Set ${L.yesChance}, or turn on ${L.addMaybe} for a third slice.`,
        `Press ${L.spin} or ${L.instant} to get the answer.`,
        `Press ${L.copyResult} to send the answer to a friend.`,
      ],
      es: [
        `Ajusta ${L.yesChance}, o activa ${L.addMaybe} para una tercera parte.`,
        `Pulsa ${L.spin} o ${L.instant} para obtener la respuesta.`,
        `Pulsa ${L.copyResult} para enviar la respuesta a un amigo.`,
      ],
      fr: [
        `Règle ${L.yesChance}, ou active ${L.addMaybe} pour une troisième part.`,
        `Appuie sur ${L.spin} ou ${L.instant} pour obtenir la réponse.`,
        `Appuie sur ${L.copyResult} pour envoyer la réponse à un ami.`,
      ],
    },
    letter: {
      en: [
        `Choose ${L.letterSet}, ${L.exclude}, and ${L.howMany}.`,
        `Press ${L.pick}, or switch ${L.showAs} to ${L.showWheel} and press ${L.spin}.`,
        `Press ${L.copyResult} to paste the letter into a chat.`,
      ],
      es: [
        `Elige ${L.letterSet}, ${L.exclude} y ${L.howMany}.`,
        `Pulsa ${L.pick}, o cambia ${L.showAs} a ${L.showWheel} y pulsa ${L.spin}.`,
        `Pulsa ${L.copyResult} para pegar la letra en un chat.`,
      ],
      fr: [
        `Choisis ${L.letterSet}, ${L.exclude} et ${L.howMany}.`,
        `Appuie sur ${L.pick}, ou passe ${L.showAs} sur ${L.showWheel} et appuie sur ${L.spin}.`,
        `Appuie sur ${L.copyResult} pour coller la lettre dans une discussion.`,
      ],
    },
    rng: {
      en: [
        `Set ${L.min}, ${L.max}, and ${L.howMany}.`,
        `Turn on ${L.noRepeats} or ${L.sort} if you need them, then press ${L.pick}.`,
        `Press ${L.copyResult} or ${L.csv} to put the numbers in a document.`,
      ],
      es: [
        `Indica ${L.min}, ${L.max} y ${L.howMany}.`,
        `Activa ${L.noRepeats} o ${L.sort} si los necesitas y pulsa ${L.pick}.`,
        `Pulsa ${L.copyResult} o ${L.csv} para llevar los números a un documento.`,
      ],
      fr: [
        `Indique ${L.min}, ${L.max} et ${L.howMany}.`,
        `Active ${L.noRepeats} ou ${L.sort} si tu en as besoin, puis appuie sur ${L.pick}.`,
        `Appuie sur ${L.copyResult} ou ${L.csv} pour mettre les nombres dans un document.`,
      ],
      ja: [
        `${L.min}、${L.max}、${L.howMany}を決めます。`,
        `必要なら${L.noRepeats}や${L.sort}をオンにして${L.pick}を押します。`,
        `${L.copyResult}か${L.csv}で数字を文書に渡せます。`,
      ],
    },
    numwheel: {
      en: [
        `Set ${L.from}, ${L.to}, and ${L.step}, then press ${L.spin}.`,
        `Use ${L.skip} or ${L.removeMode} when a number should not come up again.`,
        `Press ${L.copyResult} to paste the number into a chat.`,
      ],
      es: [
        `Indica ${L.from}, ${L.to} y ${L.step}, y pulsa ${L.spin}.`,
        `Usa ${L.skip} o ${L.removeMode} si un número no debe salir otra vez.`,
        `Pulsa ${L.copyResult} para pegar el número en un chat.`,
      ],
      ja: [
        `${L.from}、${L.to}、${L.step}を決めて${L.spin}を押します。`,
        `同じ数字を出したくないときは${L.skip}か${L.removeMode}を使います。`,
        `${L.copyResult}で数字をチャットに貼れます。`,
      ],
    },
    dice: {
      en: [
        `Type a notation such as 2d6+3, or set the three fields, then press ${L.roll}.`,
        `Read each face and the total under the dice.`,
        `Press ${L.copyResult} to paste the roll into a chat.`,
      ],
      es: [
        `Escribe una notación como 2d6+3, o rellena los tres campos, y pulsa ${L.roll}.`,
        `Lee cada cara y el total bajo los dados.`,
        `Pulsa ${L.copyResult} para pegar la tirada en un chat.`,
      ],
      fr: [
        `Écris une notation comme 2d6+3, ou remplis les trois champs, puis appuie sur ${L.roll}.`,
        `Lis chaque face et le total sous les dés.`,
        `Appuie sur ${L.copyResult} pour coller le lancer dans une discussion.`,
      ],
      ja: [
        `2d6+3 のような書き方か三つの欄を決めて、${L.roll}を押します。`,
        `出目と合計をサイコロの下で読みます。`,
        `${L.copyResult}で出目をチャットに貼れます。`,
      ],
    },
    card: {
      en: [
        `Set ${L.cards} and press ${L.draw}.`,
        `Leave the cards out, or turn on ${L.putBack} if each card should return.`,
        `Press ${L.copyResult} to paste the card names into a chat.`,
      ],
      es: [
        `Elige ${L.cards} y pulsa ${L.draw}.`,
        `Deja las cartas fuera, o activa ${L.putBack} si cada carta debe volver.`,
        `Pulsa ${L.copyResult} para pegar los nombres en un chat.`,
      ],
    },
    team: {
      en: [
        `Paste one name per line and choose ${L.teamCount} or ${L.perTeam}.`,
        `Press ${L.shuffleAgain} if you want a different split.`,
        `Press ${L.copyResult}, ${L.print}, or ${L.image} to take the teams with you.`,
      ],
      es: [
        `Pega un nombre por línea y elige ${L.teamCount} o ${L.perTeam}.`,
        `Pulsa ${L.shuffleAgain} si quieres otro reparto.`,
        `Pulsa ${L.copyResult}, ${L.print} o ${L.image} para llevarte los equipos.`,
      ],
      ja: [
        `1行に1人貼って、${L.teamCount}か${L.perTeam}を選びます。`,
        `別の分け方にするなら${L.shuffleAgain}を押します。`,
        `${L.copyResult}、${L.print}、${L.image}でチームを持ち帰れます。`,
      ],
    },
    food: {
      en: [
        `Pick a meal tab, edit the list, then press ${L.spin}.`,
        `Open ${L.more} for ${L.removeMode} or a different ${L.palette}.`,
        `Press ${L.copyResult} to paste the dish into the group chat.`,
      ],
      es: [
        `Elige una pestaña, edita la lista y pulsa ${L.spin}.`,
        `Abre ${L.more} para ${L.removeMode} o otra ${L.palette}.`,
        `Pulsa ${L.copyResult} para pegar el plato en el chat del grupo.`,
      ],
      ja: [
        `食事のタブを選び、リストを直して${L.spin}を押します。`,
        `${L.more}で${L.removeMode}や別の${L.palette}を選べます。`,
        `${L.copyResult}で料理名をグループのチャットに貼れます。`,
      ],
    },
    td: {
      en: [
        `Choose ${L.easy} or ${L.party}, then press ${L.spin}.`,
        `Read the question aloud, and skip any you do not like.`,
        `Press ${L.copyResult} if you want to paste it into a chat.`,
      ],
      es: [
        `Elige ${L.easy} o ${L.party} y pulsa ${L.spin}.`,
        `Lee la pregunta en voz alta y salta las que no te gusten.`,
        `Pulsa ${L.copyResult} si quieres pegarla en un chat.`,
      ],
    },
  };
  return text[tool][lang];
}

const EXAMPLE = {
  wheel: {
    en: { before: "Pizza\t3\nSushi\t1\n\nPizza\t1", after: "Skipped 1 empty line\nCombined 2 rows named Pizza\nPizza    4    80.0%\nSushi    1    20.0%" },
    es: { before: "Pizza\t3\nSushi\t1\n\nPizza\t1", after: "Se omitió 1 línea vacía\nSe unieron 2 filas llamadas Pizza\nPizza    4    80,0 %\nSushi    1    20,0 %" },
    fr: { before: "Pizza\t3\nSushi\t1\n\nPizza\t1", after: "1 ligne vide ignorée\n2 lignes nommées Pizza ont été fusionnées\nPizza    4    80,0 %\nSushi    1    20,0 %" },
    ja: { before: "ピザ\t3\n寿司\t1\n\nピザ\t1", after: "空行を1行スキップしました\nピザ という2行をまとめました\nピザ    4    80.0%\n寿司    1    20.0%" },
  },
  name: {
    en: { before: "Ava\nBen\n\nAva\nChloe", after: "Skipped 1 empty line\n1. Ben\n2. Chloe" },
    es: { before: "Lucía\nMateo\n\nLucía\nSofía", after: "Se omitió 1 línea vacía\n1. Mateo\n2. Sofía" },
    fr: { before: "Camille\nLouis\n\nCamille\nChloé", after: "1 ligne vide ignorée\n1. Louis\n2. Chloé" },
    ja: { before: "葵\n蓮\n\n葵\n陽菜", after: "空行を1行スキップしました\n1. 蓮\n2. 陽菜" },
  },
  list: {
    en: { before: "Read the chapter\nWrite the summary\n\nReview notes", after: "Skipped 1 empty line\nReview notes\nRead the chapter\nWrite the summary" },
    ja: { before: "章を読む\nまとめを書く\n\nノートを見直す", after: "空行を1行スキップしました\nノートを見直す\n章を読む\nまとめを書く" },
  },
  coin: {
    en: { before: "10 coins, Heads/Tails", after: "6 Heads, 4 Tails, 60.0% / 40.0%, longest run 3" },
    es: { before: "10 monedas, Cara/Cruz", after: "6 Cara, 4 Cruz, 60,0 % / 40,0 %, racha más larga 3" },
    fr: { before: "10 pièces, Pile/Face", after: "6 Pile, 4 Face, 60,0 % / 40,0 %, plus longue série 3" },
    ja: { before: "10枚、表/裏", after: "表6、裏4、60.0% / 40.0%、最長の連続 3" },
  },
  yesno: {
    en: { before: "Yes chance 70%", after: "Yes 252°, No 108°" },
    es: { before: "Probabilidad de sí 70%", after: "Sí 252°, No 108°" },
    fr: { before: "Part de oui 70 %", after: "Oui 252°, Non 108°" },
  },
  letter: {
    en: { before: "Exclude Q X Z", after: "23 letters to pick from" },
    es: { before: "Excluir Q X Z", after: "23 letras para elegir" },
    fr: { before: "Exclure Q X Z", after: "23 lettres à tirer" },
  },
  rng: {
    en: { before: "Min 1, Max 10, 10 numbers, no repeats", after: "1 2 3 … 10 in some order, sum 55" },
    es: { before: "Mínimo 1, máximo 10, 10 números, sin repetir", after: "1 2 3 … 10 en algún orden, suma 55" },
    fr: { before: "Minimum 1, maximum 10, 10 nombres, sans répétition", after: "1 2 3 … 10 dans un certain ordre, somme 55" },
    ja: { before: "最小1、最大10、10個、重複なし", after: "1 2 3 … 10 が何かの順で、合計 55" },
  },
  numwheel: {
    en: { before: "From 1 to 10, skip 3 7", after: "8 slices: 1 2 4 5 6 8 9 10, 45° each" },
    es: { before: "Desde 1 hasta 10, omitir 3 7", after: "8 partes: 1 2 4 5 6 8 9 10, 45° cada una" },
    ja: { before: "1から10、3と7を除外", after: "8個: 1 2 4 5 6 8 9 10、それぞれ45°" },
  },
  dice: {
    en: { before: "3d8+2", after: "Example: dice 4, 7, 5 → total 18" },
    es: { before: "3d8+2", after: "Ejemplo: dados 4, 7, 5 → total 18" },
    fr: { before: "3d8+2", after: "Exemple : dés 4, 7, 5 → total 18" },
    ja: { before: "3d8+2", after: "例: 出目 4、7、5 → 合計 18" },
  },
  card: {
    en: { before: "Draw 5 cards", after: "5 different cards, 47 left" },
    es: { before: "Sacar 5 cartas", after: "5 cartas distintas, quedan 47" },
  },
  team: {
    en: { before: "Ava\nBen\n\nChloe\nDev\nEli\nFay\nGus\nHana\nIan\nJules", after: "Three teams with 4, 3 and 3 names" },
    es: { before: "Lucía\nMateo\n\nSofía\nHugo\nMartina\nLeo\nAlba\nDiego\nNora\nPablo", after: "Tres equipos con 4, 3 y 3 nombres" },
    ja: { before: "葵\n蓮\n\n陽菜\n湊\n結衣\n樹\n凛\n大翔\n颯\n芽依", after: "3チームで、人数は4、3、3" },
  },
  food: {
    en: { before: "Dinner list edited to 3 entries", after: "3 slices at 120° each" },
    es: { before: "Lista de cena editada a 3 platos", after: "3 partes de 120° cada una" },
    ja: { before: "夜ごはんを3件に編集", after: "3つに分かれ、それぞれ120°" },
  },
  td: {
    en: { before: "Used 0 of 40", after: "Used 1 of 40\nWhat color makes you smile the fastest?" },
    es: { before: "Usadas 0 de 40", after: "Usadas 1 de 40\n¿Qué color te hace sonreír más rápido?" },
  },
};

const FAQ = {
  wheel: {
    en: [
      ["How many choices can this wheel hold?", "Up to 200 lines. Each line can be 60 characters. For a longer roll sheet, use Random Name Picker."],
      ["Do two lines with the same words stay separate?", "Yes. Each line is its own choice until you turn on Combine duplicates."],
      ["Does a heavier weight get picked more often?", "Yes. The chance is the weight divided by the total of the weights, and the table updates as you type."],
      ["What happens in Remove after pick when one choice is left?", "The wheel shows Last one, the next press records it without a spin, and the press after that asks you to restore the list."],
    ],
    es: [
      ["¿Cuántas opciones caben en esta ruleta?", "Hasta 200 líneas de 60 caracteres. Para una lista más larga, usa Sortear nombres."],
      ["¿Dos líneas con el mismo texto siguen separadas?", "Sí. Cada línea es una opción hasta que actives Unir duplicados."],
      ["¿Un peso mayor sale más a menudo?", "Sí. La probabilidad es el peso partido por la suma, y la tabla cambia mientras escribes."],
      ["¿Qué pasa en Quitar tras elegir cuando queda una opción?", "La ruleta muestra Última, el siguiente giro la anota sin animación y el siguiente te pide restaurar la lista."],
    ],
    fr: [
      ["Combien de choix cette roue peut-elle contenir ?", "Jusqu'à 200 lignes de 60 caractères. Pour une liste plus longue, utilise Tirage au sort en ligne."],
      ["Deux lignes identiques restent-elles séparées ?", "Oui. Chaque ligne est un choix tant que Fusionner les doublons est éteint."],
      ["Un poids plus lourd sort-il plus souvent ?", "Oui. La chance est le poids divisé par le total, et le tableau se met à jour pendant que tu écris."],
      ["Que se passe-t-il avec Retirer après le tirage quand il reste un choix ?", "La roue affiche Dernière, l'appui suivant l'enregistre sans animation, et l'appui d'après propose de tout restaurer."],
    ],
    ja: [
      ["このルーレットには何件まで入りますか？", "200行まで、各行60文字までです。もっと長い名簿は抽選ツールを使ってください。"],
      ["同じ言葉の2行は別々のままですか？", "はい。重複をまとめるをオンにするまで、各行は別の選択肢です。"],
      ["重みが大きいほど出やすくなりますか？", "はい。確率は重みを合計で割った値で、入力すると表が更新されます。"],
      ["選んだ後に除くで1件になったらどうなりますか？", "最後の1つと表示され、次の操作は回さずに記録し、その次はすべて戻すかを聞きます。"],
    ],
  },
  name: {
    en: [
      ["How many names can I paste here?", "Up to 10,000 lines, with 200 characters on each line."],
      ["What if I ask for more names than the list has?", "With No repeats on, the page shows a red note with both numbers and does not invent extra names."],
      ["Can the same name be picked twice?", "Only if you turn No repeats off. It is on when you first open the page."],
      ["How do I hand the numbered list to someone?", "Use Copy result, Print, or Download CSV. The list itself can also travel with Copy link."],
    ],
    es: [
      ["¿Cuántos nombres puedo pegar?", "Hasta 10.000 líneas, con 200 caracteres en cada una."],
      ["¿Qué pasa si pido más nombres de los que hay?", "Con Sin repetir activado, verás un aviso rojo con los dos números y no se inventan nombres."],
      ["¿Puede salir el mismo nombre dos veces?", "Solo si quitas Sin repetir. Al abrir la página, esa opción está activada."],
      ["¿Cómo entrego la lista numerada?", "Usa Copiar resultado, Imprimir o Descargar CSV. La lista también puede ir en Copiar enlace."],
    ],
    fr: [
      ["Combien de noms puis-je coller ?", "Jusqu'à 10 000 lignes, avec 200 caractères chacune."],
      ["Que se passe-t-il si je demande plus de noms que la liste ?", "Avec Sans répétition, un avis rouge montre les deux nombres et aucun nom n'est inventé."],
      ["Le même nom peut-il sortir deux fois ?", "Seulement si tu désactives Sans répétition. Cette option est active à l'ouverture."],
      ["Comment je transmets la liste numérotée ?", "Utilise Copier le résultat, Imprimer ou Télécharger le CSV. La liste peut aussi partir avec Copier le lien."],
    ],
    ja: [
      ["名前は何人まで貼れますか？", "10,000行まで、各行200文字までです。"],
      ["リストより多く頼むとどうなりますか？", "重複なしがオンのとき、赤い文が両方の数を示し、存在しない名前は作りません。"],
      ["同じ名前は2回出ますか？", "重複なしをオフにしたときだけです。開いたときはオンです。"],
      ["番号つきの一覧はどう渡しますか？", "結果をコピー、印刷、CSVをダウンロードを使います。名簿自体はリンクをコピーでも渡せます。"],
    ],
  },
  list: {
    en: [
      ["Are duplicate lines removed?", "No. If red appears twice, both copies stay in the shuffled list."],
      ["What does Keep only the first N do?", "The list is shuffled first, then only that many lines are shown."],
      ["Does Trim spaces drop real items?", "It removes spaces at the ends of a line. A line that is only spaces is skipped and counted."],
      ["Which file should I open in a spreadsheet?", "Download CSV. Download TXT is the same lines as plain text with a line break between them."],
    ],
    ja: [
      ["同じ行は消えますか？", "いいえ。同じ言葉が2行あれば、混ぜた後も両方残ります。"],
      ["先頭のN件だけ残すとは何ですか？", "先に全体を混ぜてから、その件数だけを表示します。"],
      ["空白を削ると項目まで消えますか？", "行の端の空白だけを削ります。空白だけの行は数えて飛ばします。"],
      ["表計算で開くならどのファイルですか？", "CSVをダウンロードです。TXTをダウンロードは同じ行をテキストにしたものです。"],
    ],
  },
  coin: {
    en: [
      ["Can I rename the two sides?", "Yes. Each name can be up to 20 characters. The disc only shows that name."],
      ["Why do the percentages use the kept flips?", "The page keeps the latest 5,000 flips. Counts and percentages use those, not flips that were dropped."],
      ["What is the longest run?", "It is the most times the same side landed in a row inside the flips you are looking at."],
      ["Is the picture a real coin?", "No. It is a plain circle in a soft metal color, with no country marks."],
    ],
    es: [
      ["¿Puedo cambiar el nombre de los lados?", "Sí. Cada nombre puede tener hasta 20 caracteres. La ficha solo muestra ese nombre."],
      ["¿Por qué los porcentajes usan los lanzamientos guardados?", "La página conserva los últimos 5.000. Los porcentajes salen de esos, no de los que ya se descartaron."],
      ["¿Qué es la racha más larga?", "Es la mayor cantidad de veces seguidas que salió el mismo lado."],
      ["¿El dibujo es una moneda de verdad?", "No. Es un círculo liso de color metálico suave, sin marcas de un país."],
    ],
    fr: [
      ["Puis-je renommer les deux côtés ?", "Oui. Chaque nom peut avoir 20 caractères. Le jeton ne montre que ce nom."],
      ["Pourquoi les pourcentages utilisent-ils les lancers gardés ?", "La page garde les 5 000 derniers. Les pourcentages viennent de ceux-là."],
      ["Qu'est-ce que la plus longue série ?", "C'est le plus grand nombre de fois de suite où le même côté est tombé."],
      ["Le dessin est-il une vraie pièce ?", "Non. C'est un cercle simple d'une couleur métallique douce, sans marque d'un pays."],
    ],
    ja: [
      ["面の名前は変えられますか？", "はい。それぞれ20文字までです。円にはその名前だけが出ます。"],
      ["割合はどの回数から計算しますか？", "最新の5,000回だけを残し、その範囲で回数と割合を出します。"],
      ["最長の連続とは何ですか？", "見ている結果の中で、同じ面が一番長く続いた回数です。"],
      ["絵は本物の硬貨ですか？", "いいえ。やわらかい金属色の円で、国の模様はありません。"],
    ],
  },
  yesno: {
    en: [
      ["Where does the question go?", "It is shown on this screen only. It is not saved on the device and it is not put in a link."],
      ["What does a yes chance of 70 do?", "Yes gets 252 degrees and No gets 108 degrees."],
      ["What changes when I add Maybe?", "The yes-chance box is replaced by three weights that start at 1, 1, and 1, so each slice is 120 degrees."],
      ["Is Instant answer a different pick from Spin?", "No. Both use the same secure pick. Instant answer skips the spin animation."],
    ],
    es: [
      ["¿Dónde va la pregunta?", "Solo se ve en esta pantalla. No se guarda en el dispositivo y no entra en un enlace."],
      ["¿Qué hace una probabilidad de sí del 70?", "Sí ocupa 252 grados y No ocupa 108 grados."],
      ["¿Qué cambia si añado Quizás?", "El control de sí se sustituye por tres pesos que empiezan en 1, 1 y 1, así que cada parte mide 120 grados."],
      ["¿Respuesta al instante elige de otra forma que Girar?", "No. Las dos usan la misma elección segura. La respuesta al instante no anima la ruleta."],
    ],
    fr: [
      ["Où va la question ?", "Elle s'affiche seulement ici. Elle n'est pas enregistrée et elle n'entre pas dans un lien."],
      ["Que fait une part de oui de 70 ?", "Oui prend 252 degrés et Non prend 108 degrés."],
      ["Que change Ajouter Peut-être ?", "Le réglage de oui est remplacé par trois poids qui commencent à 1, 1 et 1, donc chaque part fait 120 degrés."],
      ["Réponse immédiate choisit-elle autrement que Tourner ?", "Non. Les deux utilisent le même tirage sécurisé. La réponse immédiate saute l'animation."],
    ],
  },
  letter: {
    en: [
      ["Which letters are included?", "The 26 Latin letters A to Z on every language of this page. Ñ is not added here."],
      ["What does Vowels only change?", "The pool becomes A, E, I, O, and U, so each has a 20.0% chance."],
      ["Why is How many locked on the wheel?", "Wheel mode picks one letter per spin. A note on the page says so."],
      ["What if I ask for 27 letters without repeats?", "The page shows Only 26 letters are available and does not invent a 27th letter."],
    ],
    es: [
      ["¿Qué letras entran?", "Las 26 letras latinas de la A a la Z. Esta versión no añade la Ñ."],
      ["¿Qué cambia Solo vocales?", "El conjunto pasa a ser A, E, I, O y U, así que cada una tiene un 20,0 %."],
      ["¿Por qué Cuántos queda fijo en la ruleta?", "En modo ruleta se elige una letra por giro. La página lo dice en una línea."],
      ["¿Qué pasa si pido 27 letras sin repetir?", "Verás Solo hay 26 letras disponibles y no se inventa una letra 27."],
    ],
    fr: [
      ["Quelles lettres sont incluses ?", "Les 26 lettres latines de A à Z. Cette version n'ajoute pas de lettre en plus."],
      ["Que change Voyelles seulement ?", "Le jeu devient A, E, I, O et U, donc chacune a 20,0 %."],
      ["Pourquoi Combien est bloqué sur la roue ?", "Le mode roue tire une lettre par tour. Une ligne de la page le dit."],
      ["Que se passe-t-il si je demande 27 lettres sans répétition ?", "Tu verras Seulement 26 lettres sont disponibles, sans lettre inventée."],
    ],
  },
  rng: {
    en: [
      ["What range can I use?", "Whole numbers from -1,000,000,000 to 1,000,000,000. Decimal places then split that range into equal steps."],
      ["Why will the page not swap minimum and maximum?", "If the minimum is higher, you see a red note and no numbers, so you can fix the fields yourself."],
      ["How can 0 to 1 with 2 decimals be 101 values?", "Every step of 0.01 from 0.00 through 1.00 is equally likely."],
      ["Does Sort change which numbers can appear?", "No. It only lines up the numbers you already picked, from smallest to largest."],
    ],
    es: [
      ["¿Qué rango puedo usar?", "Números enteros de -1.000.000.000 a 1.000.000.000. Los decimales parten ese rango en pasos iguales."],
      ["¿Por qué no se intercambian mínimo y máximo?", "Si el mínimo es mayor, verás un aviso rojo y ningún número, para que corrijas los campos tú."],
      ["¿Cómo 0 a 1 con 2 decimales son 101 valores?", "Cada paso de 0,01 desde 0,00 hasta 1,00 tiene la misma posibilidad."],
      ["¿Ordenar cambia qué números pueden salir?", "No. Solo coloca en fila los números ya elegidos, de menor a mayor."],
    ],
    fr: [
      ["Quelle plage puis-je utiliser ?", "Des entiers de -1 000 000 000 à 1 000 000 000. Les décimales découpent cette plage en pas égaux."],
      ["Pourquoi minimum et maximum ne sont-ils pas échangés ?", "Si le minimum est plus grand, un avis rouge s'affiche et aucun nombre ne sort."],
      ["Comment 0 à 1 avec 2 décimales fait-il 101 valeurs ?", "Chaque pas de 0,01 de 0,00 à 1,00 a la même possibilité."],
      ["Trier change-t-il les nombres possibles ?", "Non. Cela aligne seulement les nombres déjà choisis, du plus petit au plus grand."],
    ],
    ja: [
      ["どの範囲が使えますか？", "整数は -1,000,000,000 から 1,000,000,000 までです。小数は、その範囲を等間隔に分けます。"],
      ["最小と最大は入れ替わりませんか？", "最小の方が大きいときは赤い文が出て、数字は出ません。欄は自分で直します。"],
      ["0から1を小数2桁にすると101通りなのはなぜですか？", "0.00から1.00まで、0.01刻みのすべてが同じ可能性です。"],
      ["小さい順に並べると、出る数字は変わりますか？", "いいえ。すでに選んだ数字を、小さい順に並べるだけです。"],
    ],
  },
  numwheel: {
    en: [
      ["How many numbers fit on the wheel?", "Up to 200. Past that, a red note links to Random Number Generator."],
      ["What does step 5 from 5 to 50 make?", "Ten slices: 5, 10, 15, and so on through 50."],
      ["Can From be higher than To?", "No. The page shows a red note and does not build the wheel."],
      ["What does Remove after pick do with 1 to 10?", "Ten presses give each number once. The tenth is the last one, with no spin animation."],
    ],
    es: [
      ["¿Cuántos números caben?", "Hasta 200. Si hay más, un aviso rojo enlaza con el Generador de números aleatorios."],
      ["¿Qué hace el paso 5 desde 5 hasta 50?", "Diez partes: 5, 10, 15 y así hasta 50."],
      ["¿Desde puede ser mayor que Hasta?", "No. Verás un aviso rojo y la ruleta no se construye."],
      ["¿Qué hace Quitar tras elegir con 1 a 10?", "Diez giros dan cada número una vez. El décimo es la última, sin animación."],
    ],
    ja: [
      ["数字は何個まで載りますか？", "200個までです。それを超えると、赤い文から乱数生成へ進めます。"],
      ["5から50まで間隔5だとどうなりますか？", "10個です。5、10、15と続き、50までです。"],
      ["開始を終了より大きくできますか？", "いいえ。赤い文が出て、輪は作られません。"],
      ["1から10で選んだ後に除くとどうなりますか？", "10回で1から10が一度ずつ出ます。10回目は最後の1つで、回転アニメーションはありません。"],
    ],
  },
  dice: {
    en: [
      ["Which notation can I type?", "A form such as 2d6+3, d20, or d%. 0d6, 2d1, abc, 101d6, and 2d6+1001 are rejected."],
      ["Do the fields and the notation box stay together?", "Yes. Editing either side updates the other."],
      ["What totals can 3d8+2 reach?", "The smallest total is 5 and the largest is 26."],
      ["What does d% mean?", "It is a die with 100 sides, so each roll is a number from 1 to 100."],
    ],
    es: [
      ["¿Qué notación puedo escribir?", "Una forma como 2d6+3, d20 o d%. 0d6, 2d1, abc, 101d6 y 2d6+1001 se rechazan."],
      ["¿Los campos y la notación van juntos?", "Sí. Si cambias un lado, el otro se actualiza."],
      ["¿Qué totales puede dar 3d8+2?", "El total más bajo es 5 y el más alto es 26."],
      ["¿Qué significa d%?", "Es un dado de 100 caras, así que cada tirada es un número del 1 al 100."],
    ],
    fr: [
      ["Quelle notation puis-je écrire ?", "Une forme comme 2d6+3, d20 ou d%. 0d6, 2d1, abc, 101d6 et 2d6+1001 sont refusés."],
      ["Les champs et la notation restent-ils ensemble ?", "Oui. Modifier un côté met l'autre à jour."],
      ["Quels totaux 3d8+2 peut-il atteindre ?", "Le plus petit total est 5 et le plus grand est 26."],
      ["Que veut dire d% ?", "C'est un dé à 100 faces, donc chaque lancer est un nombre de 1 à 100."],
    ],
    ja: [
      ["どの書き方が使えますか？", "2d6+3、d20、d% のような形です。0d6、2d1、abc、101d6、2d6+1001 は受け付けません。"],
      ["欄と書き方の箱は連動しますか？", "はい。どちらかを変えると、もう片方も更新されます。"],
      ["3d8+2 の合計はどこからどこまでですか？", "いちばん小さい合計は5、いちばん大きい合計は26です。"],
      ["d% とは何ですか？", "100面のサイコロで、出目は1から100です。"],
    ],
  },
  card: {
    en: [
      ["How many cards are in the deck?", "52. Turn on Add 2 jokers and the deck has 54."],
      ["What happens after every card has been drawn?", "The page says the deck is empty and offers Shuffle deck."],
      ["Does Put each card back change the chances?", "Yes. Each draw is then from the full deck, so the same card can appear again."],
      ["Are the faces a copy of a shop deck?", "No. Rank and suit are drawn with simple shapes made for this site."],
    ],
    es: [
      ["¿Cuántas cartas tiene el mazo?", "52. Si activas Añadir 2 comodines, el mazo tiene 54."],
      ["¿Qué pasa cuando ya no quedan cartas?", "La página dice que el mazo está vacío y ofrece Mezclar el mazo."],
      ["¿Devolver cada carta cambia las posibilidades?", "Sí. Cada extracción sale del mazo completo, así que la misma carta puede salir otra vez."],
      ["¿Las caras copian una baraja de tienda?", "No. El valor y el palo se dibujan con formas simples hechas para este sitio."],
    ],
  },
  team: {
    en: [
      ["How are 10 people split into 3 teams?", "The sizes are 4, 3, and 3. Extra people go to the first teams."],
      ["What does People per team do with 10 people and 3 each?", "You get 4 teams sized 3, 3, 2, and 2."],
      ["What if I ask for 3 teams and only have 2 names?", "A red note says you asked for 3 teams but there are only 2 names."],
      ["Can I put the teams on a slide?", "Yes. Download image makes a wide picture with every team, and Print makes a paper copy."],
    ],
    es: [
      ["¿Cómo se reparten 10 personas en 3 equipos?", "Los tamaños son 4, 3 y 3. Las personas de más van a los primeros equipos."],
      ["¿Qué hace Personas por equipo con 10 personas y 3?", "Salen 4 equipos de 3, 3, 2 y 2."],
      ["¿Y si pido 3 equipos con solo 2 nombres?", "Un aviso rojo dice que pediste 3 equipos pero solo hay 2 nombres."],
      ["¿Puedo poner los equipos en una diapositiva?", "Sí. Descargar imagen hace una foto ancha con todos los equipos, e Imprimir saca una hoja."],
    ],
    ja: [
      ["10人を3チームにするとどうなりますか？", "人数は4、3、3です。余った人は前のチームに入ります。"],
      ["10人を1チーム3人にするとどうなりますか？", "4チームになり、人数は3、3、2、2です。"],
      ["2人しかいないのに3チームだとどうなりますか？", "赤い文が、3チームを求めたが名前は2人しかいない、と伝えます。"],
      ["スライドに載せられますか？", "はい。画像をダウンロードは全チームの横長の絵で、印刷は紙用です。"],
    ],
  },
  food: {
    en: [
      ["How many dishes are on Dinner at the start?", "Twelve, so each slice is 30 degrees and about 8.3 percent."],
      ["Do Lunch edits change Dinner?", "No. Each meal tab keeps its own list and its own saved edits."],
      ["Can I replace the list with three dishes?", "Yes. Three entries make three slices of 120 degrees."],
      ["Are restaurant names included?", "No. The lists are general dish types only."],
    ],
    es: [
      ["¿Cuántos platos tiene la cena al empezar?", "Doce, así que cada parte mide 30 grados y cerca del 8,3 por ciento."],
      ["¿Editar la comida cambia la cena?", "No. Cada pestaña guarda su lista y sus cambios."],
      ["¿Puedo dejar solo tres platos?", "Sí. Tres opciones hacen tres partes de 120 grados."],
      ["¿Hay nombres de restaurantes?", "No. Las listas son solo tipos de plato."],
    ],
    ja: [
      ["夜ごはんは最初何品ですか？", "12品です。それぞれ30度で、約8.3パーセントです。"],
      ["昼ごはんの編集は夜ごはんに影響しますか？", "いいえ。食事のタブごとにリストと保存が分かれます。"],
      ["3品だけにできますか？", "はい。3件ならそれぞれ120度です。"],
      ["店の名前は入りますか？", "いいえ。リストは料理の種類だけです。"],
    ],
  },
  td: {
    en: [
      ["How many questions are in each deck?", "At least 40 in Easy Truth, Easy Dare, Party Truth, and Party Dare."],
      ["When does a question repeat?", "Not until every question in that deck has been used. The next draw reshuffles and shows Used 1 again."],
      ["Can I add my own question?", "Yes. Each deck can hold up to 200 questions, with 200 characters each, saved on this device."],
      ["What should I do with a dare I do not like?", "Skip it. The page asks you to pick dares that are safe, legal, and fun for everyone."],
    ],
    es: [
      ["¿Cuántas preguntas tiene cada mazo?", "Al menos 40 en Verdad fácil, Reto fácil, Verdad de fiesta y Reto de fiesta."],
      ["¿Cuándo se repite una pregunta?", "Cuando ese mazo se ha usado entero. La siguiente extracción lo mezcla de nuevo y muestra Usadas 1."],
      ["¿Puedo añadir una pregunta mía?", "Sí. Cada mazo puede guardar hasta 200 preguntas de 200 caracteres, en este dispositivo."],
      ["¿Qué hago con un reto que no me gusta?", "Sáltalos. La página pide elegir retos seguros, legales y divertidos para todos."],
    ],
  },
};

export function getCopy(lang, tool) {
  return {
    intro: INTRO[tool][lang],
    how: how(lang, tool),
    example: EXAMPLE[tool][lang],
    faq: FAQ[tool][lang].map(([q, a]) => ({ q, a })),
    limit: LIMIT[tool][lang],
  };
}
