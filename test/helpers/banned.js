export const BRANDS = [
  /wheel of names/i,
  /wheel decide/i,
  /pickerwheel/i,
  /magic 8/i,
  /8 ball/i,
  /wheel of fortune/i,
  /dungeons/i,
  /d&d/i,
  /wheelofnames/i,
  /wheeldecide/i,
  /la roue de la fortune/i,
];

export const BANNED = {
  en: [
    /\braffle\b/i, /\bgiveaway\b/i, /\blottery\b/i, /\blotto\b/i, /\bprizes?\b/i, /\bbets?\b/i, /\bbetting\b/i,
    /\bwager\b/i, /\bgambl\w*/i, /\bcasino\b/i, /\broulette\b/i, /\bjackpot\b/i, /\bodds\b/i, /\blucky\b/i,
    /\bwins?\b/i, /\bwinners?\b/i, /\bwinning\b/i, /\bsweepstakes?\b/i, /real money/i, /true random/i,
    /truly random/i, /official example/i, /\blorem\b/i, /\bTODO\b/, /\bundefined\b/i, /\bNaN\b/, /\[object/i,
    /\bmedical\b/i, /\bdiagnos\w*/i, /legal advice/i, /financial advice/i, /\binvestment\b/i, /\bJPEG\b/i, /\bembed\b/i,
  ],
  es: [
    /\bcasino\b/i, /\bapuestas?\b/i, /\bapostar\b/i, /\bpremios?\b/i, /\brifa\b/i, /\bloter[ií]a\b/i, /\bjackpot\b/i,
    /dinero real/i, /\bganadores?\b/i, /\bganadora\b/i, /\bganar\b/i, /\bsorteo\b/i,
  ],
  fr: [
    /\bloterie\b/i, /\bcasino\b/i, /\bpari\b/i, /\bparis\b/i, /\bparier\b/i, /\bjackpot\b/i, /\bgagnants?\b/i,
    /\bgagnante?s?\b/i, /\bgagner\b/i, /\bconcours\b/i, /\bcadeaux?\b/i, /argent réel/i, /machine à sous/i,
  ],
  ja: [/カジノ/, /ギャンブル/, /賭/, /宝くじ/, /景品/, /懸賞/, /当選/, /賞品/, /ジャックポット/, /ラッキー/, /本物のお金/],
};

export const RISKY = /\b(kiss|drink|beer|wine|naked|sex|money|dollar|lick|touch|beso|besar|beber|cerveza|vino|desnudo|sexo|dinero|dólar|dolar|lamer|tocar)\b/i;

export function stripAllowed(text, allowed) {
  let next = text;
  for (const sentence of allowed) {
    if (sentence) next = next.split(sentence).join(" ");
  }
  return next.replace(/\bsorteo de nombres\b/gi, " ");
}
