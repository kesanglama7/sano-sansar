/**
 * Greetings shown by the page preloader (src/components/layout/preloader.tsx),
 * in order. The first one stays on screen a little longer, the ones in the
 * middle flash by quickly, and the last one stays until the page is ready.
 *
 * To add a language, add an entry: `lang` is its BCP 47 code, so browsers and
 * screen readers pick the right font and pronunciation. Kalam (the heading
 * font) has Latin and Devanagari glyphs; other scripts use a system font.
 * Each extra greeting adds `PRELOADER_TIMING.wordInterval` (0.15 s).
 */
export type Greeting = {
  text: string;
  lang: string;
};

export const preloaderGreetings: Greeting[] = [
  { text: "Hello", lang: "en" },
  { text: "Bonjour", lang: "fr" },
  { text: "Ciao", lang: "it" },
  { text: "Olá", lang: "pt" },
  { text: "やあ", lang: "ja" },
  { text: "Hallå", lang: "sv" },
  { text: "Guten tag", lang: "de" },
  // Last: stays on screen while the page finishes loading.
  { text: "नमस्ते", lang: "ne" },
];
