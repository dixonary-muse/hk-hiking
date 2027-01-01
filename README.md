# 香港行山路線建議 · Hong Kong Hiking Route Recommender

**▶ 開啟 App / Open the app: https://dixonary-muse.github.io/hk-hiking/**

一個香港行山路線 app，收錄 253 座山峰／地點同 254 條路線，唔使安裝，手機瀏覽器直接開就用得；亦可以安裝做 PWA，離線都開到路線目錄。

A Hong Kong hiking route app covering 253 peaks/places and 254 routes. No installation needed — just open it in your phone browser; it can also be installed as a PWA with the route catalogue cached for offline use.

## 功能 · Features

- 按**行山時間**（最短／最長）、**地區**、**山峰**、**難度**（易行／普通／挑戰）、**來回定單程**、**廁所**同**建議數量**篩選，可以「換一批」
- **搜尋山峰／路線**（中英文）同**排序**（需時／距離／難度／高度）
- 每條路線顯示固定起點、途經山頂、落山終點、簡介、行山需時、Google Maps 步行時間、最近公廁、**高度剖面同總爬升／下降（估計）**、日出日落同最遲建議出發時間
- 每條路線附 **Google Maps 步行路線**同**公共交通去起點／終點**連結，起點同終點可以互換，路線亦會反方向
- **今日天氣**（香港天文台開放數據，標明更新時間）同**季節推介**（紅葉、春花等）
- 路線可以**儲存、最愛置頂、加備註、匯出／匯入 JSON**；設定同清單記喺呢部裝置瀏覽器
- 最多 **3 條路線並排比較**；每張卡可以**分享／複製中英文摘要**同**下載 GPX**（只含起點／途經／終點，唔係完整軌跡）
- **使用說明**、**中英文介面**切換、**字體大小**小／中／大，語言同字體選擇會記住並同其他 Dixonary GitHub 小工具共用
- **PWA**：可安裝到主畫面，路線目錄離線可用（天氣需要網絡，唔會顯示過期天氣）

- Filter by **hiking time** (min/max), **region**, **peak**, **difficulty** (easy / moderate / hard), **round-trip or one-way**, **toilets** and **number of suggestions**, with shuffle
- **Search peaks/routes** in Chinese or English, and **sort** by time / distance / difficulty / height
- Each route shows a fixed trailhead start, the summit, a finish back down the mountain, a short intro, hiking time, Google Maps walking time, nearest public toilet, an **estimated elevation profile with total ascent/descent**, and sunrise/sunset with a latest sensible start time
- **Google Maps walking route** and **transit-to-start/finish** links on every route; start and finish can be swapped, reversing the route
- **Today's weather** (Hong Kong Observatory open data, update time shown) and **seasonal highlights** (red leaves, spring flowers, …)
- **Save routes with favourites pinned first, notes, and JSON export/import**; settings and the saved list are remembered in this device's browser
- **Compare up to 3 routes** side by side; **share/copy a bilingual summary** and **download a GPX** (start / via / finish points only, not a full track)
- **Help guide**, **Chinese / English** toggle, **font size** small / medium / large; language and font-size choices are remembered and shared with the other Dixonary GitHub mini apps
- **PWA**: installable to the home screen, route catalogue works offline (weather needs a connection and is never shown stale)

## 備註 · Notes

- 起點係固定嘅登山起點／巴士站／碼頭，唔會用你目前位置；終點一定落返山，唔會喺山頂完
- 行山需時同 Google Maps 步行時間分開顯示，唔會互相矛盾
- 高度剖面同爬升／下降係估計示意，唔係實測軌跡

- Start points are fixed trailheads / bus stops / piers, never your current location; routes always finish back down the mountain, never at the summit
- Hiking time and Google Maps walking time are shown separately so they never contradict each other
- Elevation profiles and ascent/descent are estimated schematics, not surveyed tracks

## 技術 · Tech

檔案結構：`index.html` + `assets/style.css` + `assets/app.js` + `assets/images/` + `manifest.webmanifest` + `sw.js`，瀏覽器會平行載入，經 GitHub Pages 發布，純瀏覽器運行。天氣資料來自香港天文台開放數據。

File structure: `index.html` + `assets/style.css` + `assets/app.js` + `assets/images/` + `manifest.webmanifest` + `sw.js`, loaded in parallel by the browser. Hosted on GitHub Pages, running entirely in the browser. Weather data from Hong Kong Observatory open data.

> Published `assets/app.js` and `assets/style.css` are minified for faster loading. 發布版 JS/CSS 已 minify，載入更快。
