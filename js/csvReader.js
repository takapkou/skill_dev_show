// CSV読み込みモジュール
const CSVReader = {
    /**
     * 複数のCSVファイルを読み込み、統合されたデータを返す
     * @param {File[]} files - CSVファイルの配列
     * @returns {Promise<Array>} - パースされたCSVデータの配列
     */
    async readFiles(files) {
        const allData = [];
        
        for (const file of files) {
            try {
                const data = await this.readFile(file);
                const parsed = this.parseCSV(data, file.name);
                allData.push(...parsed);
            } catch (error) {
                console.error(`Error reading file ${file.name}:`, error);
                throw new Error(`ファイル ${file.name} の読み込みに失敗しました`);
            }
        }
        
        return allData;
    },
    
    /**
     * 単一のCSVファイルを読み込む
     * @param {File} file - CSVファイル
     * @returns {Promise<string>} - ファイルの内容
     */
    readFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                resolve(e.target.result);
            };
            
            reader.onerror = (e) => {
                reject(new Error('ファイルの読み込みに失敗しました'));
            };
            
            reader.readAsText(file, 'UTF-8');
        });
    },
    
    /**
     * CSV文字列をパースしてオブジェクト配列に変換
     * @param {string} csvText - CSV文字列
     * @param {string} fileName - ファイル名（週の識別用）
     * @returns {Array} - パースされたデータの配列
     */
    parseCSV(csvText, fileName) {
        const lines = csvText.split(/\r?\n/).filter(line => line.trim());
        
        if (lines.length < 2) {
            throw new Error('CSVファイルが空か、ヘッダーのみです');
        }
        
        // 1行目が日付（YYYY-MM-DD形式）かチェック
        let startLine = 0;
        let weekDate = null;
        const firstLine = lines[0].trim();
        
        // 日付形式（YYYY-MM-DD）かチェック
        if (/^\d{4}-\d{2}-\d{2}$/.test(firstLine)) {
            weekDate = firstLine;
            startLine = 1;
        }
        
        // ファイル名からも日付を抽出（YYYY-MM-DD_で始まる場合）
        if (!weekDate) {
            const dateMatch = fileName.match(/^(\d{4}-\d{2}-\d{2})/);
            if (dateMatch) {
                weekDate = dateMatch[1];
            }
        }
        
        // ヘッダー行を取得
        const headers = this.parseCSVLine(lines[startLine]);
        
        // データ行をパース
        const data = [];
        for (let i = startLine + 1; i < lines.length; i++) {
            const values = this.parseCSVLine(lines[i]);
            
            if (values.length === headers.length) {
                const row = {};
                headers.forEach((header, index) => {
                    row[header.trim()] = values[index].trim();
                });
                
                // 週の日付情報を追加
                if (weekDate) {
                    row.weekDate = weekDate;
                }
                
                data.push(row);
            }
        }
        
        return data;
    },
    
    /**
     * CSV行をパースして配列に変換（カンマ区切り、引用符対応）
     * @param {string} line - CSV行
     * @returns {Array} - パースされた値の配列
     */
    parseCSVLine(line) {
        const result = [];
        let current = '';
        let inQuotes = false;
        
        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            const nextChar = line[i + 1];
            
            if (char === '"') {
                if (inQuotes && nextChar === '"') {
                    // エスケープされた引用符
                    current += '"';
                    i++;
                } else {
                    // 引用符の開始/終了
                    inQuotes = !inQuotes;
                }
            } else if (char === ',' && !inQuotes) {
                // カンマで区切り
                result.push(current);
                current = '';
            } else {
                current += char;
            }
        }
        
        // 最後の値を追加
        result.push(current);
        
        return result;
    },
    
    /**
     * データのバリデーション
     * @param {Array} data - CSVデータ
     * @returns {Object} - バリデーション結果
     */
    validate(data) {
        const errors = [];
        const requiredFields = ['技術分野', '小分類', '作業時間(h)'];
        
        data.forEach((row, index) => {
            // 必須フィールドのチェック
            requiredFields.forEach(field => {
                if (!row[field]) {
                    errors.push(`行 ${index + 2}: ${field} が空です`);
                }
            });
            
            // 作業時間が数値かチェック
            if (row['作業時間(h)']) {
                const hours = parseFloat(row['作業時間(h)']);
                if (isNaN(hours) || hours < 0) {
                    errors.push(`行 ${index + 2}: 作業時間が不正です (${row['作業時間(h)']})`);
                }
            }
        });
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
};
