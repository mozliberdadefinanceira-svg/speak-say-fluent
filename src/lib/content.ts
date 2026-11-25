export type Locale = "mz" | "br";
export type Word = { id: string; en: string; pt: string; br?: string | undefined; alt?: string[] | undefined };
export type Topic = { id: string; title: string; emoji: string; words: Word[] };
export type Level = { n: number; title: string; topics: Topic[] };

const w = (id: string, en: string, pt: string, br?: string, alt?: string[]): Word => ({ id, en, pt, br, alt });

export const LEVELS: Level[] = [
  {
    n: 1,
    title: "Primeiros contactos",
    topics: [
      { id: "1.1", title: "Cumprimentos", emoji: "👋", words: [
        w("hello", "Hello", "Olá", "Oi", ["ola", "oi"]),
        w("hi", "Hi", "Oi", "Oi", ["ola"]),
        w("goodbye", "Goodbye", "Adeus", "Tchau", ["xau", "tchau", "adeus"]),
        w("seeyou", "See you later", "Até logo", "Até mais", ["ate logo", "ate mais", "ate ja"]),
        w("howareyou", "How are you?", "Como estás?", "Como vai você?", ["como esta", "como vai", "tudo bem"]),
      ]},
      { id: "1.2", title: "Horários", emoji: "⏰", words: [
        w("goodmorning", "Good morning", "Bom dia"),
        w("goodafternoon", "Good afternoon", "Boa tarde"),
        w("goodnight", "Good night", "Boa noite"),
        w("seeyoutomorrow", "See you tomorrow", "Até amanhã"),
        w("today", "Today", "Hoje"),
      ]},
      { id: "1.3", title: "Cortesia", emoji: "🙏", words: [
        w("please", "Please", "Por favor"),
        w("thankyou", "Thank you", "Obrigado", "Obrigado", ["obrigada"]),
        w("welcome", "You're welcome", "De nada"),
        w("sorry", "Sorry", "Desculpa", "Desculpe", ["desculpe", "desculpa", "perdao"]),
        w("excuseme", "Excuse me", "Com licença"),
      ]},
      { id: "1.4", title: "Apresentações", emoji: "🤝", words: [
        w("myname", "My name is", "O meu nome é", "Meu nome é", ["meu nome e", "chamo me", "me chamo"]),
        w("nicetomeet", "Nice to meet you", "Prazer em conhecer", "Prazer em conhecer", ["prazer", "muito prazer"]),
        w("fromMoz", "I am from Mozambique", "Eu sou de Moçambique", "Eu sou de Moçambique", ["sou de mocambique"]),
        w("yes", "Yes", "Sim"),
        w("no", "No", "Não"),
      ]},
    ],
  },
  {
    n: 2,
    title: "Sobrevivência",
    topics: [
      { id: "2.1", title: "Emergências", emoji: "🆘", words: [
        w("water", "Water", "Água"),
        w("help", "Help!", "Socorro!", "Socorro!", ["ajuda"]),
        w("bathroom", "Where is the bathroom?", "Onde fica a casa de banho?", "Onde fica o banheiro?", ["onde e a casa de banho", "onde fica o banheiro", "onde e o banheiro"]),
        w("dontunderstand", "I don't understand", "Não entendo", "Não entendo", ["nao percebo", "nao compreendo"]),
        w("howmuch", "How much?", "Quanto custa?", "Quanto custa?", ["quanto e"]),
      ]},
    ],
  },
  { n: 3, title: "Compras", topics: [] },
  { n: 4, title: "Na rua", topics: [] },
  { n: 5, title: "Trabalho", topics: [] },
];

export const THINGS: { id: string; title: string; emoji: string; words: Word[] }[] = [
  { id: "casa", title: "Casa", emoji: "🏠", words: [
    w("house", "House", "Casa"), w("door", "Door", "Porta"), w("bed", "Bed", "Cama"),
    w("kitchen", "Kitchen", "Cozinha"), w("window", "Window", "Janela"),
  ]},
  { id: "rua", title: "Rua", emoji: "🛣️", words: [
    w("street", "Street", "Rua"), w("car", "Car", "Carro"), w("shop", "Shop", "Loja"),
    w("market", "Market", "Mercado"), w("hospital", "Hospital", "Hospital"),
  ]},
  { id: "comida", title: "Comida", emoji: "🍚", words: [
    w("rice", "Rice", "Arroz"), w("bread", "Bread", "Pão"), w("chicken", "Chicken", "Frango"),
    w("fish", "Fish", "Peixe"), w("breakfast", "Breakfast", "Pequeno-almoço", "Café da manhã"),
  ]},
  { id: "transporte", title: "Transporte", emoji: "🚌", words: [
    w("bus", "Bus", "Machimbombo", "Ônibus", ["autocarro", "chapa", "onibus"]),
    w("taxi", "Taxi", "Táxi"), w("train", "Train", "Comboio", "Trem"),
    w("bicycle", "Bicycle", "Bicicleta"), w("phone", "Phone", "Telemóvel", "Celular", ["telefone"]),
  ]},
];

export const SENTENCES = [
  "Good morning, my name is Ana",
  "Hello, how are you?",
  "Thank you, see you tomorrow",
  "Excuse me, where is the bathroom?",
  "Nice to meet you",
  "I am from Mozambique",
];

export const ALL_WORDS: Word[] = [
  ...LEVELS.flatMap((l) => l.topics.flatMap((t) => t.words)),
  ...THINGS.flatMap((t) => t.words),
];
export const wordById = (id: string) => ALL_WORDS.find((x) => x.id === id)!;
export const levelWords = (n: number) => LEVELS.find((l) => l.n === n)?.topics.flatMap((t) => t.words) ?? [];
export const ptOf = (word: Word, loc: Locale) => (loc === "br" && word.br ? word.br : word.pt);
export const ptAnswers = (word: Word) => [word.pt, word.br ?? word.pt, ...(word.alt ?? [])];

export function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j]!, r[i]!];
  }
  return r;
}

/** 4 options: the correct one + 3 similar distractors (same topic first). */
export function helpOptions(word: Word, loc: Locale): string[] {
  const group =
    LEVELS.flatMap((l) => l.topics).find((t) => t.words.some((x) => x.id === word.id))?.words ??
    THINGS.find((t) => t.words.some((x) => x.id === word.id))?.words ?? [];
  const correct = ptOf(word, loc);
  const pool = [...shuffle(group), ...shuffle(ALL_WORDS)]
    .map((x) => ptOf(x, loc))
    .filter((p) => p !== correct);
  const uniq = [...new Set(pool)].slice(0, 3);
  return shuffle([correct, ...uniq]);
}

export const T = {
  mz: { user: "utilizador", fail: "Não passaste desta vez", you: "tu", settingsLang: "Português de Moçambique" },
  br: { user: "usuário", fail: "Não foi dessa vez", you: "você", settingsLang: "Português do Brasil" },
};
