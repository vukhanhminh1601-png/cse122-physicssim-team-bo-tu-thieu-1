/**
 * js/modules/flashcards.js
 * Module Thẻ ghi nhớ 3D CSS (Flashcards) và Trắc nghiệm nhanh (Quick Quiz)
 * Sử dụng hiệu ứng lật 3D CSS (perspective + transform-style: preserve-3d).
 */

import { escapeHtml, formatPhysicsHtml, isQuestionCorrect, getCurrentUser, getTopicBadge, showToast } from '../main.js';

function getMasteredKey() {
  const user = getCurrentUser();
  return `physicssim_mastered_cards_${user?.id || 'guest-local'}`;
}

function getMasteredSet() {
  try {
    const key = getMasteredKey();
    const scoped = localStorage.getItem(key);
    if (scoped !== null) {
      const arr = JSON.parse(scoped);
      return new Set(Array.isArray(arr) ? arr : []);
    }
    // Di trú dữ liệu cũ một lần nếu có
    const legacy = localStorage.getItem('physicssim_mastered_cards');
    if (legacy) {
      const arr = JSON.parse(legacy);
      if (Array.isArray(arr)) {
        localStorage.setItem(key, JSON.stringify(arr));
        return new Set(arr);
      }
    }
    return new Set();
  } catch {
    return new Set();
  }
}

function saveMasteredSet(set) {
  try {
    localStorage.setItem(getMasteredKey(), JSON.stringify([...set]));
  } catch {}
}

