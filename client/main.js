// ============================================================
// 前端主程式
// 與 Express API 互動，展示 Dev Container 環境資訊
// ============================================================

const API_BASE = 'http://localhost:3000';

// ============================================================
// 頁面初始化
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    loadEnvInfo();
    loadHealthCheck();
    loadBookmarks();
    setupForm();
});

// ============================================================
// 環境資訊
// ============================================================
async function loadEnvInfo() {
    const grid = document.getElementById('env-grid');

    try {
        const res = await fetch(`${API_BASE}/api/env-info`);
        const data = await res.json();

        const cards = [
            { label: 'Node.js 版本', value: data.nodeVersion },
            { label: '作業系統', value: data.platform },
            { label: '架構', value: data.arch },
            { label: '容器名稱', value: data.hostname },
            { label: '工作目錄', value: data.workdir },
            { label: '運行時間', value: data.uptime },
            { label: '記憶體（已用）', value: data.memory.used },
            { label: '記憶體（總計）', value: data.memory.total },
        ];

        grid.innerHTML = cards
            .map(
                (card) => `
        <div class="env-card">
          <span class="env-card__label">${card.label}</span>
          <span class="env-card__value">${card.value}</span>
        </div>
      `
            )
            .join('');
    } catch (err) {
        grid.innerHTML = `
      <div class="env-card">
        <span class="env-card__label">錯誤</span>
        <span class="env-card__value" style="color: var(--color-danger)">
          無法連接 API — 請確認後端服務是否啟動
        </span>
      </div>
    `;
    }
}

// ============================================================
// 健康檢查
// ============================================================
async function loadHealthCheck() {
    const grid = document.getElementById('health-grid');

    const services = [
        { name: 'API 伺服器', endpoint: `${API_BASE}/api/health` },
        { name: '資料庫', endpoint: `${API_BASE}/api/health` },
    ];

    try {
        const res = await fetch(`${API_BASE}/api/health`);
        const data = await res.json();

        const isDbOk = data.database?.connected;
        const isApiOk = data.status === 'healthy';

        grid.innerHTML = `
      <div class="health-card ${isApiOk ? 'health-card--ok' : 'health-card--error'}">
        <div class="health-dot ${isApiOk ? 'health-dot--ok' : 'health-dot--error'}"></div>
        <div>
          <div class="health-label">API 伺服器</div>
          <div class="health-detail">${isApiOk ? '運作正常' : '連線失敗'}</div>
        </div>
      </div>
      <div class="health-card ${isDbOk ? 'health-card--ok' : 'health-card--error'}">
        <div class="health-dot ${isDbOk ? 'health-dot--ok' : 'health-dot--error'}"></div>
        <div>
          <div class="health-label">PostgreSQL</div>
          <div class="health-detail">${isDbOk ? '已連線' : '未連線'}</div>
        </div>
      </div>
      <div class="health-card ${data.environment?.isContainer ? 'health-card--ok' : ''}">
        <div class="health-dot ${data.environment?.isContainer ? 'health-dot--ok' : 'health-dot--error'}"></div>
        <div>
          <div class="health-label">容器環境</div>
          <div class="health-detail">${data.environment?.isContainer ? 'Dev Container' : '本機'}</div>
        </div>
      </div>
    `;
    } catch (err) {
        grid.innerHTML = `
      <div class="health-card health-card--error">
        <div class="health-dot health-dot--error"></div>
        <div>
          <div class="health-label">API 伺服器</div>
          <div class="health-detail">無法連線</div>
        </div>
      </div>
    `;
    }
}

// ============================================================
// 書籤 CRUD
// ============================================================

// 載入書籤列表
async function loadBookmarks() {
    const list = document.getElementById('bookmark-list');
    const count = document.getElementById('bookmark-count');

    try {
        const res = await fetch(`${API_BASE}/api/bookmarks`);
        const bookmarks = await res.json();

        count.textContent = bookmarks.length;

        if (bookmarks.length === 0) {
            list.innerHTML = `
        <div class="empty-state">
          <p>📭 還沒有書籤，用上方表單新增一個吧！</p>
        </div>
      `;
            return;
        }

        list.innerHTML = bookmarks
            .map(
                (bm) => `
        <div class="bookmark-item" data-id="${bm.id}">
          <div class="bookmark-item__info">
            <div class="bookmark-item__title">${escapeHtml(bm.title)}</div>
            <a class="bookmark-item__url" href="${escapeHtml(bm.url)}" target="_blank" rel="noopener">
              ${escapeHtml(bm.url)}
            </a>
            ${bm.description ? `<div class="bookmark-item__desc">${escapeHtml(bm.description)}</div>` : ''}
          </div>
          <button class="btn btn--danger" onclick="deleteBookmark(${bm.id})">
            刪除
          </button>
        </div>
      `
            )
            .join('');
    } catch (err) {
        list.innerHTML = `
      <div class="empty-state">
        <p>❌ 無法載入書籤：${err.message}</p>
      </div>
    `;
    }
}

// 新增書籤
function setupForm() {
    const form = document.getElementById('bookmark-form');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const title = document.getElementById('input-title').value.trim();
        const url = document.getElementById('input-url').value.trim();
        const description = document.getElementById('input-desc').value.trim();

        if (!title || !url) return;

        try {
            const res = await fetch(`${API_BASE}/api/bookmarks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, url, description }),
            });

            if (!res.ok) throw new Error('新增失敗');

            // 清空表單
            form.reset();

            // 重新載入列表
            await loadBookmarks();

            showToast('✅ 書籤已新增！', 'success');
        } catch (err) {
            showToast(`❌ ${err.message}`, 'error');
        }
    });
}

// 刪除書籤（掛在 window 上讓 onclick 呼叫）
window.deleteBookmark = async function (id) {
    try {
        const res = await fetch(`${API_BASE}/api/bookmarks/${id}`, {
            method: 'DELETE',
        });

        if (!res.ok) throw new Error('刪除失敗');

        await loadBookmarks();
        showToast('🗑️ 書籤已刪除', 'success');
    } catch (err) {
        showToast(`❌ ${err.message}`, 'error');
    }
};

// ============================================================
// 工具函式
// ============================================================

// 防止 XSS
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Toast 通知
function showToast(message, type = 'success') {
    // 移除舊的 toast
    document.querySelectorAll('.toast').forEach((el) => el.remove());

    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    // 3 秒後自動移除
    setTimeout(() => toast.remove(), 3000);
}
