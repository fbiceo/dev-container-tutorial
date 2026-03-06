# ============================================================
# Dev Container 開發環境 Dockerfile
# 基於 Microsoft 官方 Node.js 開發容器映像
# ============================================================

# 使用 Node.js 20 LTS 作為基礎映像
# 這個映像已經預裝了常用開發工具（git、curl、wget 等）
FROM mcr.microsoft.com/devcontainers/javascript-node:20

# ============================================================
# 安裝額外的系統工具
# ============================================================

# 切換到 root 使用者來安裝系統套件
USER root

# 安裝 PostgreSQL 客戶端（用於在容器內連線資料庫）
RUN apt-get update && export DEBIAN_FRONTEND=noninteractive \
    && apt-get -y install --no-install-recommends \
        postgresql-client \
        # 網路除錯工具
        iputils-ping \
        dnsutils \
        # 檔案處理工具
        jq \
        tree \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# ============================================================
# 安裝全域 Node.js 工具
# ============================================================

# 切回一般使用者
USER node

# 安裝常用的全域開發工具
RUN npm install -g \
    # 自動重啟 Node.js 應用（檔案變更時）
    nodemon \
    # TypeScript 編譯器
    typescript \
    # TypeScript 即時執行
    ts-node \
    # 輕量級靜態檔案伺服器
    serve

# ============================================================
# 設定工作目錄
# ============================================================
WORKDIR /workspace
