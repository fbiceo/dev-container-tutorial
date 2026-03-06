import { defineConfig } from 'vite';

// Vite 開發伺服器配置
export default defineConfig({
    // 指定前端原始碼目錄
    root: 'client',

    server: {
        // 監聽所有網路介面（容器內需要）
        host: '0.0.0.0',
        port: 5173,

        // API 代理設定（避免 CORS 問題）
        proxy: {
            '/api': {
                target: 'http://localhost:3000',
                changeOrigin: true,
            },
        },
    },

    build: {
        // 建置輸出目錄
        outDir: '../dist',
        emptyOutDir: true,
    },
});
