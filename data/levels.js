/* Which HSK levels have data in the app, and how many of their lessons are done (ready) out of the book's total.
   Update this when lessons are added. A new level N needs data/hskN-words.js (LIST, VOCAB, EN, PEOPLE, EX) and
   data/hskN-lessons.js (LESSONS, BONUS); its audio/video go to the repo jadehsk/hskN-media (audio/, video/). */
window.HSK_LEVELS = {
  1: { total: 15, ready: 15 },
  2: { total: 15, ready: 15 },
  3: { total: 18, ready: 18 },
  4: { total: 20, ready: 20, audio: false }
};
