// 時系列データ処理モジュール
const TimeSeriesProcessor = {
    /**
     * 週別にデータを集計
     * @param {Array} csvData - CSVデータ
     * @param {Object} config - 技術分野設定
     * @returns {Object} 週ごとの集計データ
     */
    aggregateByWeek(csvData, config) {
        const weeklyData = {};
        
        csvData.forEach(row => {
            // weekDateフィールドを使用
            const weekDate = row['weekDate'];
            if (!weekDate) return; // 週の日付がない場合はスキップ
            
            const date = new Date(weekDate);
            if (isNaN(date.getTime())) return; // 無効な日付はスキップ
            
            // 週の日付をキーとして使用
            const weekKey = weekDate;
            const category = row['技術分野'];
            const hours = parseFloat(row['作業時間(h)']) || 0;
            
            // 週のデータ初期化
            if (!weeklyData[weekKey]) {
                weeklyData[weekKey] = {
                    week: weekKey,
                    date: date,
                    categories: {}
                };
            }
            
            // 技術分野ごとの合計
            if (!weeklyData[weekKey].categories[category]) {
                weeklyData[weekKey].categories[category] = 0;
            }
            weeklyData[weekKey].categories[category] += hours;
        });
        
        // 週の順番でソート
        return Object.values(weeklyData).sort((a, b) => a.date - b.date);
    },
    
    /**
     * 月別にデータを集計
     * @param {Array} csvData - CSVデータ
     * @param {Object} config - 技術分野設定
     * @returns {Object} 月ごとの集計データ
     */
    aggregateByMonth(csvData, config) {
        const monthlyData = {};
        
        csvData.forEach(row => {
            // weekDateフィールドを使用
            const weekDate = row['weekDate'];
            if (!weekDate) return; // 週の日付がない場合はスキップ
            
            const date = new Date(weekDate);
            if (isNaN(date.getTime())) return; // 無効な日付はスキップ
            
            // YYYY-MM形式の月キー
            const monthKey = this.getYearMonth(date);
            const category = row['技術分野'];
            const hours = parseFloat(row['作業時間(h)']) || 0;
            
            // 月のデータ初期化
            if (!monthlyData[monthKey]) {
                monthlyData[monthKey] = {
                    month: monthKey,
                    date: date,
                    categories: {}
                };
            }
            
            // 技術分野ごとの合計
            if (!monthlyData[monthKey].categories[category]) {
                monthlyData[monthKey].categories[category] = 0;
            }
            monthlyData[monthKey].categories[category] += hours;
        });
        
        // 月の順番でソート
        return Object.values(monthlyData).sort((a, b) => a.date - b.date);
    },
    
    /**
     * ISO 8601週番号を取得（YYYY-Wnn形式）
     * @param {Date} date - 日付
     * @returns {string} 週番号（例: "2024-W44"）
     */
    getISOWeek(date) {
        const target = new Date(date.valueOf());
        const dayNum = (date.getDay() + 6) % 7;
        target.setDate(target.getDate() - dayNum + 3);
        const firstThursday = target.valueOf();
        target.setMonth(0, 1);
        if (target.getDay() !== 4) {
            target.setMonth(0, 1 + ((4 - target.getDay()) + 7) % 7);
        }
        const weekNum = 1 + Math.ceil((firstThursday - target) / 604800000);
        return target.getFullYear() + '-W' + String(weekNum).padStart(2, '0');
    },
    
    /**
     * 年月を取得（YYYY-MM形式）
     * @param {Date} date - 日付
     * @returns {string} 年月（例: "2024-10"）
     */
    getYearMonth(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        return `${year}-${month}`;
    },
    
    /**
     * すべての技術分野を抽出
     * @param {Array} timeSeriesData - 時系列データ
     * @returns {Array} 技術分野のリスト
     */
    getAllCategories(timeSeriesData) {
        const categoriesSet = new Set();
        timeSeriesData.forEach(period => {
            Object.keys(period.categories).forEach(cat => categoriesSet.add(cat));
        });
        return Array.from(categoriesSet);
    },
    
    /**
     * 期間の統計情報を取得
     * @param {Array} timeSeriesData - 時系列データ
     * @returns {Object} 統計情報
     */
    getStatistics(timeSeriesData) {
        let totalHours = 0;
        let maxHoursPerPeriod = 0;
        const categoryTotals = {};
        
        timeSeriesData.forEach(period => {
            let periodTotal = 0;
            Object.entries(period.categories).forEach(([cat, hours]) => {
                periodTotal += hours;
                categoryTotals[cat] = (categoryTotals[cat] || 0) + hours;
            });
            totalHours += periodTotal;
            maxHoursPerPeriod = Math.max(maxHoursPerPeriod, periodTotal);
        });
        
        return {
            totalHours,
            maxHoursPerPeriod,
            periodCount: timeSeriesData.length,
            averageHoursPerPeriod: totalHours / timeSeriesData.length || 0,
            categoryTotals
        };
    }
};
