# コイン放置防衛（coincollect）

青い棒人間が拠点を守り、押し寄せる赤い棒人間を自動で倒してコインを集める、放置型タワーディフェンス育成ゲーム。React Three Fiber 製の Web 版 MVP。

## 遊び方

- フィールドをタップ/ドラッグで**プレイヤー（シアンの棒人間）**を移動
- **設置スロット（白枠）**に重なってホールド → タレット設置
- **補充ゾーン**に重なる → 弓兵・槍兵・射手長を追加
- プレイヤー自身も射程内の敵を**自動で射撃**
- 全5ウェーブ・ボス撃破でステージクリア。拠点HP0でゲームオーバー
- 累計コインで拠点が段階成長（野営地→木の砦→石の要塞→城→帝国城塞）し、スロット/ゾーンが解放

## 技術構成

| 項目 | 採用 |
|---|---|
| ビルド | Vite + React + TypeScript |
| 3D描画 | React Three Fiber / drei / three |
| 状態管理 | Zustand（UI状態） |
| ゲームロジック | 自前エンジン層（固定タイムステップ・React非依存） |
| 永続化 | localStorage（クリア/ゲームオーバー時にセーブ） |

座標は XZ 平面の 2D で完結させ、敵/弾/コインの毎フレーム座標は Zustand に入れず `engine/world` のオブジェクトを直接更新（再レンダリング最小化）。構造変化時のみ `useSyncExternalStore` でビューへ通知する設計。

## 開発

```bash
npm install
npm run dev      # 開発サーバ（http://localhost:5173）
npm run build    # 型チェック + 本番ビルド
```

## ディレクトリ

```
src/
├── data/      マスターデータ（stage/units/turrets/slots/upgrades JSON）
├── engine/    ゲームロジック（world / simulation / waveManager / interaction / growth ...）
├── scene/     R3Fコンポーネント（描画層）
├── ui/        HUD・パネル・オーバーレイ（DOM）
└── persist/   セーブ/ロード
```

## 今後

- P6: 演出（フロートテキスト・ヒットエフェクト・BGM段階変化）
- P7: React Native + Expo への移植
