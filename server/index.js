// ============================================================
// Express 後端 API 伺服器
// 提供 RESTful API 讓前端存取資料庫
// ============================================================

import express from 'express';
import cors from 'cors';
import pg from 'pg';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 建立 Express 應用
const app = express();
const PORT = process.env.API_PORT || 3000;

// ============================================================
// 中介軟體
// ============================================================
app.use(cors());
app.use(express.json());

// ============================================================
// 資料庫連線
// ============================================================
const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://devuser:devpass@db:5432/devdb',
});

// 測試資料庫連線
pool.query('SELECT NOW()')
    .then(() => console.log('✅ 資料庫連線成功'))
    .catch((err) => console.error('❌ 資料庫連線失敗:', err.message));

// ============================================================
// API 路由
// ============================================================

// 健康檢查
app.get('/api/health', async (req, res) => {
    try {
        const dbResult = await pool.query('SELECT NOW() as current_time');
        res.json({
            status: 'healthy',
            timestamp: new Date().toISOString(),
            database: {
                connected: true,
                serverTime: dbResult.rows[0].current_time,
            },
            environment: {
                nodeVersion: process.version,
                platform: process.platform,
                arch: process.arch,
                // 顯示是否在容器中執行
                isContainer: process.env.NODE_ENV === 'development' && process.env.DATABASE_URL?.includes('@db:'),
            },
        });
    } catch (err) {
        res.status(500).json({
            status: 'unhealthy',
            error: err.message,
        });
    }
});

// 取得所有書籤
app.get('/api/bookmarks', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM bookmarks ORDER BY created_at DESC'
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 新增書籤
app.post('/api/bookmarks', async (req, res) => {
    const { title, url, description } = req.body;

    if (!title || !url) {
        return res.status(400).json({ error: '標題和網址為必填' });
    }

    try {
        const result = await pool.query(
            'INSERT INTO bookmarks (title, url, description) VALUES ($1, $2, $3) RETURNING *',
            [title, url, description || null]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 刪除書籤
app.delete('/api/bookmarks/:id', async (req, res) => {
    try {
        const result = await pool.query(
            'DELETE FROM bookmarks WHERE id = $1 RETURNING *',
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: '找不到該書籤' });
        }

        res.json({ message: '已刪除', deleted: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 環境資訊（用於教學展示）
app.get('/api/env-info', (req, res) => {
    res.json({
        nodeVersion: process.version,
        platform: process.platform,
        arch: process.arch,
        hostname: process.env.HOSTNAME || 'unknown',
        workdir: process.cwd(),
        uptime: `${Math.floor(process.uptime())} 秒`,
        memory: {
            total: `${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)} MB`,
            used: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)} MB`,
        },
    });
});

// ============================================================
// 啟動伺服器
// ============================================================
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 API 伺服器已啟動: http://localhost:${PORT}`);
    console.log(`📋 API 端點:`);
    console.log(`   GET  /api/health     — 健康檢查`);
    console.log(`   GET  /api/bookmarks  — 取得所有書籤`);
    console.log(`   POST /api/bookmarks  — 新增書籤`);
    console.log(`   DELETE /api/bookmarks/:id — 刪除書籤`);
    console.log(`   GET  /api/env-info   — 環境資訊`);
});
