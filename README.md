# 梱包サイズ計算機

[![CI](https://github.com/akaka63/box-fit-checker/actions/workflows/ci.yml/badge.svg)](https://github.com/akaka63/box-fit-checker/actions/workflows/ci.yml)

**デモ：** https://akaka63.github.io/box-fit-checker/

直方体の荷物1個が、箱に収まるかを確認するためのアプリです。
インストール・ログイン不要で、PC・スマートフォンのブラウザで動きます。

## 主な機能

- 箱の内寸と荷物の外寸の入力
- 6通りの向きごとの収納判定
- 各方向の余り寸法の表示
- 最もゆとりのある向きの提案
- 入力値のチェック

## 技術構成

- **TypeScript**（`strict` モード）／ フレームワークは使わず DOM API を直接操作
- **Vite**：開発サーバーと静的サイトのビルド
- **Vitest**：単体テスト
- **GitHub Actions**：push ごとに型チェック・テスト・ビルドを自動実行

## 構成

```
├── index.html          画面の構造
├── public/             アイコン
└── src/
    ├── main.ts         画面の操作（DOM の読み書き・イベント処理）
    ├── logic.ts        計算・判定（DOM に依存しない純粋な関数）
    ├── logic.test.ts   logic.ts の単体テスト
    ├── dom.ts          DOM の小さな補助関数
    ├── base.css        共通のスタイル（ライト／ダークモード対応）
    └── style.css       このアプリ固有のスタイル
```

計算・判定の部分は `logic.ts` に分け、ブラウザ無しでテストできるようにしています。テストしている主な処理：

- 6通りの向きの列挙（同じ寸法の重複除去）
- 収まる向きと、ゆとりが最大の向きの判定
- 容積との比較による理由の説明

## データの扱い

データベース・LocalStorage・Cookie・外部APIは使用しません。入力内容はページを開いている間のメモリにだけ保持され、再読み込みやタブを閉じると消えます。

## 動かし方

Node.js 20 以上が必要です。

```bash
npm install
npm run dev        # 開発サーバー（http://localhost:5173）
npm test           # 単体テスト
npm run typecheck  # 型チェック
npm run build      # dist/ に静的サイトを出力
```
