/* ════════════════════════════════════════════
   wrong-words.js — 答錯單字記錄
   ════════════════════════════════════════════ */

const WrongWords = (() => {
  const SK = 'kk_wrong_words_v1';

  function getAll() {
    try { return JSON.parse(localStorage.getItem(SK)) || []; }
    catch { return []; }
  }

  /** 記錄一次答錯，相同單字累加次數 */
  function record(q) {
    const list = getAll();
    const key  = q.word.toLowerCase();
    const hit  = list.find(x => x.word.toLowerCase() === key);
    if (hit) {
      hit.wrongCount++;
      hit.lastWrong = Date.now();
    } else {
      list.push({
        word:       q.word,
        translation: q.translation,
        phonetic:   q.phonetic || '',
        type:       q.type || 'phonetic',
        wrongCount: 1,
        lastWrong:  Date.now(),
      });
    }
    // 依答錯次數排序（多的在前），次數相同則最近在前
    list.sort((a, b) => b.wrongCount - a.wrongCount || b.lastWrong - a.lastWrong);
    localStorage.setItem(SK, JSON.stringify(list));
  }

  function clear() {
    localStorage.removeItem(SK);
  }

  function count() {
    return getAll().length;
  }

  return { getAll, record, clear, count };
})();
