-- ============================================================
-- 資料庫初始化腳本
-- 首次啟動 PostgreSQL 容器時自動執行
-- ============================================================

-- 建立範例資料表：書籤（用來展示 CRUD 功能）
CREATE TABLE IF NOT EXISTS bookmarks (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    url TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 插入一些範例資料
INSERT INTO bookmarks (title, url, description) VALUES
    ('Dev Containers 官方文件', 'https://containers.dev/', '開發容器規範的官方網站'),
    ('Docker 官方文件', 'https://docs.docker.com/', 'Docker 完整使用說明'),
    ('VS Code Dev Containers', 'https://code.visualstudio.com/docs/devcontainers/containers', 'VS Code 中使用 Dev Containers 的教學'),
    ('Node.js 官方網站', 'https://nodejs.org/', 'Node.js 執行環境'),
    ('PostgreSQL 文件', 'https://www.postgresql.org/docs/', 'PostgreSQL 資料庫完整文件');

-- 顯示完成訊息
DO $$
BEGIN
    RAISE NOTICE '✅ 資料庫初始化完成！已建立 bookmarks 資料表並插入 5 筆範例資料。';
END $$;