function shuffleInPlace(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Khởi tạo bộ Flashcards 3D tương tác trong container.
 */
export function initFlashcardsWidget(container, allCards = []) {
  let activeTopic = 'all';
  let onlyUnmastered = false;
  let cards = [...allCards];
  let currentIndex = 0;
  let isFlipped = false;
  const mastered = getMasteredSet();

  function getFiltered() {
    let base = activeTopic === 'all' ? cards : cards.filter(c => c.topicId === activeTopic);
    if (onlyUnmastered) base = base.filter(c => !mastered.has(c.id));
    return base;
  }

  function render() {
    const topicPool = activeTopic === 'all' ? cards : cards.filter(c => c.topicId === activeTopic);
    const list = onlyUnmastered ? topicPool.filter(c => !mastered.has(c.id)) : topicPool;
    if (currentIndex >= list.length) currentIndex = 0;

    const card = list[currentIndex];
    const masteredCount = topicPool.filter(c => mastered.has(c.id)).length;
    const pct = topicPool.length ? Math.round((masteredCount / topicPool.length) * 100) : 0;

    const topicTabs = [
      { id: 'all', label: 'Tất cả' },
      { id: 't-mechanics', label: '⚙️ Cơ học' },
      { id: 't-thermo', label: '🔥 Nhiệt học' },
      { id: 't-electric', label: '⚡ Điện học' },
      { id: 't-magnetism', label: '🧲 Từ học' },
      { id: 't-optics', label: '🌈 Quang học' },
      { id: 't-waves', label: '🌊 Sóng' }
    ];

    container.innerHTML = `
      <div class="flex-between flex-wrap mb-4">
        <div class="flex flex-wrap gap-2">
          ${topicTabs.map(t => `
            <button class="btn btn-sm ${activeTopic === t.id ? 'btn-primary' : 'btn-secondary'}" data-fc-topic="${t.id}">
              ${t.label}
            </button>
          `).join('')}
        </div>
        <div class="flex gap-2" style="align-items:center;">
          <button type="button" class="btn btn-sm ${onlyUnmastered ? 'btn-primary' : 'btn-outline'}" id="fc-filter-unmastered">
            ${onlyUnmastered ? '📌 Đang lọc thẻ chưa thuộc' : '📌 Chỉ ôn thẻ chưa thuộc'}
          </button>
          <span class="text-sm text-secondary">
            Đã thuộc: <strong>${masteredCount}/${topicPool.length}</strong> thẻ (${pct}%)
          </span>
        </div>
      </div>

      <div class="progress-track mb-4">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>

      ${!card ? `<div class="empty-state">${onlyUnmastered && topicPool.length > 0 ? '🎉 Bạn đã thuộc toàn bộ thẻ trong chuyên đề này!' : 'Chưa có thẻ ghi nhớ cho chuyên đề này.'}</div>` : (() => {
        const badge = getTopicBadge(card.topicId);
        const isDone = mastered.has(card.id);
        return `
          <div class="practice-split">
            <div>
              <div class="flashcard-scene" id="fc-scene" title="Nhấn để lật thẻ (hoặc phím Space)">
                <div class="flashcard ${isFlipped ? 'is-flipped' : ''}" id="fc-card">
                  <div class="flashcard-face flashcard-front">
                    <div class="flex-between">
                      <span class="badge ${badge.cls}">${badge.icon} ${badge.label}</span>
                      <span class="badge ${isDone ? 'badge-green' : 'badge-gray'}">
                        ${isDone ? '✓ Đã thuộc' : `Thẻ ${currentIndex + 1} / ${list.length}`}
                      </span>
                    </div>
                    <div style="text-align:center; padding: 12px 0;">
                      <div class="text-xs text-muted mb-2" style="text-transform:uppercase;letter-spacing:.08em;">Câu hỏi / Khái niệm</div>
                      <h3 style="font-size:1.25rem; line-height:1.45;">${formatPhysicsHtml(card.front)}</h3>
                    </div>
                    <div class="flex-between text-xs text-muted">
                      <span>💡 Gợi ý: ${formatPhysicsHtml(card.hint || 'Suy luận từ định luật cơ bản')}</span>
                      <span>Nhấn để lật mặt sau ↻</span>
                    </div>
                  </div>

                  <div class="flashcard-face flashcard-back">
                    <div class="flex-between">
                      <span class="badge ${badge.cls}">Đáp án & Công thức</span>
                      <span class="text-xs text-muted">Thẻ ${currentIndex + 1} / ${list.length}</span>
                    </div>
                    <div style="text-align:center; padding: 8px 0;">
                      <p style="font-size:1.05rem; margin-bottom:14px;">${formatPhysicsHtml(card.back)}</p>
                      <div class="formula-box" style="display:inline-block; text-align:center;">
                        ${formatPhysicsHtml(card.formula || '')}
                      </div>
                    </div>
                    <div class="flex-between text-xs text-muted">
                      <span>Nhấn lại để xem câu hỏi</span>
                      <span>Phím ← / → để chuyển thẻ</span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="flex-between flex-wrap gap-3">
                <div class="flex gap-2">
                  <button class="btn btn-secondary" id="fc-prev">← Thẻ trước</button>
                  <button class="btn btn-secondary" id="fc-flip">↻ Lật thẻ</button>
                  <button class="btn btn-secondary" id="fc-next">Thẻ sau →</button>
                </div>
                <div class="flex gap-2">
                  <button class="btn ${isDone ? 'btn-success' : 'btn-outline'}" id="fc-toggle-master">
                    ${isDone ? '✓ Đã nhớ thẻ này' : 'Đánh dấu đã nhớ'}
                  </button>
                  <button class="btn btn-ghost" id="fc-shuffle">🔀 Xáo trộn</button>
                </div>
              </div>
            </div>

            <aside class="card sticky-panel" style="padding:18px;">
              <div class="flex-between mb-3">
                <h4>📚 Danh sách thẻ (${list.length})</h4>
                <span class="text-xs text-muted">${masteredCount} đã nhớ</span>
              </div>
              <div class="practice-side-list">
                ${list.map((c, idx) => {
                  const doneItem = mastered.has(c.id);
                  return `
                    <button type="button" class="practice-card-item ${idx === currentIndex ? 'active' : ''}" data-fc-jump="${idx}" title="${escapeHtml(c.front)}">
                      <span class="mono text-xs text-muted">#${idx + 1}</span>
                      <span class="practice-card-item-text">${escapeHtml(c.front)}</span>
                      <span class="badge ${doneItem ? 'badge-green' : 'badge-gray'}">${doneItem ? '✓' : '○'}</span>
                    </button>
                  `;
                }).join('')}
              </div>
              <div class="text-xs text-muted mt-3" style="padding-top:10px; border-top:1px solid var(--border-color);">
                Phím tắt: <strong>Space</strong> để lật • <strong>← / →</strong> để chuyển thẻ
              </div>
            </aside>
          </div>
        `;
      })()}
    `;

    // Gắn sự kiện tương tác
    container.querySelector('#fc-filter-unmastered')?.addEventListener('click', () => {
      onlyUnmastered = !onlyUnmastered;
      currentIndex = 0;
      isFlipped = false;
      render();
    });

    container.querySelectorAll('[data-fc-topic]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTopic = btn.dataset.fcTopic;
        currentIndex = 0;
        isFlipped = false;
        render();
      });
    });

    const toggleFlip = () => {
      isFlipped = !isFlipped;
      container.querySelector('#fc-card')?.classList.toggle('is-flipped', isFlipped);
    };

    container.querySelector('#fc-scene')?.addEventListener('click', toggleFlip);
    container.querySelector('#fc-flip')?.addEventListener('click', toggleFlip);

    container.querySelector('#fc-prev')?.addEventListener('click', () => {
      if (!list.length) return;
      currentIndex = (currentIndex - 1 + list.length) % list.length;
      isFlipped = false;
      render();
    });

    container.querySelector('#fc-next')?.addEventListener('click', () => {
      if (!list.length) return;
      currentIndex = (currentIndex + 1) % list.length;
      isFlipped = false;
      render();
    });

    container.querySelector('#fc-toggle-master')?.addEventListener('click', () => {
      if (!card) return;
      if (mastered.has(card.id)) {
        mastered.delete(card.id);
      } else {
        mastered.add(card.id);
        showToast('Đã đánh dấu thuộc thẻ ghi nhớ!', 'success');
      }
      saveMasteredSet(mastered);
      render();
    });

    container.querySelector('#fc-shuffle')?.addEventListener('click', () => {
      shuffleInPlace(cards);
      currentIndex = 0;
      isFlipped = false;
      showToast('Đã xáo trộn bộ thẻ ghi nhớ.', 'info');
      render();
    });

    container.querySelectorAll('[data-fc-jump]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentIndex = Number(btn.dataset.fcJump);
        isFlipped = false;
        render();
      });
    });
  }

  // Hỗ trợ phím tắt Space / Mũi tên khi đang xem Flashcards (không chặn tổ hợp Alt/Ctrl/Meta của trình duyệt)
  const keyHandler = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (!document.body.contains(container) || container.offsetParent === null) return;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
    const list = getFiltered();
    if (!list.length) return;

    if (e.code === 'Space') {
      e.preventDefault();
      isFlipped = !isFlipped;
      container.querySelector('#fc-card')?.classList.toggle('is-flipped', isFlipped);
    } else if (e.code === 'ArrowRight') {
      currentIndex = (currentIndex + 1) % list.length;
      isFlipped = false;
      render();
    } else if (e.code === 'ArrowLeft') {
      currentIndex = (currentIndex - 1 + list.length) % list.length;
      isFlipped = false;
      render();
    }
  };
  window.addEventListener('keydown', keyHandler);

  render();
  return { destroy: () => window.removeEventListener('keydown', keyHandler) };
}

