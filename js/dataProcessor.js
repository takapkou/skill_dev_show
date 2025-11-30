// データ処理・集計モジュール
const DataProcessor = {
    /**
     * CSVデータを集計して表示用のデータ構造に変換
     * @param {Array} csvData - パースされたCSVデータ
     * @param {Object} config - 技術分野の設定（techCategories）
     * @returns {Object} - 集計されたデータ
     */
    aggregate(csvData, config) {
        // データ構造の初期化
        const result = {
            categories: [],      // 大分類の配列
            subcategories: {},   // 小分類のマップ
            maxHours: 0          // 最大時間（グラフのスケール用）
        };
        
        // 各技術分野ごとに初期化
        Object.keys(config).forEach(category => {
            result.subcategories[category] = {};
            config[category].subcategories.forEach(sub => {
                result.subcategories[category][sub] = {
                    total: 0,
                    memos: []
                };
            });
        });
        
        // データを集計
        csvData.forEach(row => {
            const category = row['技術分野'];
            const subcategory = row['小分類'];
            const hours = parseFloat(row['作業時間(h)']) || 0;
            const memo = row['メモ'] || '';
            const weekDate = row['weekDate'] || '';
            
            // 技術分野が設定に存在するかチェック
            if (!config[category]) {
                console.warn(`Unknown category: ${category}`);
                return;
            }
            
            // 小分類が存在するかチェック
            if (!result.subcategories[category][subcategory]) {
                result.subcategories[category][subcategory] = {
                    total: 0,
                    memos: []
                };
            }
            
            // 時間を累積
            result.subcategories[category][subcategory].total += hours;
            
            // メモを保存（空でない場合のみ）
            if (memo) {
                result.subcategories[category][subcategory].memos.push({
                    weekDate,
                    memo,
                    hours
                });
            }
        });
        
        // 大分類ごとの合計を計算
        Object.keys(config).forEach(category => {
            let categoryTotal = 0;
            const subcats = result.subcategories[category];
            
            Object.keys(subcats).forEach(subcategory => {
                categoryTotal += subcats[subcategory].total;
            });
            
            if (categoryTotal > 0) {
                result.categories.push({
                    name: category,
                    total: categoryTotal,
                    color: config[category].color
                });
                
                // 最大値を更新
                if (categoryTotal > result.maxHours) {
                    result.maxHours = categoryTotal;
                }
            }
        });
        
        // 大分類を時間順にソート（降順）
        result.categories.sort((a, b) => b.total - a.total);
        
        // 小分類もソート
        Object.keys(result.subcategories).forEach(category => {
            const subcats = result.subcategories[category];
            const sorted = {};
            
            Object.keys(subcats)
                .sort((a, b) => subcats[b].total - subcats[a].total)
                .forEach(key => {
                    sorted[key] = subcats[key];
                });
            
            result.subcategories[category] = sorted;
        });
        
        return result;
    },
    
    /**
     * 統計情報を計算
     * @param {Object} data - 集計されたデータ
     * @returns {Object} - 統計情報
     */
    calculateStats(data) {
        const totalHours = data.categories.reduce((sum, cat) => sum + cat.total, 0);
        const categoryCount = data.categories.length;
        const avgHours = categoryCount > 0 ? totalHours / categoryCount : 0;
        
        return {
            totalHours: totalHours.toFixed(1),
            categoryCount,
            avgHours: avgHours.toFixed(1)
        };
    },
    
    /**
     * データをエクスポート用にフォーマット
     * @param {Object} data - 集計されたデータ
     * @returns {string} - CSV形式の文字列
     */
    exportToCSV(data) {
        let csv = '技術分野,累計時間(h)\n';
        
        data.categories.forEach(cat => {
            csv += `${cat.name},${cat.total.toFixed(1)}\n`;
            
            const subcats = data.subcategories[cat.name];
            Object.keys(subcats).forEach(subcat => {
                const subData = subcats[subcat];
                csv += `  ${subcat},${subData.total.toFixed(1)}\n`;
            });
        });
        
        return csv;
    }
};
