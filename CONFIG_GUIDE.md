# 設定ファイルガイド

## 📄 config.json の構造

設定ファイルは技術分野（大分類）とその小分類を定義するJSON形式のファイルです。

## 基本構造

```json
{
  "categories": {
    "技術分野名": {
      "color": "カラーコード",
      "subcategories": [
        "小分類1",
        "小分類2"
      ]
    }
  },
  "settings": {
    "version": "バージョン",
    "lastUpdated": "更新日"
  }
}
```

## プロパティ説明

### categories (必須)
技術分野の定義。オブジェクト形式で複数の技術分野を定義できます。

#### 各技術分野のプロパティ

- **color** (必須): グラフの色（16進数カラーコード）
  - 例: `"#4CAF50"`, `"#2196F3"`, `"#FF9800"`
  - [カラーピッカー](https://htmlcolorcodes.com/) で選択可能

- **subcategories** (必須): 小分類の配列
  - 文字列の配列として定義
  - 1つ以上の小分類を含める必要があります

### settings (オプション)
メタデータ。省略可能ですが、管理のために推奨されます。

- **version**: 設定ファイルのバージョン
- **description**: 設定の説明
- **lastUpdated**: 最終更新日（YYYY-MM-DD形式）

## カラーコード例

よく使われるカラーコード：

```json
{
  "緑系": "#4CAF50",
  "青系": "#2196F3",
  "オレンジ系": "#FF9800",
  "紫系": "#9C27B0",
  "赤系": "#F44336",
  "水色系": "#00BCD4",
  "ピンク系": "#E91E63",
  "黄色系": "#FFEB3B",
  "グレー系": "#607D8B",
  "深緑系": "#4CAF50"
}
```

## 実例

### 例1: ソフトウェア開発

```json
{
  "categories": {
    "フロントエンド": {
      "color": "#4CAF50",
      "subcategories": [
        "HTML/CSS",
        "JavaScript",
        "React",
        "Vue.js"
      ]
    },
    "バックエンド": {
      "color": "#2196F3",
      "subcategories": [
        "Node.js",
        "Python",
        "データベース",
        "API設計"
      ]
    },
    "DevOps": {
      "color": "#FF9800",
      "subcategories": [
        "Docker",
        "CI/CD",
        "AWS"
      ]
    }
  }
}
```

### 例2: 組み込みシステム（デフォルト）

```json
{
  "categories": {
    "Linuxアプリ": {
      "color": "#4CAF50",
      "subcategories": [
        "プロセス間通信",
        "チップ間通信",
        "機器間通信",
        "オーディオ処理"
      ]
    },
    "Linuxカーネル": {
      "color": "#2196F3",
      "subcategories": [
        "デバイス制御",
        "デバイス設定"
      ]
    }
  }
}
```

### 例3: データサイエンス

```json
{
  "categories": {
    "機械学習": {
      "color": "#9C27B0",
      "subcategories": [
        "教師あり学習",
        "教師なし学習",
        "深層学習",
        "モデル評価"
      ]
    },
    "データ分析": {
      "color": "#00BCD4",
      "subcategories": [
        "データクレンジング",
        "可視化",
        "統計分析"
      ]
    },
    "ツール": {
      "color": "#FFEB3B",
      "subcategories": [
        "Pandas",
        "NumPy",
        "Matplotlib",
        "Scikit-learn"
      ]
    }
  }
}
```

## 使い方

### 1. 新規作成

`config.template.json` をコピーして編集：

```bash
copy config.template.json my-config.json
```

### 2. 編集

テキストエディタで `my-config.json` を編集

### 3. 適用

アプリケーションで「⚙️ 設定ファイル読込」ボタンから読み込み

### 4. 確認

データフォルダを選択してグラフが正しく表示されるか確認

## 注意事項

### ✅ 正しい例

```json
{
  "categories": {
    "技術分野A": {
      "color": "#4CAF50",
      "subcategories": ["小分類1"]
    }
  }
}
```

### ❌ 間違った例

```json
{
  // コメントは使えません
  "categories": {
    "技術分野A": {
      color: "#4CAF50",  // クオートなし（エラー）
      "subcategories": []  // 空配列（エラー）
    },
  }  // 末尾のカンマ（エラー）
}
```

### チェックリスト

- [ ] JSON形式が正しいか（[JSONLint](https://jsonlint.com/) で検証）
- [ ] `categories` キーが存在するか
- [ ] 各技術分野に `color` と `subcategories` があるか
- [ ] `subcategories` に少なくとも1つの小分類があるか
- [ ] カラーコードが `#` で始まる6桁の16進数か

## トラブルシューティング

### エラー: "設定ファイルに'categories'が見つかりません"

→ `categories` キーが存在するか確認

### エラー: "Unexpected token"

→ JSON形式が正しくない可能性があります。[JSONLint](https://jsonlint.com/) で検証

### グラフに技術分野が表示されない

→ CSVの技術分野名と設定ファイルの技術分野名が一致しているか確認

## デフォルトに戻す方法

設定ファイル読み込みに失敗した場合、自動的にデフォルト設定が使用されます。

または、`config.json` を削除してページをリロードしてください。

---

**関連ドキュメント**:
- [README.md](./README.md) - 基本的な使い方
- [設計書.md](./設計書.md) - システム設計
