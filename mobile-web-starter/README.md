# Mobile Web Starter

PCで作ったファイルを、同じWi-Fi上のスマホでも確認するための最小構成です。

## 使い方

1. `C:\Users\るけす\mobile-web-starter` に移動する
2. PowerShellで `.\serve-mobile.ps1` を実行する
3. 表示された `http://PCのIP:8000` をスマホで開く

## 含めてあるもの

- `index.html`
  - 最初から `<meta name="viewport">` 入り
- `style.css`
  - モバイル優先のレスポンシブCSS
- `serve-mobile.ps1`
  - `0.0.0.0` で配信してスマホからアクセス可能にする

## 今後の作り方

- 新しいページを作るときはこのフォルダを複製して始める
- 画面幅は `320px` でも読める前提で組む
- 固定幅は避けて `width: min(...)`, `clamp(...)`, `grid` を優先する
- ボタンは最低でも高さ `44px` 以上を目安にする

## 注意

- Windows Defender Firewall の許可確認が出たら許可が必要です
- スマホとPCが別ネットワークだと開けません
