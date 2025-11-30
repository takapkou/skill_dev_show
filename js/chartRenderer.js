// グラフ描画・UI制御モジュール
const ChartRenderer = {
    /**
     * グラフを描画
     * @param {Object} data - 集計されたデータ
     */
    render(data) {
        const chartContainer = document.getElementById('chartContainer');
        const detailsContainer = document.getElementById('detailsContainer');
        
        // コンテナをクリア
        chartContainer.innerHTML = '';
        detailsContainer.innerHTML = '';
        
        // データがない場合
        if (!data.categories || data.categories.length === 0) {
            chartContainer.innerHTML = '<p class="placeholder">データがありません</p>';
            return;
        }
        
        // 大分類のグラフを描画
        data.categories.forEach((category, index) => {
            const chartItem = this.createCategoryChart(category, data, index);
            chartContainer.appendChild(chartItem);
        });
        
        // 統計情報を表示
        this.renderStats(data, detailsContainer);
    },
    
    /**
     * 大分類のグラフ要素を作成
     * @param {Object} category - カテゴリーデータ
     * @param {Object} data - 全データ
     * @param {number} index - インデックス
     * @returns {HTMLElement} - グラフ要素
     */
    createCategoryChart(category, data, index) {
        const chartItem = document.createElement('div');
        chartItem.className = 'chart-item';
        chartItem.style.animationDelay = `${index * 0.1}s`;
        
        // ヘッダー（クリックで展開/折りたたみ）
        const header = document.createElement('div');
        header.className = 'chart-header';
        header.onclick = () => this.toggleSubcategories(chartItem);
        
        const label = document.createElement('div');
        label.className = 'chart-label';
        label.innerHTML = `
            <span class="expand-icon">▼</span>
            ${category.name}
        `;
        
        const value = document.createElement('div');
        value.className = 'chart-value';
        value.textContent = `${category.total.toFixed(1)}h`;
        
        header.appendChild(label);
        header.appendChild(value);
        
        // 横棒グラフ
        const barWrapper = document.createElement('div');
        barWrapper.className = 'chart-bar-wrapper';
        
        const bar = document.createElement('div');
        bar.className = 'chart-bar';
        bar.style.backgroundColor = category.color;
        
        // 幅を計算（最大値に対する割合）
        const percentage = data.maxHours > 0 ? (category.total / data.maxHours * 100) : 0;
        bar.style.width = `${Math.max(percentage, 5)}%`; // 最小5%
        
        barWrapper.appendChild(bar);
        
        // 小分類セクション
        const subcategoriesDiv = this.createSubcategoriesSection(category.name, data);
        
        // 要素を組み立て
        chartItem.appendChild(header);
        chartItem.appendChild(barWrapper);
        chartItem.appendChild(subcategoriesDiv);
        
        return chartItem;
    },
    
    /**
     * 小分類セクションを作成
     * @param {string} categoryName - カテゴリー名
     * @param {Object} data - 全データ
     * @returns {HTMLElement} - 小分類セクション
     */
    createSubcategoriesSection(categoryName, data) {
        const subcategoriesDiv = document.createElement('div');
        subcategoriesDiv.className = 'subcategories';
        
        const subcats = data.subcategories[categoryName];
        if (!subcats) return subcategoriesDiv;
        
        // 各小分類の合計を取得
        const categoryTotal = Object.values(subcats).reduce((sum, sub) => sum + sub.total, 0);
        
        Object.entries(subcats).forEach(([subName, subData]) => {
            if (subData.total > 0) {
                const subItem = this.createSubcategoryItem(subName, subData, categoryTotal);
                subcategoriesDiv.appendChild(subItem);
            }
        });
        
        return subcategoriesDiv;
    },
    
    /**
     * 小分類アイテムを作成
     * @param {string} name - 小分類名
     * @param {Object} data - 小分類データ
     * @param {number} categoryTotal - カテゴリーの合計時間
     * @returns {HTMLElement} - 小分類アイテム
     */
    createSubcategoryItem(name, data, categoryTotal) {
        const subItem = document.createElement('div');
        subItem.className = 'subcategory-item';
        
        // ヘッダー
        const subHeader = document.createElement('div');
        subHeader.className = 'subcategory-header';
        subHeader.onclick = () => this.toggleMemos(subItem);
        
        const subName = document.createElement('div');
        subName.className = 'subcategory-name';
        subName.innerHTML = `<span class="expand-icon">▸</span> ${name}`;
        
        const subHours = document.createElement('div');
        subHours.className = 'subcategory-hours';
        subHours.textContent = `${data.total.toFixed(1)}h`;
        
        subHeader.appendChild(subName);
        subHeader.appendChild(subHours);
        
        // 横棒グラフ
        const subBarWrapper = document.createElement('div');
        subBarWrapper.className = 'subcategory-bar-wrapper';
        
        const subBar = document.createElement('div');
        subBar.className = 'subcategory-bar';
        
        // 幅を計算（カテゴリー内での割合）
        const percentage = categoryTotal > 0 ? (data.total / categoryTotal * 100) : 0;
        subBar.style.width = `${Math.max(percentage, 5)}%`;
        
        subBarWrapper.appendChild(subBar);
        
        // メモセクション
        const memosDiv = this.createMemosSection(data.memos);
        
        // 要素を組み立て
        subItem.appendChild(subHeader);
        subItem.appendChild(subBarWrapper);
        subItem.appendChild(memosDiv);
        
        return subItem;
    },
    
    /**
     * メモセクションを作成
     * @param {Array} memos - メモの配列
     * @returns {HTMLElement} - メモセクション
     */
    createMemosSection(memos) {
        const memosDiv = document.createElement('div');
        memosDiv.className = 'memos';
        
        if (!memos || memos.length === 0) {
            memosDiv.innerHTML = '<p style="color: #999; font-size: 0.9rem;">メモなし</p>';
            return memosDiv;
        }
        
        // メモを週の日付順にソート
        const sortedMemos = [...memos].sort((a, b) => {
            if (!a.weekDate || !b.weekDate) return 0;
            return a.weekDate.localeCompare(b.weekDate);
        });
        
        // メモを表示
        sortedMemos.forEach(memo => {
            const memoItem = document.createElement('div');
            memoItem.className = 'memo-item';
            
            const weekDateDisplay = memo.weekDate ? `<span class="memo-week">${memo.weekDate}:</span> ` : '';
            
            memoItem.innerHTML = `
                ${weekDateDisplay}
                <span class="memo-text">${memo.memo}</span>
                <span class="memo-hours">(${memo.hours}h)</span>
            `;
            memosDiv.appendChild(memoItem);
        });
        
        return memosDiv;
    },
    
    /**
     * 小分類の展開/折りたたみ
     * @param {HTMLElement} chartItem - グラフアイテム
     */
    toggleSubcategories(chartItem) {
        const subcategories = chartItem.querySelector('.subcategories');
        const icon = chartItem.querySelector('.chart-label .expand-icon');
        
        if (subcategories.classList.contains('show')) {
            subcategories.classList.remove('show');
            icon.textContent = '▼';
            icon.classList.remove('expanded');
        } else {
            subcategories.classList.add('show');
            icon.textContent = '▲';
            icon.classList.add('expanded');
        }
    },
    
    /**
     * メモの展開/折りたたみ
     * @param {HTMLElement} subItem - 小分類アイテム
     */
    toggleMemos(subItem) {
        const memos = subItem.querySelector('.memos');
        const icon = subItem.querySelector('.subcategory-name .expand-icon');
        
        if (memos.classList.contains('show')) {
            memos.classList.remove('show');
            icon.textContent = '▸';
        } else {
            memos.classList.add('show');
            icon.textContent = '▾';
        }
    },
    
    /**
     * 統計情報を表示
     * @param {Object} data - 集計データ
     * @param {HTMLElement} container - コンテナ要素
     */
    renderStats(data, container) {
        const stats = DataProcessor.calculateStats(data);
        
        const statsDiv = document.createElement('div');
        statsDiv.className = 'stats-section';
        statsDiv.innerHTML = `
            <h3>📈 統計情報</h3>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-top: 15px;">
                <div style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <div style="color: #999; font-size: 0.9rem;">総作業時間</div>
                    <div style="font-size: 1.8rem; font-weight: 600; color: #667eea;">${stats.totalHours}h</div>
                </div>
                <div style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <div style="color: #999; font-size: 0.9rem;">技術分野数</div>
                    <div style="font-size: 1.8rem; font-weight: 600; color: #4CAF50;">${stats.categoryCount}</div>
                </div>
                <div style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <div style="color: #999; font-size: 0.9rem;">平均時間/分野</div>
                    <div style="font-size: 1.8rem; font-weight: 600; color: #FF9800;">${stats.avgHours}h</div>
                </div>
            </div>
        `;
        
        container.appendChild(statsDiv);
    }
};
