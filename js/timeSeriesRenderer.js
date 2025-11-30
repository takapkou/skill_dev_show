// 時系列グラフ描画モジュール
const TimeSeriesRenderer = {
    /**
     * 週別グラフを描画
     * @param {Array} weeklyData - 週別集計データ
     * @param {Object} config - 技術分野設定
     */
    renderWeekly(weeklyData, config) {
        const container = document.getElementById('weeklyChartContainer');
        
        if (!weeklyData || weeklyData.length === 0) {
            container.innerHTML = '<p class="placeholder">データがありません</p>';
            return;
        }
        
        this.renderTimeSeriesChart(weeklyData, config, container, 'week');
    },
    
    /**
     * 月別グラフを描画
     * @param {Array} monthlyData - 月別集計データ
     * @param {Object} config - 技術分野設定
     */
    renderMonthly(monthlyData, config) {
        const container = document.getElementById('monthlyChartContainer');
        
        if (!monthlyData || monthlyData.length === 0) {
            container.innerHTML = '<p class="placeholder">データがありません</p>';
            return;
        }
        
        this.renderTimeSeriesChart(monthlyData, config, container, 'month');
    },
    
    /**
     * 時系列グラフを描画（積み上げ棒グラフ）
     * @param {Array} timeSeriesData - 時系列データ
     * @param {Object} config - 技術分野設定
     * @param {HTMLElement} container - コンテナ要素
     * @param {string} periodType - 期間タイプ（'week' or 'month'）
     */
    renderTimeSeriesChart(timeSeriesData, config, container, periodType) {
        // すべての技術分野を取得
        const allCategories = TimeSeriesProcessor.getAllCategories(timeSeriesData);
        
        // 統計情報を取得
        const stats = TimeSeriesProcessor.getStatistics(timeSeriesData);
        const maxHeight = Math.ceil(stats.maxHoursPerPeriod / 10) * 10; // 10時間単位で切り上げ
        
        // HTML生成
        let html = '<div class="time-series-chart">';
        
        // 統計情報
        html += `
            <div class="stats-bar">
                <div class="stat-item">
                    <span class="stat-label">📊 総作業時間</span>
                    <span class="stat-value">${stats.totalHours.toFixed(1)}h</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">📅 期間数</span>
                    <span class="stat-value">${stats.periodCount}${periodType === 'week' ? '週' : 'ヶ月'}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">📈 平均時間/${periodType === 'week' ? '週' : '月'}</span>
                    <span class="stat-value">${stats.averageHoursPerPeriod.toFixed(1)}h</span>
                </div>
            </div>
        `;
        
        // 凡例
        html += '<div class="chart-legend">';
        allCategories.forEach(category => {
            const color = config[category]?.color || '#999';
            const total = stats.categoryTotals[category] || 0;
            html += `
                <div class="legend-item">
                    <span class="legend-color" style="background-color: ${color}"></span>
                    <span class="legend-name">${category}</span>
                    <span class="legend-hours">${total.toFixed(1)}h</span>
                </div>
            `;
        });
        html += '</div>';
        
        // グラフエリア
        html += '<div class="chart-area">';
        
        // Y軸ラベル
        html += '<div class="y-axis">';
        html += '<div class="y-axis-label">作業時間(h)</div>';
        html += '<div class="y-axis-ticks">';
        for (let i = maxHeight; i >= 0; i -= maxHeight / 5) {
            html += `<div class="y-tick">${i}h</div>`;
        }
        html += '</div>';
        html += '</div>';
        
        // 棒グラフエリア
        html += '<div class="bars-container">';
        
        timeSeriesData.forEach(period => {
            const periodLabel = periodType === 'week' ? period.week : period.month;
            const categories = period.categories;
            
            // 期間の総時間を計算
            const totalHours = Object.values(categories).reduce((sum, h) => sum + h, 0);
            
            html += `<div class="bar-group">`;
            html += `<div class="bar-stack">`;
            
            // 積み上げ棒グラフのセグメント
            allCategories.forEach(category => {
                const hours = categories[category] || 0;
                if (hours > 0) {
                    const heightPercent = (hours / maxHeight) * 100;
                    const color = config[category]?.color || '#999';
                    html += `
                        <div class="bar-segment" 
                             style="height: ${heightPercent}%; background-color: ${color}"
                             data-category="${category}"
                             data-hours="${hours.toFixed(1)}"
                             data-period="${periodLabel}"
                             title="${category}: ${hours.toFixed(1)}h">
                        </div>
                    `;
                }
            });
            
            html += `</div>`;
            html += `<div class="x-label">${periodLabel}</div>`;
            html += `<div class="bar-total">${totalHours.toFixed(1)}h</div>`;
            html += `</div>`;
        });
        
        html += '</div>'; // bars-container
        html += '</div>'; // chart-area
        html += '</div>'; // time-series-chart
        
        container.innerHTML = html;
        
        // ホバーイベントを追加
        this.addHoverEffects();
    },
    
    /**
     * バーセグメントにホバーエフェクトを追加
     */
    addHoverEffects() {
        const segments = document.querySelectorAll('.bar-segment');
        const tooltip = this.createTooltip();
        
        segments.forEach(segment => {
            segment.addEventListener('mouseenter', (e) => {
                const category = e.target.dataset.category;
                const hours = e.target.dataset.hours;
                const period = e.target.dataset.period;
                
                tooltip.innerHTML = `
                    <div class="tooltip-content">
                        <div class="tooltip-period">${period}</div>
                        <div class="tooltip-category">${category}</div>
                        <div class="tooltip-hours">${hours}時間</div>
                    </div>
                `;
                tooltip.style.display = 'block';
                
                // 同じカテゴリをハイライト
                segments.forEach(s => {
                    if (s.dataset.category === category) {
                        s.style.opacity = '1';
                        s.style.filter = 'brightness(1.1)';
                    } else {
                        s.style.opacity = '0.3';
                    }
                });
            });
            
            segment.addEventListener('mouseleave', () => {
                tooltip.style.display = 'none';
                segments.forEach(s => {
                    s.style.opacity = '1';
                    s.style.filter = 'none';
                });
            });
            
            segment.addEventListener('mousemove', (e) => {
                tooltip.style.left = (e.pageX + 10) + 'px';
                tooltip.style.top = (e.pageY + 10) + 'px';
            });
        });
    },
    
    /**
     * ツールチップ要素を作成
     * @returns {HTMLElement} ツールチップ要素
     */
    createTooltip() {
        let tooltip = document.getElementById('chart-tooltip');
        if (!tooltip) {
            tooltip = document.createElement('div');
            tooltip.id = 'chart-tooltip';
            tooltip.className = 'chart-tooltip';
            document.body.appendChild(tooltip);
        }
        return tooltip;
    }
};
