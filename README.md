# 香港行山路線建議 · Hong Kong Hiking Route Recommender

**▶ 開啟 App / Open the app: https://dixonary-muse.github.io/hk-hiking/**

一個香港行山路線 app，收錄 253 座山峰／地點同 254 條路線，唔使安裝，手機瀏覽器直接開就用得。

A Hong Kong hiking route app covering 253 peaks/places and 254 routes. No installation needed — just open it in your phone browser.

## 功能 · Features

- 按**行山時間**（最短／最長）、**地區**、**山峰**、**難度**（易行／普通／挑戰）、**來回定單程**同**建議數量**篩選
- 可以「換一批」隨機推介路線
- 每條路線顯示固定起點、途經山頂、落山終點、簡介、行山需時、Google Maps 步行時間同最近公廁
- 每條路線附 **Google Maps 路線連結**，起點同終點可以互換，路線亦會反方向
- 路線可以儲存（呢個公開版嘅儲存清單只喺今次開啟有效，可以複製／下載做文字）
- **中英文介面**切換
- **字體大小**小／中／大切換，選擇會記住

- Filter by **hiking time** (min/max), **region**, **peak**, **difficulty** (easy / moderate / challenging), **round-trip or one-way**, and **number of suggestions**
- "Show another batch" for random route suggestions
- Each route shows a fixed trailhead start, the summit, a finish back down the mountain, a short intro, hiking time, Google Maps walking time, and the nearest public toilet
- **Google Maps route link** on every route; start and finish can be swapped, reversing the route
- Save routes (in this public version the saved list lasts for the session and can be copied/downloaded as text)
- **Chinese / English** interface toggle
- **Font size** small / medium / large toggle, remembered

## 備註 · Notes

- 起點係固定嘅登山起點／巴士站／碼頭，唔會用你目前位置；終點一定落返山，唔會喺山頂完
- 行山需時同 Google Maps 步行時間分開顯示，唔會互相矛盾

- Start points are fixed trailheads / bus stops / piers, never your current location; routes always finish back down the mountain, never at the summit
- Hiking time and Google Maps walking time are shown separately so they never contradict each other

## 技術 · Tech

檔案結構：`index.html` + `assets/style.css` + `assets/app.js` + `assets/images/`，瀏覽器會平行載入，經 GitHub Pages 發布，純瀏覽器運行。

File structure: `index.html` + `assets/style.css` + `assets/app.js` + `assets/images/`, loaded in parallel by the browser. Hosted on GitHub Pages, running entirely in the browser.

> Published `assets/app.js` and `assets/style.css` are minified for faster loading. 發布版 JS/CSS 已 minify，載入更快。
