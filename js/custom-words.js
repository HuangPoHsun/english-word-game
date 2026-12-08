/* ════════════════════════════════════════════
   custom-words.js — 家長自訂必考單字
   ════════════════════════════════════════════ */

const CustomWords = (() => {
  const SK = 'kk_custom_words_v1';

  // 備用干擾選項（當自訂單字不足2個時使用）
  const FALLBACK = ['貓咪','小狗','書包','汽車','房子','蘋果','學校','老師','花朵','魚兒'];

  // ── 基本 CRUD ──────────────────────────────
  function getAll() {
    try { return JSON.parse(localStorage.getItem(SK)) || []; }
    catch { return []; }
  }

  function add(word, translation) {
    const list = getAll();
    list.push({ word: word.trim(), translation: translation.trim() });
    localStorage.setItem(SK, JSON.stringify(list));
  }

  function remove(index) {
    const list = getAll();
    list.splice(index, 1);
    localStorage.setItem(SK, JSON.stringify(list));
  }

  function clear() {
    localStorage.setItem(SK, JSON.stringify([]));
  }

  // ── 匯出／匯入 ─────────────────────────────
  /** 匯出為純文字（每行 "英文,中文"），方便人工閱讀與編輯 */
  function exportText() {
    return getAll().map(x => `${x.word},${x.translation}`).join('\n');
  }

  /**
   * 批次匯入純文字
   * 支援多種分隔符：逗號、Tab、等號、空格（自動偵測）
   * 格式範例（每行一個）：
   *   apple,蘋果
   *   banana  香蕉
   *   dog=狗
   *
   * @param {string} text  貼上的原始文字
   * @returns {{ ok:boolean, added:number, skipped:number, total:number, error?:string }}
   */
  function importText(text) {
    const lines = text.split('\n').map(l => l.trim()).filter(l => l);
    if (lines.length === 0)
      return { ok: false, added: 0, skipped: 0, total: 0, error: '內容是空的' };

    const parsed = [];
    const badLines = [];

    for (const line of lines) {
      let word = '', translation = '';

      if (line.includes(',')) {
        // 逗號分隔（最優先）
        const idx = line.indexOf(',');
        word = line.slice(0, idx);
        translation = line.slice(idx + 1);
      } else if (line.includes('\t')) {
        // Tab 分隔（貼自 Excel/試算表）
        const idx = line.indexOf('\t');
        word = line.slice(0, idx);
        translation = line.slice(idx + 1);
      } else if (line.includes('=')) {
        // 等號分隔
        const idx = line.indexOf('=');
        word = line.slice(0, idx);
        translation = line.slice(idx + 1);
      } else {
        // 空格分隔：第一個空格前為英文，之後為中文
        const idx = line.search(/\s/);
        if (idx > 0) {
          word = line.slice(0, idx);
          translation = line.slice(idx + 1);
        }
      }

      word = word.trim();
      translation = translation.trim();

      if (word && translation) {
        parsed.push({ word, translation });
      } else {
        badLines.push(line);
      }
    }

    if (parsed.length === 0)
      return { ok: false, added: 0, skipped: 0, total: 0,
        error: '找不到有效單字，請確認格式為「apple,蘋果」（英文逗號中文）' };

    const base = getAll();
    const existing = new Set(base.map(x => x.word.toLowerCase()));
    let added = 0, skipped = 0;
    for (const item of parsed) {
      if (!existing.has(item.word.toLowerCase())) {
        base.push({ word: item.word, translation: item.translation });
        existing.add(item.word.toLowerCase());
        added++;
      } else {
        skipped++;
      }
    }
    localStorage.setItem(SK, JSON.stringify(base));
    return { ok: true, added, skipped, total: base.length };
  }

  // ── 出題邏輯 ───────────────────────────────
  // Build quiz question objects from custom words.
  // Question type: identify the Chinese meaning of the English word.
  // Works with ANY number of words (≥1); fills missing distractors from FALLBACK pool.
  function buildQuestions() {
    const list = getAll();
    if (list.length === 0) return [];

    return list.map((item, i) => {
      const others = list.filter((_, j) => j !== i).map(x => x.translation);
      // Shuffle others
      for (let k = others.length - 1; k > 0; k--) {
        const r = Math.floor(Math.random() * (k + 1));
        [others[k], others[r]] = [others[r], others[k]];
      }

      // Fill with fallback distractors if not enough custom words
      const pool = [...others];
      if (pool.length < 2) {
        const extras = FALLBACK
          .filter(f => f !== item.translation && !pool.includes(f))
          .sort(() => Math.random() - 0.5);
        pool.push(...extras);
      }

      return {
        type: 'custom',
        word: item.word,
        translation: item.translation,
        blank: item.word,
        phonetic: '',
        answer: item.translation,
        answerPhonetic: '',
        distractors: [
          { letter: pool[0], phonetic: '' },
          { letter: pool[1], phonetic: '' },
        ],
      };
    });
  }

  return {
    getAll, add, remove, clear,
    exportText, importText,
    buildQuestions,
  };
})();
