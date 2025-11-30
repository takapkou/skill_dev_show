// 設定ファイル読み込みモジュール
const ConfigLoader = {
    config: null,
    
    /**
     * 設定ファイルを読み込む
     * @param {string} configPath - 設定ファイルのパス
     * @returns {Promise<Object>} - 読み込んだ設定
     */
    async loadConfig(configPath = 'config.json') {
        try {
            const response = await fetch(configPath);
            if (!response.ok) {
                throw new Error(`設定ファイルの読み込みに失敗: ${response.status}`);
            }
            
            const data = await response.json();
            this.config = data.categories;
            return this.config;
        } catch (error) {
            console.error('設定ファイル読み込みエラー:', error);
            // フォールバック: デフォルト設定を使用
            return this.getDefaultConfig();
        }
    },
    
    /**
     * デフォルト設定（フォールバック用）
     * @returns {Object} - デフォルト設定
     */
    getDefaultConfig() {
        console.warn('デフォルト設定を使用します');
        return {
            "Linuxアプリ": {
                color: "#4CAF50",
                subcategories: [
                    "プロセス間通信",
                    "チップ間通信",
                    "機器間通信",
                    "オーディオ処理"
                ]
            },
            "Linuxカーネル": {
                color: "#2196F3",
                subcategories: [
                    "デバイス制御",
                    "デバイス設定"
                ]
            },
            "Linux uboot": {
                color: "#FF9800",
                subcategories: [
                    "起動設定"
                ]
            },
            "Linux rootfs": {
                color: "#9C27B0",
                subcategories: [
                    "initramfs"
                ]
            },
            "RTOS DSPソフト": {
                color: "#F44336",
                subcategories: [
                    "ビルド"
                ]
            }
        };
    },
    
    /**
     * カスタム設定ファイルをアップロード
     * @param {File} file - 設定ファイル
     * @returns {Promise<Object>} - 読み込んだ設定
     */
    async loadCustomConfig(file) {
        try {
            const text = await file.text();
            const data = JSON.parse(text);
            
            // 設定の検証
            if (!data.categories) {
                throw new Error('設定ファイルに"categories"が見つかりません');
            }
            
            this.config = data.categories;
            console.log('カスタム設定を読み込みました:', Object.keys(this.config));
            return this.config;
        } catch (error) {
            console.error('カスタム設定読み込みエラー:', error);
            throw error;
        }
    },
    
    /**
     * 現在の設定を取得
     * @returns {Object} - 現在の設定
     */
    getConfig() {
        return this.config || this.getDefaultConfig();
    },
    
    /**
     * 設定をJSON形式でエクスポート
     * @returns {string} - JSON文字列
     */
    exportConfig() {
        const exportData = {
            categories: this.config || this.getDefaultConfig(),
            settings: {
                version: "1.0",
                lastUpdated: new Date().toISOString().split('T')[0]
            }
        };
        return JSON.stringify(exportData, null, 2);
    },
    
    /**
     * 設定ファイルをダウンロード
     */
    downloadConfig() {
        const json = this.exportConfig();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'tech_categories_config.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
};