/**
 * Khởi tạo chế độ Trắc nghiệm nhanh (Quick Quiz) theo chủ đề.
 */
export function initQuickQuizWidget(container, allQuestions = []) {
  let topic = 'all';
  let quizSet = [];
  let qIndex = 0;
  let selectedOption = null;
  let score = 0;
  let finished = false;
  let results = [];

  let answeredNumeric = null;

  function startQuiz(selectedTopic = topic) {
    topic = selectedTopic;
    const pool = topic === 'all' ? [...allQuestions] : allQuestions.filter(q => q.topicId === topic);
    quizSet = shuffleInPlace(pool).slice(0, 6);
    qIndex = 0;
    selectedOption = null;
    answeredNumeric = null;
    score = 0;
    finished = false;
    results = new Array(quizSet.length).fill(null);
    render();
  }

  function renderQuizSidebar() {
    const answeredCount = results.filter(r => r !== null).length;
    const accuracy = answeredCount ? Math.round((score / answeredCount) * 100) : 0;
    const progressPct = quizSet.length ? Math.round((answeredCount / quizSet.length) * 100) : 0;
    return `
      <aside class="card sticky-panel" style="padding:18px;">
        <h4 class="mb-3">📊 Tiến độ phiên làm bài</h4>
        <div class="quiz-nav-grid mb-4">
          ${quizSet.map((_, idx) => {
            let cls = '';
            if (results[idx] === 'correct') cls = 'correct';
            else if (results[idx] === 'wrong') cls = 'wrong';
            else if (!finished && idx === qIndex) cls = 'current';
            return `<div class="quiz-pill ${cls}">${idx + 1}</div>`;
          }).join('')}
        </div>
        <div class="flex-between text-xs text-muted mb-2">
          <span>Hoàn thành: <strong>${answeredCount}/${quizSet.length}</strong> câu</span>
          <span>Chính xác: <strong>${accuracy}%</strong></span>
        </div>
        <div class="progress-track mb-4">
          <div class="progress-fill" style="width:${progressPct}%"></div>
        </div>
        <div class="grid-2" style="gap:10px;">
          <div style="padding:10px; border-radius:var(--radius-sm); background:var(--bg-surface-2); border:1px solid var(--border-color); text-align:center;">
            <div class="text-xs text-muted">Đã trả lời</div>
            <div class="mono" style="font-size:1.15rem; font-weight:700;">${answeredCount}</div>
          </div>
          <div style="padding:10px; border-radius:var(--radius-sm); background:var(--success-soft); border:1px solid var(--success); text-align:center;">
            <div class="text-xs text-muted">Trả lời đúng</div>
            <div class="mono" style="font-size:1.15rem; font-weight:700; color:var(--success);">${score}</div>
          </div>
        </div>
        <p class="text-xs text-muted mt-3">Sau khi trả lời, bạn có thể nhấn nút kiểm chứng trực tiếp trên mô hình 3D (nếu có).</p>
        <a class="btn btn-outline btn-sm mt-3" style="width:100%;" href="./exam-taking.html">📝 Làm đề kiểm tra bấm giờ</a>
      </aside>
    `;
  }

  function render() {
    const topicTabs = [
      { id: 'all', label: 'Tổng hợp (6 câu)' },
      { id: 't-mechanics', label: '⚙️ Cơ học' },
      { id: 't-thermo', label: '🔥 Nhiệt học' },
      { id: 't-electric', label: '⚡ Điện học' },
      { id: 't-magnetism', label: '🧲 Từ học' },
      { id: 't-optics', label: '🌈 Quang học' },
      { id: 't-waves', label: '🌊 Sóng' }
    ];

    const headerHtml = `
      <div class="flex-between flex-wrap mb-4">
        <div class="flex flex-wrap gap-2">
          ${topicTabs.map(t => `
            <button class="btn btn-sm ${topic === t.id ? 'btn-primary' : 'btn-secondary'}" data-qz-topic="${t.id}">
              ${t.label}
            </button>
          `).join('')}
        </div>
        <button class="btn btn-ghost btn-sm" id="qz-restart">↻ Làm bộ mới</button>
      </div>
    `;

    if (!quizSet.length) {
      container.innerHTML = `${headerHtml}<div class="empty-state">Chưa có câu hỏi cho chủ đề này.</div>`;
      bindCommon();
      return;
    }

    if (finished) {
      const pct = Math.round((score / quizSet.length) * 100);
      container.innerHTML = `
        ${headerHtml}
        <div class="practice-split">
          <div class="card" style="text-align:center; padding:36px 24px;">
            <div style="font-size:3rem;">${pct >= 80 ? '🏆' : pct >= 50 ? '👏' : '📘'}</div>
            <h3 class="mt-2">Hoàn thành Luyện tập nhanh!</h3>
            <p class="text-secondary mt-2">Bạn trả lời đúng <strong>${score} / ${quizSet.length}</strong> câu hỏi (${pct}%).</p>
            <div class="progress-track mt-4 mb-4"><div class="progress-fill" style="width:${pct}%"></div></div>
            <button class="btn btn-primary" id="qz-play-again">Luyện tập tiếp</button>
          </div>
          ${renderQuizSidebar()}
        </div>
      `;
      bindCommon();
      container.querySelector('#qz-play-again')?.addEventListener('click', () => startQuiz(topic));
      return;
    }

    const q = quizSet[qIndex];
    const badge = getTopicBadge(q.topicId);
    const isNumeric = q.type === 'numeric';
    const isAnswered = isNumeric ? answeredNumeric !== null : selectedOption !== null;
    const wasRight = isAnswered && isQuestionCorrect(q, isNumeric ? answeredNumeric : selectedOption);

    container.innerHTML = `
      ${headerHtml}
      <div class="practice-split">
        <div class="card">
          <div class="flex-between mb-3">
            <span class="badge ${badge.cls}">${badge.icon} ${badge.label}</span>
            <span class="text-sm text-muted">Câu ${qIndex + 1} / ${quizSet.length} • Đúng: ${score}</span>
          </div>
          <h3 style="font-size:1.12rem; margin-bottom:18px;">${formatPhysicsHtml(q.question)}</h3>

          <div>
            ${isNumeric ? `
              <div class="card" style="padding:14px; background:var(--bg-surface-2);">
                <label class="form-label" for="qz-numeric-input">Nhập đáp án số ${q.unit ? `(đơn vị: <strong>${escapeHtml(q.unit)}</strong>)` : ''}</label>
                <div class="flex gap-2 flex-wrap" style="align-items:center;">
                  <input type="number" step="any" id="qz-numeric-input" class="form-control mono" style="max-width:200px;"
                    value="${answeredNumeric !== null ? escapeHtml(answeredNumeric) : ''}" placeholder="VD: 12.5" ${isAnswered ? 'disabled' : ''} />
                  <span class="badge badge-blue">${escapeHtml(q.unit || 'SI')}</span>
                  <span class="text-xs text-muted">Sai số ±${q.tolerancePct ?? 3}%</span>
                  ${!isAnswered ? `<button type="button" class="btn btn-primary btn-sm" id="qz-check-numeric">Kiểm tra</button>` : ''}
                </div>
                ${isAnswered ? `<div class="text-xs text-muted mt-2">Đáp án chuẩn: <strong>${escapeHtml(q.numericAnswer)} ${escapeHtml(q.unit || '')}</strong></div>` : ''}
              </div>
            ` : (q.options || []).map((opt, idx) => {
              let cls = '';
              if (isAnswered) {
                if (idx === q.correctIndex) cls = 'correct';
                else if (idx === selectedOption) cls = 'wrong';
              }
              return `
                <button type="button" class="option-item ${cls}" data-opt="${idx}" style="width:100%; text-align:left;" ${isAnswered ? 'disabled' : ''}>
                  <span class="badge badge-gray">${String.fromCharCode(65 + idx)}</span>
                  <span>${formatPhysicsHtml(opt)}</span>
                </button>
              `;
            }).join('')}
          </div>

          ${isAnswered ? `
            <div class="formula-box mt-4">
              <strong>${wasRight ? '✅ Chính xác!' : '❌ Chưa chính xác.'}</strong>
              ${formatPhysicsHtml(q.explanation || '')}
              ${q.simId ? `<div class="mt-2"><a class="btn btn-outline btn-sm" href="./simulation.html?id=${encodeURIComponent(q.simId)}">🔬 Kiểm chứng bằng Lab 3D</a></div>` : ''}
            </div>
            <div class="flex-between mt-4">
              <span></span>
              <button class="btn btn-primary" id="qz-next">
                ${qIndex + 1 < quizSet.length ? 'Câu tiếp theo →' : 'Xem kết quả'}
              </button>
            </div>
          ` : ''}
        </div>
        ${renderQuizSidebar()}
      </div>
    `;

    bindCommon();
    container.querySelectorAll('[data-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedOption = Number(btn.dataset.opt);
        const isCorrect = isQuestionCorrect(q, selectedOption);
        if (isCorrect) score++;
        results[qIndex] = isCorrect ? 'correct' : 'wrong';
        render();
      });
    });

    container.querySelector('#qz-check-numeric')?.addEventListener('click', () => {
      const raw = container.querySelector('#qz-numeric-input')?.value.trim() ?? '';
      if (raw === '' || !Number.isFinite(Number(raw))) {
        showToast('Vui lòng nhập một giá trị số hợp lệ.', 'warning');
        return;
      }
      answeredNumeric = raw;
      const isCorrect = isQuestionCorrect(q, raw);
      if (isCorrect) score++;
      results[qIndex] = isCorrect ? 'correct' : 'wrong';
      render();
    });

    container.querySelector('#qz-next')?.addEventListener('click', () => {
      if (qIndex + 1 < quizSet.length) {
        qIndex++;
        selectedOption = null;
        answeredNumeric = null;
      } else {
        finished = true;
      }
      render();
    });
  }

  function bindCommon() {
    container.querySelectorAll('[data-qz-topic]').forEach(btn => {
      btn.addEventListener('click', () => startQuiz(btn.dataset.qzTopic));
    });
    container.querySelector('#qz-restart')?.addEventListener('click', () => startQuiz(topic));
  }

  startQuiz('all');
}
