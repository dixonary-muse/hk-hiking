"use strict";
/*DATA-START*/
// Hong Kong peak directory: names, heights, country parks and districts
// from the Chinese Wikipedia "香港山峰" list (252 peaks, retrieved
// 2026-12-18), English names from Wikidata / the English Wikipedia list
// where available. Peaks already covered by a curated route in routes.ts
// are omitted here, as are eight tiny urban hills whose location could
// not be verified （松嶺、上角山、大排瀝、馬頭山、元嶺仔、林屋山、
// 官涌山、田寮山） — every peak below has a verified summit coordinate
// (OpenStreetMap peak nodes matched by name and elevation, Wikidata
// P625 otherwise; checked 2026-12-18) so its Google Maps walking route
// resolves to a real point. Tuple: [nameZh, nameEn, heightM, region,
// parkZh, parkEn, districtZh, districtEn, mountainKey, sourceUrl,
// lat, lon, nearestToiletNameZh, nearestToiletNameEn,
// nearestToiletDistM, startNameZh, startNameEn, startLat, startLon] —
// toilet is the nearest known public toilet to the summit (FEHD
// facility locations + OpenStreetMap amenity=toilets, straight-line
// distance; name empty when the source gives no name). The start point
// is a fixed trailhead for the peak, derived 2026-12-18 from the
// OpenStreetMap Hong Kong extract (Geofabrik): following the mapped
// path/footway network down from the summit, the nearest place where
// the trail meets a named road, bus stop, station or pier — never the
// user's own location. The last two fields are the round-trip routed
// distance in km (trailhead → summit → trailhead, OpenStreetMap foot
// routing via routing.openstreetmap.de, 2026-12-18; floored at 1.05×
// the straight-line round trip where routing snapped implausibly
// short, e.g. 吊鐘大山） and the trailhead elevation in metres
// (OpenTopoData SRTM90m), used to estimate hiking time from distance
// plus ascent. Routes finish back at the trailhead, not the summit.



const PEAKS = [
  ["鳳凰山（凰峰）", "鳳凰山（凰峰）", 918, "lantau", "南大嶼", "Lantau South", "離島區", "Islands District", "鳳凰山（凰峰）", "https://zh.wikipedia.org/wiki/%E9%B3%B3%E5%87%B0%E5%B1%B1_(%E9%A6%99%E6%B8%AF)", 22.250303, 113.919236, "昂平營地公廁", "Ngong Ping Camp Site Public Toilet", 951, "昂平路登山口", "Trailhead at Ngong Ping Road", 22.25503, 113.906067, 3.56, 439],
  ["四方山", "Sze Fong Shan", 785, "nt-north", "大帽山", "Tai Mo Shan", "大埔區", "Tai Po District", "四方山", "https://zh.wikipedia.org/wiki/%E5%9B%9B%E6%96%B9%E5%B1%B1", 22.417495, 114.136755, "", "", 1798, "大帽山林道登山口", "Trailhead at Tai Mo Shan Forest Track", 22.416686, 114.129465, 1.58, 730],
  ["禾秧山", "Wo Yang Shan", 771, "nt-west", "大帽山", "Tai Mo Shan", "荃灣區", "Tsuen Wan District", "禾秧山", "https://zh.wikipedia.org/wiki/%E7%A6%BE%E7%A7%A7%E5%B1%B1", 22.402508, 114.130031, "", "", 2072, "大帽山道登山口", "Trailhead at Tai Mo Shan Road", 22.406858, 114.123682, 2.11, 827],
  ["蓮花山（大東山脈）", "蓮花山（大東山脈）", 766, "lantau", "北大嶼", "Lantau North", "離島區", "Islands District", "蓮花山（大東山脈）", "https://zh.wikipedia.org/wiki/%E8%93%AE%E8%8A%B1%E5%B1%B1_(%E5%A4%A7%E5%B6%BC%E5%B1%B1)", 22.266035, 113.970649, "菜園村公廁", "Choi Yuen Tsuen Public Toilet", 1837, "大嶼山林道 - 南山段登山口", "Trailhead at Lantau Forest Track – Nam Shan Section", 22.256868, 113.984994, 4.62, 143],
  ["妙高台", "Miu Ko Toi", 765, "nt-west", "大帽山", "Tai Mo Shan", "荃灣區", "Tsuen Wan District", "妙高台", "https://zh.wikipedia.org/wiki/%E5%A6%99%E9%AB%98%E5%8F%B0", 22.403924, 114.120902, "", "", 1498, "大帽山道登山口", "Trailhead at Tai Mo Shan Road", 22.408678, 114.121385, 1.2, 768],
  ["彌勒山", "Nei Lak Shan", 751, "lantau", "北大嶼", "Lantau North", "離島區", "Islands District", "彌勒山", "https://zh.wikipedia.org/wiki/%E5%BD%8C%E5%8B%92%E5%B1%B1", 22.263257, 113.911129, "", "", 850, "蓮坪路登山口", "Trailhead at Lin Ping Road", 22.256199, 113.904732, 4.59, 435],
  ["二東山", "Yi Tung Shan", 747, "lantau", "北大嶼", "Lantau North", "離島區", "Islands District", "二東山", "https://zh.wikipedia.org/wiki/%E4%BA%8C%E6%9D%B1%E5%B1%B1", 22.258699, 113.963965, "", "", 1999, "鳳凰徑第11段登山口", "Trailhead at Lantau Trail Section 11", 22.243827, 113.973513, 4.98, 39],
  ["三山台", "Sam Shan Toi", 721, "lantau", "北大嶼", "Lantau North", "離島區", "Islands District", "三山台", "https://zh.wikipedia.org/wiki/%E4%B8%89%E5%B1%B1%E5%8F%B0", 22.270643, 113.970047, "菜園村公廁", "Choi Yuen Tsuen Public Toilet", 1880, "大嶼山林道 - 南山段登山口", "Trailhead at Lantau Forest Track – Nam Shan Section", 22.256868, 113.984994, 5.81, 143],
  ["鴨腳瀝", "鴨腳瀝", 721, "lantau", "北大嶼", "Lantau North", "離島區", "Islands District", "鴨腳瀝", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.274305, 113.969077, "", "", 1857, "香港奧運徑登山口", "Trailhead at Hong Kong Olympic Trail", 22.291711, 113.97774, 5.17, 12],
  ["禾塘崗", "Wo Tong Kong", 702, "nt-west", "大帽山", "Tai Mo Shan", "元朗區", "Yuen Long District", "禾塘崗", "https://zh.wikipedia.org/wiki/%E7%A6%BE%E5%A1%98%E5%B4%97", 22.41182, 114.11701, "", "", 1260, "大帽山道登山口", "Trailhead at Tai Mo Shan Road", 22.408211, 114.112997, 1.53, 612],
  ["燕岩頂", "燕岩頂", 679, "nt-central", "大帽山", "Tai Mo Shan", "沙田區", "Sha Tin District", "燕岩頂", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.417439, 114.147154, "", "", 1281, "大帽山林道登山口", "Trailhead at Tai Mo Shan Forest Track", 22.416778, 114.132395, 3.47, 713],
  ["牛押山", "The Hunch Backs", 677, "nt-central", "馬鞍山", "Ma On Shan", "沙田區", "Sha Tin District", "牛押山", "https://zh.wikipedia.org/wiki/%E7%89%9B%E6%8A%BC%E5%B1%B1", 22.414546, 114.248527, "", "", 1323, "馬鞍山村路登山口", "Trailhead at Ma On Shan Tsuen Road", 22.405107, 114.239381, 8.63, 213],
  ["草山", "草山", 647, "nt-central", "大帽山", "Tai Mo Shan", "沙田區", "Sha Tin District", "草山", "https://zh.wikipedia.org/wiki/%E8%8D%89%E5%B1%B1_(%E9%A6%99%E6%B8%AF)", 22.411696, 114.165895, "", "", 791, "碗窰路登山口", "Trailhead at Wun Yiu Road", 22.424142, 114.162198, 3.81, 155],
  ["黃嶺", "Wong Leng", 639, "nt-north", "八仙嶺", "Pat Sin Leng", "大埔區", "Tai Po District", "黃嶺", "https://zh.wikipedia.org/wiki/%E9%BB%83%E5%B6%BA", 22.489236, 114.207749, "", "", 1702, "汀角路登山口", "Trailhead at Ting Kok Road", 22.470847, 114.211147, 5.86, 6],
  ["水牛山", "水牛山", 606, "nt-central", "馬鞍山", "Ma On Shan", "沙田區", "Sha Tin District", "水牛山", "https://zh.wikipedia.org/wiki/%E6%B0%B4%E7%89%9B%E5%B1%B1", 22.374588, 114.234363, "花心坑公廁", "Fa Sam Hang Public Toilet", 1557, "界咸路登山口", "Trailhead at Ka Ham Road", 22.359224, 114.235732, 8.75, 107],
  ["黃牛山", "West Buffalo Hill", 604, "nt-central", "馬鞍山", "Ma On Shan", "沙田區", "Sha Tin District", "黃牛山", "https://zh.wikipedia.org/wiki/%E9%BB%83%E7%89%9B%E5%B1%B1", 22.372952, 114.232075, "花心坑公廁", "Fa Sam Hang Public Toilet", 1474, "小瀝源路登山口", "Trailhead at Siu Lek Yuen Road", 22.379929, 114.217348, 7.21, 85],
  ["飛鵝山", "Kowloon Peak", 602, "kowloon", "馬鞍山", "Ma On Shan", "黃大仙區", "Wong Tai Sin District", "飛鵝山", "https://zh.wikipedia.org/wiki/%E9%A3%9B%E9%B5%9D%E5%B1%B1", 22.34064, 114.223335, "", "", 731, "飛鵝山道登山口", "Trailhead at Fei Ngo Shan Road", 22.33477, 114.226217, 4.37, 191],
  ["彎曲山", "彎曲山", 592, "nt-central", "馬鞍山", "Ma On Shan", "沙田區", "Sha Tin District", "彎曲山", "https://zh.wikipedia.org/wiki/%E5%BD%8E%E6%9B%B2%E5%B1%B1", 22.402804, 114.254354, "馬鞍山村山頂公廁", "Ma On Shan Village Hilltop Public Toilet", 1080, "馬鞍山郊遊徑登山口", "Trailhead at Ma On Shan Country Trail", 22.400768, 114.246274, 2.52, 310],
  ["純陽峰", "Shun Yeung Fung", 590, "nt-north", "八仙嶺", "Pat Sin Leng", "大埔區", "Tai Po District", "純陽峰", "https://zh.wikipedia.org/wiki/%E7%B4%94%E9%99%BD%E5%B3%B0", 22.486619, 114.223782, "汀角路 (近汀角村兒童遊樂場)公廁", "Ting Kok Road (near Ting Kok Village Children's Playground) Public Toilet", 1599, "山寮路登山口", "Trailhead at Shan Liu Road", 22.477096, 114.219534, 2.41, 44],
  ["吊手岩", "Tiu Shau Ngam", 588, "nt-central", "馬鞍山", "Ma On Shan", "沙田區", "Sha Tin District", "吊手岩", "https://zh.wikipedia.org/wiki/%E5%90%8A%E6%89%8B%E5%B2%A9", 22.413829, 114.244656, "", "", 952, "馬鞍山村路登山口", "Trailhead at Ma On Shan Tsuen Road", 22.408581, 114.236362, 5.79, 228],
  ["走馬崗", "走馬崗", 588, "nt-north", "大帽山", "Tai Mo Shan", "大埔區", "Tai Po District", "走馬崗", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.426932, 114.141699, "梧桐寨公廁", "Ng Tung Chai Public Toilet", 1831, "大帽山林道登山口", "Trailhead at Tai Mo Shan Forest Track", 22.416778, 114.132395, 3.85, 713],
  ["象山", "象山", 585, "nt-central", "馬鞍山", "Ma On Shan", "沙田區", "Sha Tin District", "象山#585", "https://zh.wikipedia.org/wiki/%E8%B1%A1%E5%B1%B1_(%E4%B9%9D%E9%BE%8D)", 22.346808, 114.222164, "", "", 697, "扎山道登山口", "Trailhead at Jat's Incline", 22.347957, 114.21709, 1.2, 297],
  ["羅天頂（雞公嶺）", "Kai Kung Leng", 585, "nt-west", "林村", "Lam Tsuen", "元朗區", "Yuen Long District", "羅天頂（雞公嶺）", "https://zh.wikipedia.org/wiki/%E9%9B%9E%E5%85%AC%E5%B6%BA", 22.464898, 114.085568, "", "", 1691, "打石湖石塘巴士站", "Ta Shek Wu (Shek Tong) Bus Stop", 22.461041, 114.103257, 4.82, 65],
  ["蓮花山（彌勒山脈）", "蓮花山（彌勒山脈）", 585, "lantau", "北大嶼", "Lantau North", "離島區", "Islands District", "蓮花山（彌勒山脈）", "https://zh.wikipedia.org/wiki/%E8%93%AE%E8%8A%B1%E5%B1%B1_(%E5%A4%A7%E5%B6%BC%E5%B1%B1)", 22.271529, 113.906844, "沙螺灣村公廁", "Sha Lo Wan Village Public Toilet", 1625, "蓮坪路登山口", "Trailhead at Lin Ping Road", 22.256199, 113.904732, 4.12, 435],
  ["青山", "青山", 583, "nt-west", "", "", "屯門區", "Tuen Mun District", "青山", "https://zh.wikipedia.org/wiki/%E9%9D%92%E5%B1%B1_(%E9%A6%99%E6%B8%AF)", 22.388282, 113.953311, "", "", 759, "青山寺徑登山口", "Trailhead at Tsing Shan Monastery Path", 22.391201, 113.959863, 2.23, 151],
  ["蓮心頂（蓮花山）", "蓮心頂（蓮花山）", 579, "nt-west", "大欖", "Tai Lam", "荃灣區", "Tsuen Wan District", "蓮心頂（蓮花山）", "https://zh.wikipedia.org/wiki/%E8%93%AE%E8%8A%B1%E5%B1%B1_(%E8%8D%83%E7%81%A3)", 22.398086, 114.089372, "", "", 259, "荃錦公路登山口", "Trailhead at Route Twisk", 22.40657, 114.10534, 4.52, 474],
  ["大老山", "Tate's Cairn", 577, "kowloon", "馬鞍山", "Ma On Shan", "黃大仙區", "Wong Tai Sin District", "大老山", "https://zh.wikipedia.org/wiki/%E5%A4%A7%E8%80%81%E5%B1%B1", 22.357722, 114.217859, "", "", 426, "飛鵝山道登山口", "Trailhead at Fei Ngo Shan Road", 22.356353, 114.221671, 1.04, 492],
  ["大羅天（雞公嶺）", "Kai Kung Leng", 572, "nt-west", "林村", "Lam Tsuen", "元朗區", "Yuen Long District", "大羅天（雞公嶺）", "https://zh.wikipedia.org/wiki/%E9%9B%9E%E5%85%AC%E5%B6%BA", 22.463841, 114.084029, "牛潭尾東公廁", "Ngau Tam Mei East Public Toilet", 1864, "清攸路登山口", "Trailhead at Ching Yau Road", 22.469498, 114.068832, 3.9, 70],
  ["大刀屻", "Tai To Yan", 566, "nt-north", "林村", "Lam Tsuen", "大埔區", "Tai Po District", "大刀屻", "https://zh.wikipedia.org/wiki/%E5%A4%A7%E5%88%80%E5%B1%BB", 22.451096, 114.118218, "上白牛石村公廁", "Sheung Pak Ngau Shek Tsuen Public Toilet", 1099, "大陽輋路登山口", "Trailhead at Tai Yeung Che Road", 22.446002, 114.128116, 3.41, 61],
  ["鱷魚朝天", "鱷魚朝天", 559, "nt-west", "大欖", "Tai Lam", "荃灣區", "Tsuen Wan District", "鱷魚朝天", "https://zh.wikipedia.org/wiki/%E9%B1%B7%E9%AD%9A%E6%9C%9D%E5%A4%A9", 22.40238, 114.089058, "", "", 414, "荃錦公路登山口", "Trailhead at Route Twisk", 22.40657, 114.10534, 5.01, 474],
  ["犁壁山", "犁壁山", 550, "nt-north", "八仙嶺", "Pat Sin Leng", "大埔區", "Tai Po District", "犁壁山", "https://zh.wikipedia.org/wiki/%E7%8A%81%E5%A3%81%E5%B1%B1_(%E5%A4%A7%E5%9F%94)", 22.489913, 114.215177, "汀角路 (近汀角村兒童遊樂場)公廁", "Ting Kok Road (near Ting Kok Village Children's Playground) Public Toilet", 1955, "山寮路登山口", "Trailhead at Shan Liu Road", 22.477096, 114.219534, 4.65, 44],
  ["龍潭山", "龍潭山", 550, "nt-west", "林村", "Lam Tsuen", "元朗區", "Yuen Long District", "龍潭山", "https://zh.wikipedia.org/wiki/%E9%BE%8D%E6%BD%AD%E5%B1%B1", 22.465977, 114.089236, "", "", 1398, "打石湖石塘巴士站", "Ta Shek Wu (Shek Tong) Bus Stop", 22.461041, 114.103257, 3.78, 65],
  ["狗牙嶺", "Kau Nga Ling", 548, "lantau", "大嶼山", "Lantau", "離島區", "Islands District", "狗牙嶺#548", "https://zh.wikipedia.org/wiki/%E7%8B%97%E7%89%99%E5%B6%BA", 22.237901, 113.91815, "水口公廁", "Shui Hau Public Toilet", 1793, "塘福引水道登山口", "Trailhead at Tong Fuk Catchwater", 22.229422, 113.92574, 2.71, 94],
  ["觀音山（大帽山脈）", "觀音山（大帽山脈）", 546, "nt-west", "大帽山", "Tai Mo Shan", "元朗區", "Yuen Long District", "觀音山（大帽山脈）", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.426434, 114.11912, "", "", 226, "荃錦公路登山口", "Trailhead at Route Twisk", 22.425013, 114.11025, 3.85, 136],
  ["東山", "東山", 544, "sai-kung", "馬鞍山", "Ma On Shan", "西貢區", "Sai Kung District", "東山", "https://zh.wikipedia.org/wiki/%E6%9D%B1%E5%B1%B1_(%E9%A6%99%E6%B8%AF)", 22.352611, 114.221717, "", "", 70, "飛鵝山道登山口", "Trailhead at Fei Ngo Shan Road", 22.355357, 114.219621, 0.88, 544],
  ["果老峰", "Kao Lao Fung", 543, "nt-north", "八仙嶺", "Pat Sin Leng", "大埔區", "Tai Po District", "果老峰", "https://zh.wikipedia.org/wiki/%E6%9E%9C%E8%80%81%E5%B3%B0", 22.48614, 114.226954, "", "", 1438, "山寮路登山口", "Trailhead at Shan Liu Road", 22.477096, 114.219534, 3.11, 44],
  ["石芽山", "Shek Nga Shan", 540, "nt-central", "馬鞍山", "Ma On Shan", "沙田區", "Sha Tin District", "石芽山", "https://zh.wikipedia.org/wiki/%E7%9F%B3%E8%8A%BD%E5%B1%B1", 22.381694, 114.235484, "花心坑公廁", "Fa Sam Hang Public Toilet", 1454, "梅子林路登山口", "Trailhead at Mui Tsz Lam Road", 22.393059, 114.233194, 4.38, 104],
  ["狗牙嶺", "Kau Nga Ling", 539, "lantau", "南大嶼", "Lantau South", "離島區", "Islands District", "狗牙嶺#539", "https://zh.wikipedia.org/wiki/%E7%8B%97%E7%89%99%E5%B6%BA", 22.237901, 113.91815, "水口公廁", "Shui Hau Public Toilet", 1793, "塘福引水道登山口", "Trailhead at Tong Fuk Catchwater", 22.229422, 113.92574, 2.71, 94],
  ["大金鐘", "Pyramid Hill", 536, "nt-central", "馬鞍山", "Ma On Shan", "沙田區", "Sha Tin District", "大金鐘", "https://zh.wikipedia.org/wiki/%E5%A4%A7%E9%87%91%E9%90%98", 22.396764, 114.252831, "", "", 513, "馬鞍山郊遊徑登山口", "Trailhead at Ma On Shan Country Trail", 22.400768, 114.246274, 2.21, 310],
  ["東洋山", "Tung Yeung Shan", 533, "nt-central", "", "", "沙田區", "Sha Tin District", "東洋山", "https://zh.wikipedia.org/wiki/%E6%9D%B1%E6%B4%8B%E5%B1%B1", 22.358621, 114.224293, "", "", 330, "飛鵝山道登山口", "Trailhead at Fei Ngo Shan Road", 22.356353, 114.221671, 0.9, 492],
  ["針山", "Needle Hill", 532, "nt-central", "城門", "Shing Mun", "沙田區", "Sha Tin District", "針山", "https://zh.wikipedia.org/wiki/%E9%87%9D%E5%B1%B1", 22.386895, 114.160628, "", "", 1485, "美田路登山口", "Trailhead at Mei Tin Road", 22.380568, 114.17461, 4.0, 20],
  ["柏架山", "Mount Parker", 532, "hk-island", "大潭和大潭（鰂魚涌擴建部份）", "Tai Tam", "東區", "Eastern District", "柏架山", "https://zh.wikipedia.org/wiki/%E6%9F%8F%E6%9E%B6%E5%B1%B1", 22.265973, 114.219879, "", "", 657, "大潭道登山口", "Trailhead at Tai Tam Road", 22.258094, 114.225609, 2.94, 192],
  ["薄刀屻", "Pok To Yan", 529, "lantau", "南大嶼", "Lantau South", "離島區", "Islands District", "薄刀屻", "https://zh.wikipedia.org/wiki/%E8%96%84%E5%88%80%E5%B1%BB", 22.2813, 113.9557, "", "", 1111, "裕東路登山口", "Trailhead at Yu Tung Road", 22.284364, 113.94289, 3.48, 24],
  ["鍾離峰", "Chung Li Fung", 529, "nt-north", "八仙嶺", "Pat Sin Leng", "大埔區", "Tai Po District", "鍾離峰", "https://zh.wikipedia.org/wiki/%E9%8D%BE%E9%9B%A2%E5%B3%B0", 22.486629, 114.225307, "", "", 1592, "山寮路登山口", "Trailhead at Shan Liu Road", 22.477096, 114.219534, 2.76, 44],
  ["拐李峰", "Kuai Li Fung", 522, "nt-north", "八仙嶺", "Pat Sin Leng", "大埔區", "Tai Po District", "拐李峰", "https://zh.wikipedia.org/wiki/%E6%8B%90%E6%9D%8E%E5%B3%B0", 22.486105, 114.228614, "", "", 1330, "大埔龍尾路登山口", "Trailhead at Tai Po Lung Mei Road", 22.472438, 114.230473, 3.95, 6],
  ["芙蓉別", "芙蓉別", 514, "sai-kung", "馬鞍山", "Ma On Shan", "西貢區", "Sai Kung District", "芙蓉別", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.373333, 114.239296, "鹿尾村公廁", "Luk Mei Tsuen Public Toilet", 2046, "孟公窩路登山口", "Trailhead at Mang Kung Wo Road", 22.370384, 114.247898, 2.39, 177],
  ["湘子峰", "Sheung Tsz Fung", 513, "nt-north", "八仙嶺", "Pat Sin Leng", "大埔區", "Tai Po District", "湘子峰", "https://zh.wikipedia.org/wiki/%E6%B9%98%E5%AD%90%E5%B3%B0", 22.485119, 114.232494, "", "", 1045, "船灣郊野公園大尾督管理站自由上落巴士站", "() Bus Stop", 22.476195, 114.236325, 3.45, 38],
  ["仙姑峰", "Hsien Ku Fung", 511, "nt-north", "八仙嶺", "Pat Sin Leng", "大埔區", "Tai Po District", "仙姑峰", "https://zh.wikipedia.org/wiki/%E4%BB%99%E5%A7%91%E5%B3%B0", 22.484978, 114.234024, "", "", 905, "船灣郊野公園大尾督管理站自由上落巴士站", "() Bus Stop", 22.476195, 114.236325, 2.53, 38],
  ["曹舅峰", "Tsao Kau Fung", 508, "nt-north", "八仙嶺", "Pat Sin Leng", "大埔區", "Tai Po District", "曹舅峰", "https://zh.wikipedia.org/wiki/%E6%9B%B9%E8%88%85%E5%B3%B0", 22.485878, 114.229732, "", "", 1246, "大埔龍尾路登山口", "Trailhead at Tai Po Lung Mei Road", 22.472438, 114.230473, 3.7, 6],
  ["九逕山（1665山）", "Kau Keng Shan", 507, "nt-west", "大欖", "Tai Lam", "屯門區", "Tuen Mun District", "九逕山（1665山）", "https://zh.wikipedia.org/wiki/%E4%B9%9D%E9%80%95%E5%B1%B1", 22.388555, 113.994942, "", "", 1197, "顯發里登山口", "Trailhead at Hin Fat Lane", 22.38953, 113.980921, 5.86, 15],
  ["轆牛嶺（大嶺峒）", "轆牛嶺（大嶺峒）", 503, "nt-west", "大欖", "Tai Lam", "荃灣區", "Tsuen Wan District", "轆牛嶺（大嶺峒）", "https://zh.wikipedia.org/wiki/%E8%BD%86%E7%89%9B%E5%B6%BA", 22.411216, 114.098315, "", "", 561, "荃錦公路登山口", "Trailhead at Route Twisk", 22.409661, 114.105069, 2.19, 475],
  ["奇力山", "Mount Kellett", 501, "hk-island", "香港仔和薄扶林", "Aberdeen & Pok Fu Lam", "中西區", "Central and Western District", "奇力山", "https://zh.wikipedia.org/wiki/%E5%A5%87%E5%8A%9B%E5%B1%B1", 22.261687, 114.148603, "", "", 942, "堪仕達道登山口", "Trailhead at Homestead Road", 22.265298, 114.14954, 1.43, 419],
  ["屏風山", "Pingfeng Mountain", 500, "nt-north", "八仙嶺", "Pat Sin Leng", "大埔區", "Tai Po District", "屏風山", "https://zh.wikipedia.org/wiki/%E5%B1%8F%E9%A2%A8%E5%B1%B1", 22.493212, 114.194007, "", "", 1045, "鶴藪道登山口", "Trailhead at Hok Tau Road", 22.502647, 114.17635, 5.29, 33],
  ["西高山", "High West", 494, "hk-island", "薄扶林", "Pok Fu Lam", "中西區", "Central and Western District", "西高山", "https://zh.wikipedia.org/wiki/%E8%A5%BF%E9%AB%98%E5%B1%B1", 22.27217, 114.136294, "克頓道公廁", "Hatton Road Public Toilet", 289, "薄扶林水塘道登山口", "Trailhead at Pok Fu Lam Reservoir Road", 22.264676, 114.136416, 2.77, 168],
  ["獅子頭山", "獅子頭山", 493, "lantau", "南大嶼", "Lantau South", "離島區", "Islands District", "獅子頭山", "https://zh.wikipedia.org/wiki/%E7%8D%85%E5%AD%90%E9%A0%AD%E5%B1%B1", 22.251307, 113.901829, "", "", 393, "寶昂路登山口", "Trailhead at Po Ngong Road", 22.255076, 113.902627, 1.26, 440],
  ["紅花嶺", "Robin's Nest", 492, "nt-north", "", "", "北區", "North District", "紅花嶺", "https://zh.wikipedia.org/wiki/%E7%B4%85%E8%8A%B1%E5%B6%BA", 22.541359, 114.190099, "上麻雀嶺公廁", "Sheung Ma Tseuk Leng Public Toilet", 1415, "Robin's Nest Jeep Track登山口", "Trailhead at Robin's Nest Jeep Track", 22.539754, 114.187385, 0.79, 371],
  ["靈會山", "靈會山", 490, "lantau", "南大嶼", "Lantau South", "離島區", "Islands District", "靈會山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.221456, 113.867553, "", "", 1403, "鳳凰徑第8段登山口", "Trailhead at Lantau Trail Section 8", 22.208528, 113.868548, 4.13, 98],
  ["紅花寨", "Hung Fa Chai", 489, "nt-north", "", "", "北區", "North District", "紅花寨", "https://zh.wikipedia.org/wiki/%E7%B4%85%E8%8A%B1%E5%AF%A8", 22.543009, 114.194405, "上麻雀嶺公廁", "Sheung Ma Tseuk Leng Public Toilet", 1288, "Robin's Nest Jeep Track登山口", "Trailhead at Robin's Nest Jeep Track", 22.540005, 114.188306, 2.0, 395],
  ["采和峰", "Choi Wo Fung", 489, "nt-north", "八仙嶺", "Pat Sin Leng", "大埔區", "Tai Po District", "采和峰", "https://zh.wikipedia.org/wiki/%E9%87%87%E5%92%8C%E5%B3%B0", 22.485356, 114.231306, "", "", 1117, "大埔龍尾路登山口", "Trailhead at Tai Po Lung Mei Road", 22.472438, 114.230473, 3.35, 6],
  ["龜頭嶺", "龜頭嶺", 486, "nt-north", "八仙嶺", "Pat Sin Leng", "北區", "North District", "龜頭嶺", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.506264, 114.193978, "獅頭嶺公廁", "Sze Tau Leng Public Toilet", 1425, "丹竹坑巴士站", "Tan Chuk Hang (56B) Bus Stop", 22.507638, 114.179932, 4.87, 28],
  ["婆髻山", "Por Kai Shan", 482, "lantau", "北大嶼", "Lantau North", "離島區", "Islands District", "婆髻山", "https://zh.wikipedia.org/wiki/%E5%A9%86%E9%AB%BB%E5%B1%B1", 22.285782, 113.960569, "", "", 1200, "翔東路登山口", "Trailhead at Cheung Tung Road", 22.289569, 113.949386, 4.79, 12],
  ["石屋山", "Shek Uk Shan", 481, "nt-north", "西貢西", "Sai Kung West", "大埔區", "Tai Po District", "石屋山", "https://zh.wikipedia.org/wiki/%E7%9F%B3%E5%B1%8B%E5%B1%B1", 22.43603, 114.306436, "", "", 831, "海下路登山口", "Trailhead at Hoi Ha Road", 22.43658, 114.326053, 5.07, 82],
  ["北大刀屻", "Pak Tai To Yan", 480, "nt-north", "林村", "Lam Tsuen", "大埔區", "Tai Po District", "北大刀屻", "https://zh.wikipedia.org/wiki/%E5%8C%97%E5%A4%A7%E5%88%80%E5%B1%BB", 22.466706, 114.128009, "", "", 103, "粉錦公路登山口", "Trailhead at Fan Kam Road", 22.468899, 114.108668, 4.92, 37],
  ["木魚山", "Muk Yue Shan", 479, "lantau", "南大嶼", "Lantau South", "離島區", "Islands District", "木魚山", "https://zh.wikipedia.org/wiki/%E6%9C%A8%E9%AD%9A%E5%B1%B1", 22.251054, 113.907584, "昂平巴士站公廁", "Ngong Ping Bus Terminus Public Toilet", 406, "昂平路登山口", "Trailhead at Ngong Ping Road", 22.25503, 113.906067, 1.17, 439],
  ["歌賦山", "Mount Gough", 479, "hk-island", "香港仔", "Aberdeen", "中西區", "Central and Western District", "歌賦山", "https://zh.wikipedia.org/wiki/%E6%AD%8C%E8%B3%A6%E5%B1%B1", 22.268636, 114.159655, "梅道公廁", "May Road Public Toilet", 644, "歌賦山道登山口", "Trailhead at Gough Hill Road", 22.267571, 114.155594, 1.3, 447],
  ["石龍拱", "Shek Lung Kung", 474, "nt-west", "大欖", "Tai Lam", "荃灣區", "Tsuen Wan District", "石龍拱", "https://zh.wikipedia.org/wiki/%E7%9F%B3%E9%BE%8D%E6%8B%B1", 22.38146, 114.087406, "", "", 1088, "大欖涌引水道N段登山口", "Trailhead at Tai Lam Chung Catchwater Section N", 22.372345, 114.091248, 2.57, 128],
  ["大磡森", "大磡森", 466, "lantau", "南大嶼", "Lantau South", "離島區", "Islands District", "大磡森", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.222414, 113.857236, "", "", 1853, "鳳凰徑第8段登山口", "Trailhead at Lantau Trail Section 8", 22.208528, 113.868548, 5.04, 98],
  ["老虎頭", "Lo Fu Tau", 465, "lantau", "北大嶼", "Lantau North", "離島區", "Islands District", "老虎頭", "https://zh.wikipedia.org/wiki/%E8%80%81%E8%99%8E%E9%A0%AD", 22.299577, 114.000148, "", "", 1463, "愉景山道登山口", "Trailhead at Discovery Valley Road", 22.291625, 114.004885, 2.94, 173],
  ["田夫仔山", "田夫仔山", 461, "nt-west", "大欖", "Tai Lam", "荃灣區", "Tsuen Wan District", "田夫仔山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.396825, 114.06813, "", "", 594, "大欖涌引水道A段登山口", "Trailhead at Tai Lam Chung Catchwater Section A", 22.407007, 114.059093, 5.02, 83],
  ["羗山", "Keung Shan", 459, "lantau", "南大嶼", "Lantau South", "離島區", "Islands District", "羗山", "https://zh.wikipedia.org/wiki/%E7%BE%97%E5%B1%B1", 22.23198, 113.881291, "石壁公廁", "Shek Pik Public Toilet", 1096, "宏貝道登山口", "Trailhead at Wang Pui Road", 22.227047, 113.891294, 2.9, 62],
  ["筆架山（煙墩山）", "筆架山（煙墩山）", 457, "kowloon", "獅子山", "Lion Rock", "九龍城區", "Kowloon City District", "筆架山（煙墩山）", "https://zh.wikipedia.org/wiki/%E7%AD%86%E6%9E%B6%E5%B1%B1_(%E9%A6%99%E6%B8%AF)", 22.349754, 114.17039, "", "", 594, "龍欣道登山口", "Trailhead at Lung Yan Road", 22.344585, 114.172561, 1.84, 154],
  ["岩頭山", "岩頭山", 452, "sai-kung", "西貢西", "Sai Kung West", "西貢區", "Sai Kung District", "岩頭山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.425274, 114.31915, "", "", 1220, "北潭路登山口", "Trailhead at Pak Tam Road", 22.420667, 114.33188, 4.67, 150],
  ["象山", "象山", 449, "lantau", "北大嶼", "Lantau North", "離島區", "Islands District", "象山#449", "https://zh.wikipedia.org/wiki/%E8%B1%A1%E5%B1%B1_(%E5%A4%A7%E5%B6%BC%E5%B1%B1)", 22.260106, 113.880338, "大嶼山深屈附近空地公廁", "Open space in Sham Wat, Lantau Public Toilet", 1406, "深屈道登山口", "Trailhead at Sham Wat Road", 22.268314, 113.887161, 3.44, 3],
  ["九龍坑山", "Cloudy Hill", 440, "nt-north", "八仙嶺", "Pat Sin Leng", "大埔區", "Tai Po District", "九龍坑山", "https://zh.wikipedia.org/wiki/%E4%B9%9D%E9%BE%8D%E5%9D%91%E5%B1%B1", 22.475892, 114.170518, "沙螺洞村旱廁TP-17", "Sha Lo Tung Village Aqua Privy", 1181, "衞奕信徑第九段登山口", "Trailhead at Wilson Trail Section 9", 22.478114, 114.171471, 0.72, 384],
  ["雞胸山", "Unicorn Ridge", 437, "nt-central", "獅子山", "Lion Rock", "沙田區", "Sha Tin District", "雞胸山", "https://zh.wikipedia.org/wiki/%E9%9B%9E%E8%83%B8%E5%B1%B1", 22.356593, 114.194397, "十二笏村公廁", "Shap Yi Wat Village Public Toilet", 514, "沙田坳道登山口", "Trailhead at Shatin Pass Road", 22.354067, 114.197553, 1.06, 277],
  ["金馬倫山", "Mount Cameron", 439, "hk-island", "香港仔", "Aberdeen", "灣仔區", "Wan Chai District", "金馬倫山", "https://zh.wikipedia.org/wiki/%E9%87%91%E9%A6%AC%E5%80%AB%E5%B1%B1_(%E9%A6%99%E6%B8%AF)", 22.262407, 114.17511, "寶雲道近姻緣石及東山臺 (近燈柱26723)公廁", "Bowen Road near Lover's Rock and Tung Shan Terrace (near lamp post 26723) Public Toilet", 659, "中峽道登山口", "Trailhead at Middle Gap Road", 22.263451, 114.172129, 1.08, 292],
  ["畢拿山", "Mount Butler", 436, "hk-island", "大潭和大潭（鰂魚涌擴建部份）", "Tai Tam", "東區", "Eastern District", "畢拿山", "https://zh.wikipedia.org/wiki/%E7%95%A2%E6%8B%BF%E5%B1%B1", 22.267665, 114.21112, "", "", 266, "柏架山道登山口", "Trailhead at Mount Parker Road", 22.268245, 114.221463, 3.2, 498],
  ["觀音山", "觀音山", 434, "lantau", "南大嶼", "Lantau South", "離島區", "Islands District", "觀音山", "https://zh.wikipedia.org/wiki/%E8%A7%80%E9%9F%B3%E5%B1%B1_(%E5%A4%A7%E5%B6%BC%E5%B1%B1)", 22.241476, 113.889424, "", "", 349, "羗山道登山口", "Trailhead at Keung Shan Road", 22.246039, 113.887989, 1.65, 208],
  ["鷓鴣山", "鷓鴣山", 432, "sai-kung", "", "", "西貢區", "Sai Kung District", "鷓鴣山", "https://zh.wikipedia.org/wiki/%E9%B7%93%E9%B4%A3%E5%B1%B1_(%E9%A6%99%E6%B8%AF)", 22.338978, 114.251986, "壁屋公廁", "Pik Uk Public Toilet", 690, "碧翠路登山口", "Trailhead at Razor Hill Road", 22.340295, 114.247549, 1.97, 246],
  ["聶高信山", "Mount Nicholson", 430, "hk-island", "香港仔", "Aberdeen", "灣仔區", "Wan Chai District", "聶高信山", "https://zh.wikipedia.org/wiki/%E8%81%B6%E9%AB%98%E4%BF%A1%E5%B1%B1", 22.25961, 114.185698, "", "", 784, "布力徑登山口", "Trailhead at Black's Link", 22.258566, 114.189874, 3.09, 239],
  ["小馬山", "Siu Ma Shan", 424, "hk-island", "大潭和大潭（鰂魚涌擴建部份）", "Tai Tam", "東區", "Eastern District", "小馬山", "https://zh.wikipedia.org/wiki/%E5%B0%8F%E9%A6%AC%E5%B1%B1", 22.270515, 114.207584, "", "", 518, "金督馳馬徑登山口", "Trailhead at Sir Cecil's Ride", 22.273564, 114.200742, 1.87, 268],
  ["吊燈籠", "吊燈籠", 416, "nt-north", "船灣", "Plover Cove", "北區", "North District", "吊燈籠", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.511321, 114.258974, "", "", 1337, "祠心路登山口", "Trailhead at Chi Sum Road", 22.507626, 114.243017, 4.19, 96],
  ["枕田山", "Cham Tin Shan", 411, "sai-kung", "馬鞍山", "Ma On Shan", "西貢區", "Sai Kung District", "枕田山", "https://zh.wikipedia.org/wiki/%E6%9E%95%E7%94%B0%E5%B1%B1", 22.350776, 114.226326, "", "", 584, "飛鵝山道登山口", "Trailhead at Fei Ngo Shan Road", 22.351035, 114.223909, 0.71, 428],
  ["鹿山", "鹿山", 410, "nt-north", "", "", "大埔區", "Tai Po District", "鹿山", "https://zh.wikipedia.org/wiki/%E9%B9%BF%E5%B1%B1_(%E9%A6%99%E6%B8%AF)", 22.426972, 114.188224, "", "", 671, "大埔公路－大埔滘段登山口", "Trailhead at Tai Po Road – Tai Po Kau", 22.427105, 114.196393, 2.17, 87],
  ["雞公山", "雞公山", 399, "nt-north", "西貢西", "Sai Kung West", "大埔區", "Tai Po District", "雞公山", "https://zh.wikipedia.org/wiki/%E9%9B%9E%E5%85%AC%E5%B1%B1_(%E8%A5%BF%E8%B2%A2)", 22.41599, 114.29025, "榕樹澳公廁", "Yung Shue O Public Toilet", 1119, "榕樹澳附近登山口", "Trailhead near Yung Shu O", 22.424412, 114.292554, 2.44, 24],
  ["狗肚山", "狗肚山", 399, "nt-central", "", "", "沙田區", "Sha Tin District", "狗肚山", "https://zh.wikipedia.org/wiki/%E7%8B%97%E8%82%9A%E5%B1%B1", 22.409122, 114.191755, "桂地街公廁", "Kwei Tei Street Public Toilet", 1046, "達業里登山口", "Trailhead at Tat Yip Lane", 22.399795, 114.191288, 2.64, 45],
  ["女婆山", "Nui Po Shan", 399, "nt-central", "", "", "沙田區", "Sha Tin District", "女婆山", "https://zh.wikipedia.org/wiki/%E5%A5%B3%E5%A9%86%E5%B1%B1", 22.391292, 114.224238, "梅子林路公廁", "Mui Tsz Lam Road Public Toilet", 905, "梅子林路登山口", "Trailhead at Mui Tsz Lam Road", 22.393094, 114.233114, 2.32, 104],
  ["大上托", "Tai Sheung Tok", 399, "sai-kung", "", "", "西貢區", "Sai Kung District", "大上托", "https://zh.wikipedia.org/wiki/%E5%A4%A7%E4%B8%8A%E6%89%98", 22.325103, 114.238994, "", "", 729, "衛奕信徑第3段登山口", "Trailhead at Wilson Trail Section 3", 22.323356, 114.245993, 1.9, 126],
  ["乾山", "乾山", 394, "nt-west", "", "", "屯門區", "Tuen Mun District", "乾山", "https://zh.wikipedia.org/wiki/%E5%B9%B2%E5%B1%B1", 22.415338, 113.957451, "礦山村公廁", "Kwong Shan Tsuen Public Toilet", 1205, "青山軍路登山口", "Trailhead at Castle Peak Range Road", 22.409344, 113.953229, 5.58, 239],
  ["畫眉山", "Wa Mei Shan", 391, "sai-kung", "西貢西", "Sai Kung West", "西貢區", "Sai Kung District", "畫眉山", "https://zh.wikipedia.org/wiki/%E7%95%AB%E7%9C%89%E5%B1%B1", 22.42456, 114.306004, "", "", 495, "榕樹澳附近登山口", "Trailhead near Yung Shu O", 22.426598, 114.293281, 4.04, 21],
  ["雷打石", "Lui Ta Shek", 379, "sai-kung", "西貢西", "Sai Kung West", "西貢區", "Sai Kung District", "雷打石", "https://zh.wikipedia.org/wiki/%E9%9B%B7%E6%89%93%E7%9F%B3", 22.413669, 114.304427, "", "", 1705, "仁義路登山口", "Trailhead at Yan Yee Road", 22.406069, 114.298084, 3.78, 108],
  ["榴花峒", "榴花峒", 378, "lantau", "北大嶼", "Lantau North", "離島區", "Islands District", "榴花峒", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.30373, 114.001291, "", "", 1261, "翠山閣巴士站", "Greenfield Court Bus Stop", 22.303993, 114.010229, 4.91, 44],
  ["圓頭山", "Yuen Tau Shan", 375, "nt-west", "", "", "元朗區", "Yuen Long District", "圓頭山", "https://zh.wikipedia.org/wiki/%E5%9C%93%E9%A0%AD%E5%B1%B1", 22.43276, 113.973755, "", "", 1060, "新生新村附近登山口", "Trailhead near San Sang San Tsuen", 22.433081, 113.983355, 2.6, 21],
  ["牙鷹山", "牙鷹山", 373, "lantau", "南大嶼", "Lantau South", "離島區", "Islands District", "牙鷹山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.237181, 113.860761, "", "", 851, "羌山郊遊徑登山口", "Trailhead at Keung Shan Country Trail", 22.240262, 113.871755, 3.6, 152],
  ["大蚊山", "Tai Mun Shan", 370, "sai-kung", "西貢東", "Sai Kung East", "西貢區", "Sai Kung District", "大蚊山", "https://zh.wikipedia.org/wiki/%E5%A4%A7%E8%9A%8A%E5%B1%B1", 22.415579, 114.364869, "咸田公廁", "Ham Tin Public Toilet", 1175, "赤徑碼頭", "Chek Keng Pier", 22.424806, 114.353722, 4.73, 3],
  ["金山", "Golden Hill", 369, "nt-central", "金山", "Kam Shan", "沙田區", "Sha Tin District", "金山", "https://zh.wikipedia.org/wiki/%E9%87%91%E5%B1%B1_(%E9%A6%99%E6%B8%AF)", 22.364947, 114.14702, "", "", 376, "金山路登山口", "Trailhead at Golden Hill Road", 22.36561, 114.150655, 0.99, 268],
  ["担柴山", "担柴山", 361, "nt-north", "西貢西", "Sai Kung West", "大埔區", "Tai Po District", "担柴山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.457885, 114.314599, "白沙澳公廁", "Pak Sha O Public Toilet", 1106, "海下巴士站", "Hoi Ha Bus Stop", 22.459776, 114.327966, 4.35, 22],
  ["龍山", "龍山", 360, "nt-north", "", "", "大埔區", "Tai Po District", "龍山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.490898, 114.160087, "", "", 747, "布格仔路登山口", "Trailhead at Po Kak Tsai Road", 22.497009, 114.156554, 2.13, 48],
  ["山地塘", "Mount Stenhouse", 353, "islands", "", "", "離島區", "Islands District", "山地塘", "https://zh.wikipedia.org/wiki/%E5%B1%B1%E5%9C%B0%E5%A1%98", 22.191754, 114.127689, "南丫島蘆鬚城村公廁", "Lo So Shing Village Public Toilet", 1435, "索罟灣公眾碼頭", "Sok Kwu Wan Public Pier", 22.205626, 114.131006, 4.16, 3],
  ["歌連臣山", "Mount Collinson", 348, "hk-island", "石澳", "Shek O", "南區", "Southern District", "歌連臣山", "https://zh.wikipedia.org/wiki/%E6%AD%8C%E9%80%A3%E8%87%A3%E5%B1%B1", 22.25109, 114.23607, "", "", 615, "港島林道－哥連臣山段登山口", "Trailhead at Hong Kong Forest Track – Mount Collinson Section", 22.254663, 114.231943, 1.27, 202],
  ["尖風山", "尖風山", 346, "sai-kung", "馬鞍山", "Ma On Shan", "西貢區", "Sai Kung District", "尖風山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.34188, 114.241634, "白石窩新村旱廁", "Pak Shek Wo Sun Tsuen Aqua Privy", 320, "清水灣道登山口", "Trailhead at Clear Water Bay Road", 22.337453, 114.243061, 1.22, 211],
  ["桃坑峒", "To Hang Tung", 344, "nt-west", "大欖", "Tai Lam", "屯門區", "Tuen Mun District", "桃坑峒", "https://zh.wikipedia.org/wiki/%E6%A1%83%E5%9D%91%E5%B3%92", 22.371591, 114.034444, "", "", 1081, "大欖涌引水道J段登山口", "Trailhead at Tai Lam Chung Catchwater Section J", 22.370961, 114.027948, 1.83, 79],
  ["尖峰山", "尖峰山", 339, "lantau", "北大嶼", "Lantau North", "離島區", "Islands District", "尖峰山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.241582, 113.86501, "大澳梁屋村公廁", "Leung Uk Tsuen Public Toilet", 746, "大澳道登山口", "Trailhead at Tai O Road", 22.25267, 113.863222, 3.92, 5],
  ["石獅山", "石獅山", 338, "lantau", "北大嶼", "Lantau North", "離島區", "Islands District", "石獅山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.265293, 113.944306, "東涌東涌道18號塋葬區對面巴士站旁空地公廁", "Open space at side of Tung Chung Road bus stop opposite to Burial Ground No. 18, Tung Chung Public Toilet", 802, "東涌道登山口", "Trailhead at Tung Chung Road", 22.265433, 113.93671, 1.79, 62],
  ["孖指徑", "Smuggler's Ridge", 337, "nt-central", "金山", "Kam Shan", "沙田區", "Sha Tin District", "孖指徑", "https://zh.wikipedia.org/wiki/%E5%AD%96%E6%8C%87%E5%BE%91", 22.373417, 114.146112, "", "", 465, "城門道登山口", "Trailhead at Shing Mun Road", 22.378079, 114.144288, 1.35, 201],
  ["牛潭山", "Ngau Tam Shan", 337, "nt-west", "", "", "元朗區", "Yuen Long District", "牛潭山", "https://zh.wikipedia.org/wiki/%E7%89%9B%E6%BD%AD%E5%B1%B1", 22.480988, 114.089565, "", "", 686, "長瀝巴士站", "Cheung Lek (57K) Bus Stop", 22.484521, 114.101244, 3.33, 15],
  ["三支香", "Tsing Yi Peak", 334, "nt-west", "", "", "葵青區", "Kwai Tsing District", "三支香", "https://zh.wikipedia.org/wiki/%E4%B8%89%E6%94%AF%E9%A6%99", 22.33725, 114.100169, "", "", 1283, "青衣路登山口", "Trailhead at Tsing Yi Road", 22.32904, 114.093974, 2.87, 34],
  ["廟仔墩", "Miu Tsai Tun", 330, "sai-kung", "清水灣", "Clear Water Bay", "西貢區", "Sai Kung District", "廟仔墩", "https://zh.wikipedia.org/wiki/%E5%BB%9F%E4%BB%94%E5%A2%A9", 22.299233, 114.282689, "大坳門公廁", "Tai Au Mun Public Toilet", 1047, "清水灣道登山口", "Trailhead at Clear Water Bay Road", 22.298232, 114.289448, 2.47, 112],
  ["鶴咀山", "D'Aguilar Peak", 325, "hk-island", "", "", "南區", "Southern District", "鶴咀山", "https://zh.wikipedia.org/wiki/%E9%B6%B4%E5%92%80%E5%B1%B1", 22.216807, 114.24891, "鶴咀道近芽菜坑村公廁", "Cape D'Aguilar Road near Nga Choy Hang Tsuen Public Toilet", 512, "鶴咀道登山口", "Trailhead at Cape D'Aguilar Road", 22.22137, 114.243476, 2.06, 114],
  ["禾寮墩", "禾寮墩", 324, "lantau", "北大嶼", "Lantau North", "離島區", "Islands District", "禾寮墩", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.269737, 113.942459, "東涌近黃龍坑垃圾收集站公廁", "Near Wong Lung Hang Refuse Collection Point, Tung Chung Public Toilet", 762, "黃龍坑道登山口", "Trailhead at Wong Lung Hang Road", 22.276611, 113.942537, 2.89, 27],
  ["獅山", "獅山", 322, "lantau", "北大嶼", "Lantau North", "離島區", "Islands District", "獅山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.252582, 113.874643, "", "", 654, "大澳道登山口", "Trailhead at Tai O Road", 22.24424, 113.874756, 2.07, 43],
  ["寶雲山", "Bowen Hill", 320, "hk-island", "", "", "灣仔區", "Wan Chai District", "寶雲山", "https://zh.wikipedia.org/wiki/%E5%AF%B6%E9%9B%B2%E5%B1%B1", 22.269947, 114.1679, "", "", 338, "山頂道登山口", "Trailhead at Peak Road", 22.269425, 114.165691, 0.68, 283],
  ["太墩", "太墩", 317, "sai-kung", "西貢西", "Sai Kung West", "西貢區", "Sai Kung District", "太墩", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.398919, 114.311603, "", "", 745, "大網仔路登山口", "Trailhead at Tai Mong Tsai Road", 22.395852, 114.318219, 1.84, 31],
  ["西灣山", "Sai Wan Shan", 314, "sai-kung", "西貢東", "Sai Kung East", "西貢區", "Sai Kung District", "西灣山#314", "https://zh.wikipedia.org/wiki/%E8%A5%BF%E7%81%A3%E5%B1%B1", 22.387239, 114.377687, "西灣公廁", "Sai Wan Public Toilet", 1176, "西貢西灣路登山口", "Trailhead at Sai Kung Sai Wan Road", 22.394771, 114.360433, 6.02, 137],
  ["下花山", "Ha Fa Shan", 314, "nt-west", "", "", "荃灣區", "Tsuen Wan District", "下花山", "https://zh.wikipedia.org/wiki/%E4%B8%8B%E8%8A%B1%E5%B1%B1", 22.379509, 114.098035, "", "", 531, "大欖涌引水道O段登山口", "Trailhead at Tai Lam Chung Catchwater Section O", 22.375834, 114.10172, 1.29, 125],
  ["芙蓉山", "芙蓉山", 314, "nt-west", "", "", "荃灣區", "Tsuen Wan District", "芙蓉山", "https://zh.wikipedia.org/wiki/%E8%8A%99%E8%93%89%E5%B1%B1", 22.384512, 114.118513, "上城門水塘公廁", "Shing Mun Reservoir Catchwater Public Toilet", 485, "城門引水道登山口", "Trailhead at Shing Mun Catchwater", 22.382081, 114.120598, 0.78, 202],
  ["葵坳山", "葵坳山", 312, "sai-kung", "馬鞍山", "Ma On Shan", "西貢區", "Sai Kung District", "葵坳山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.344666, 114.240785, "白石窩新村旱廁", "Pak Shek Wo Sun Tsuen Aqua Privy", 632, "清水灣道登山口", "Trailhead at Clear Water Bay Road", 22.337453, 114.243061, 1.89, 211],
  ["雞仔峒", "雞仔峒", 311, "nt-north", "船灣", "Plover Cove", "北區", "North District", "雞仔峒", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.493368, 114.259236, "", "", 1850, "烏蛟騰路登山口", "Trailhead at Wu Kau Tang Road", 22.505639, 114.241931, 5.68, 95],
  ["尖山", "尖山", 305, "nt-central", "獅子山", "Lion Rock", "沙田區", "Sha Tin District", "尖山", "https://zh.wikipedia.org/wiki/%E5%B0%96%E5%B1%B1_(%E9%A6%99%E6%B8%AF)", 22.347302, 114.156567, "", "", 294, "琵琶山路登山口", "Trailhead at Piper's Hill Road", 22.346691, 114.153491, 0.68, 221],
  ["五桂山", "五桂山", 304, "sai-kung", "", "", "西貢區", "Sai Kung District", "五桂山", "https://zh.wikipedia.org/wiki/%E4%BA%94%E6%A1%82%E5%B1%B1_(%E9%A6%99%E6%B8%AF)", 22.309712, 114.244641, "", "", 301, "碧雲道登山口", "Trailhead at Pik Wan Road", 22.310603, 114.238483, 1.87, 116],
  ["老人山", "Lo Yan Shan", 303, "lantau", "南大嶼", "Lantau South", "離島區", "Islands District", "老人山", "https://zh.wikipedia.org/wiki/%E8%80%81%E4%BA%BA%E5%B1%B1", 22.227615, 113.990052, "", "", 1158, "大嶼山林道－芝麻灣段登山口", "Trailhead at Lantau Forest Track – Chi Ma Wan Section", 22.234156, 113.999662, 3.41, 62],
  ["東灣山", "東灣山", 298, "sai-kung", "西貢東", "Sai Kung East", "西貢區", "Sai Kung District", "東灣山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.424707, 114.389679, "咸田公廁", "Ham Tin Public Toilet", 2273, "赤徑碼頭", "Chek Keng Pier", 22.424806, 114.353722, 11.54, 3],
  ["公庵山", "Kung Um Shan", 297, "nt-west", "", "", "屯門區", "Tuen Mun District", "公庵山", "https://zh.wikipedia.org/wiki/%E5%85%AC%E5%BA%B5%E5%B1%B1", 22.420485, 114.007565, "丹桂村(英賢學校)公廁", "Tan Kwai Tsuen (Ying Yin School) Public Toilet", 1267, "大欖涌引水道G段登山口", "Trailhead at Tai Lam Chung Catchwater Section G", 22.414338, 114.010506, 8.6, 147],
  ["馬頭峰", "馬頭峰", 295, "nt-north", "船灣", "Plover Cove", "北區", "North District", "馬頭峰", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.496735, 114.247587, "", "", 671, "烏蛟騰路登山口", "Trailhead at Wu Kau Tang Road", 22.505639, 114.241931, 2.65, 95],
  ["跌死狗", "跌死狗", 295, "nt-north", "船灣", "Plover Cove", "北區", "North District", "跌死狗", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.49147, 114.297627, "", "", 3271, "船灣淡水湖郊遊徑登山口", "Trailhead at Plover Cove Reservoir Country Trail", 22.460687, 114.260857, 12.81, 15],
  ["大嶺峒", "Tai Leng Tung", 291, "sai-kung", "清水灣", "Clear Water Bay", "西貢區", "Sai Kung District", "大嶺峒", "https://zh.wikipedia.org/wiki/%E5%A4%A7%E5%B6%BA%E5%B3%92", 22.29769, 114.303373, "", "", 740, "清水灣道登山口", "Trailhead at Clear Water Bay Road", 22.294351, 114.293853, 2.28, 135],
  ["南朗山", "Nam Long Shan", 284, "hk-island", "", "", "南區", "Southern District", "南朗山", "https://zh.wikipedia.org/wiki/%E5%8D%97%E6%9C%97%E5%B1%B1", 22.241833, 114.173384, "", "", 453, "南朗山道登山口", "Trailhead at Nam Long Shan Road", 22.243038, 114.167574, 1.62, 72],
  ["禾塘頭", "禾塘頭", 281, "nt-west", "", "", "屯門區", "Tuen Mun District", "禾塘頭", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.410563, 113.92688, "龍鼓灘北朗公廁", "Lung Kwu Tan Pak Long Public Toilet", 2185, "稔灣路登山口", "Trailhead at Nim Wan Road", 22.413856, 113.919716, 1.79, 56],
  ["蓮花宮山", "蓮花宮山", 280, "hk-island", "大潭（鰂魚涌擴建部份）", "Tai Tam (Quarry Bay Extension)", "東區", "Eastern District", "蓮花宮山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.278541, 114.198795, "大坑道公廁", "Tai Hang Road Public Toilet", 452, "寶馬山道登山口", "Trailhead at Braemar Hill Road", 22.282101, 114.198633, 1.31, 183],
  ["大蛇頂", "大蛇頂", 278, "sai-kung", "西貢東", "Sai Kung East", "西貢區", "Sai Kung District", "大蛇頂", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.364459, 114.344839, "", "", 518, "西貢萬宜路登山口", "Trailhead at Sai Kung Man Yee Road", 22.368534, 114.344137, 1.29, 85],
  ["大牛湖頂", "Tai Ngau Wu Teng", 275, "lantau", "南大嶼", "Lantau South", "離島區", "Islands District", "大牛湖頂", "https://zh.wikipedia.org/wiki/%E5%A4%A7%E7%89%9B%E6%B9%96%E9%A0%82", 22.249599, 113.989394, "", "", 567, "嶼南道登山口", "Trailhead at South Lantau Road", 22.255876, 113.987337, 1.82, 136],
  ["田下山", "Tin Ha Shan", 273, "sai-kung", "清水灣", "Clear Water Bay", "西貢區", "Sai Kung District", "田下山", "https://zh.wikipedia.org/wiki/%E7%94%B0%E4%B8%8B%E5%B1%B1", 22.276754, 114.284818, "西貢蝦山篤 (近西貢釣魚翁郊遊徑)公廁", "Ha Shan Tuk, High Trunk Peak Country Trail Public Toilet", 549, "大坳門路登山口", "Trailhead at Tai Au Mun Road", 22.271903, 114.291356, 2.14, 58],
  ["摩星嶺", "摩星嶺", 269, "hk-island", "", "", "中西區", "Central and Western District", "摩星嶺", "https://zh.wikipedia.org/wiki/%E6%91%A9%E6%98%9F%E5%B6%BA_(%E9%A6%99%E6%B8%AF)", 22.276952, 114.124856, "賽馬會摩星嶺青年旅舍旁空地公廁", "Open area at side of Jockey Club Mt. Davis Youth Hostel Public Toilet", 261, "摩星嶺徑登山口", "Trailhead at Mount Davis Path", 22.275644, 114.12226, 0.91, 209],
  ["雲枕山", "Wan Cham Shan", 266, "hk-island", "石澳", "Shek O", "南區", "Southern District", "雲枕山", "https://zh.wikipedia.org/wiki/%E9%9B%B2%E6%9E%95%E5%B1%B1", 22.242949, 114.240909, "", "", 589, "石澳道登山口", "Trailhead at Shek O Road", 22.2373, 114.237958, 1.76, 134],
  ["牛湖墩", "牛湖墩", 263, "nt-north", "西貢東", "Sai Kung East", "大埔區", "Tai Po District", "牛湖墩", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.421461, 114.338788, "", "", 652, "北潭路登山口", "Trailhead at Pak Tam Road", 22.421161, 114.332194, 1.88, 153],
  ["箕勒仔", "箕勒仔", 257, "nt-north", "", "", "北區", "North District", "箕勒仔", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.48231, 114.130507, "和合石墳場浩園公廁", "Gallent Garden, Wo Hop Shek Cemetery Public Toilet", 695, "畫眉徑登山口", "Trailhead at Wa Mei Path", 22.48529, 114.136474, 1.47, 95],
  ["龍虎山", "Lung Fu Shan", 253, "hk-island", "龍虎山", "Lung Fu Shan", "中西區", "Central and Western District", "龍虎山", "https://zh.wikipedia.org/wiki/%E9%BE%8D%E8%99%8E%E5%B1%B1_(%E9%A6%99%E6%B8%AF)", 22.279826, 114.135098, "", "", 38, "旭龢道登山口", "Trailhead at Kotewall Road", 22.279854, 114.138553, 1.34, 176],
  ["田灣山", "Tin Wan Shan", 252, "hk-island", "香港仔", "Aberdeen", "南區", "Southern District", "田灣山", "https://zh.wikipedia.org/wiki/%E7%94%B0%E7%81%A3%E5%B1%B1", 22.257381, 114.157721, "", "", 395, "貝璐道登山口", "Trailhead at Peel Rise", 22.255655, 114.153581, 1.41, 132],
  ["菱角山", "Ling Kok Shan", 250, "islands", "", "", "離島區", "Islands District", "菱角山", "https://zh.wikipedia.org/wiki/%E8%8F%B1%E8%A7%92%E5%B1%B1", 22.203984, 114.136794, "索罟灣公廁", "Sok Kwu Wan Public Toilet", 581, "索罟灣二號碼頭", "Sok Kwu Wan Pier Number 2", 22.206256, 114.131297, 2.58, 2],
  ["照鏡環山", "Chiu Keng Wan Shan", 247, "sai-kung", "", "", "西貢區", "Sai Kung District", "照鏡環山", "https://zh.wikipedia.org/wiki/%E7%85%A7%E9%8F%A1%E7%92%B0%E5%B1%B1", 22.299988, 114.246028, "調景嶺公共交通交匯處公廁", "Tiu Keng Leng Public Transport interchange Public Toilet", 791, "澳景路登山口", "Trailhead at O King Road", 22.301497, 114.24393, 0.61, 136],
  ["小菴山", "Siu Om Shan", 245, "nt-north", "", "", "大埔區", "Tai Po District", "小菴山", "https://zh.wikipedia.org/wiki/%E5%B0%8F%E8%8F%B4%E5%B1%B1", 22.43775, 114.137851, "龍丫排村公廁", "Lung Ah Pai Village Public Toilet", 677, "坪朗路登山口", "Trailhead at Ping Long Road", 22.443501, 114.133112, 2.12, 60],
  ["茅湖山", "Mau Wu Shan", 233, "sai-kung", "", "", "西貢區", "Sai Kung District", "茅湖山", "https://zh.wikipedia.org/wiki/%E8%8C%85%E6%B9%96%E5%B1%B1", 22.312875, 114.251407, "茅湖仔公廁", "Mau Wu Tsai Public Toilet", 433, "寶琳南路登山口", "Trailhead at Po Lam Road South", 22.309582, 114.252702, 1.05, 95],
  ["橫頭墩", "橫頭墩", 232, "sai-kung", "西貢東", "Sai Kung East", "西貢區", "Sai Kung District", "橫頭墩", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.386985, 114.350697, "", "", 1297, "西貢西灣路登山口", "Trailhead at Sai Kung Sai Wan Road", 22.391665, 114.355456, 1.75, 163],
  ["南堂頂", "南堂頂", 232, "sai-kung", "", "", "西貢區", "Sai Kung District", "南堂頂", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.249034, 114.290211, "東龍洲公眾碼頭 (近南塘)公廁", "Tung Lung Chau Public Pier near Nam Tong Public Toilet", 660, "東龍洲北碼頭", "Tung Lung Chau (North) Pier", 22.258192, 114.293148, 3.71, 2],
  ["紅香爐峰", "Hung Heung Lo Fung", 230, "hk-island", "大潭（鰂魚涌擴建部份）", "Tai Tam (Quarry Bay Extension)", "東區", "Eastern District", "紅香爐峰", "https://zh.wikipedia.org/wiki/%E7%B4%85%E9%A6%99%E7%88%90%E5%B3%B0", 22.282249, 114.196988, "", "", 310, "寶馬山道登山口", "Trailhead at Braemar Hill Road", 22.282101, 114.198633, 0.65, 183],
  ["風門山", "風門山", 226, "nt-west", "", "", "荃灣區", "Tsuen Wan District", "風門山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.375009, 114.06065, "", "", 164, "深康路登山口", "Trailhead at Sham Hong Road", 22.368756, 114.059689, 2.38, 11],
  ["琵琶山", "琵琶山", 223, "nt-central", "獅子山", "Lion Rock", "沙田區", "Sha Tin District", "琵琶山", "https://zh.wikipedia.org/wiki/%E7%90%B5%E7%90%B6%E5%B1%B1_(%E9%A6%99%E6%B8%AF)", 22.345658, 114.152549, "", "", 226, "琵琶山路登山口", "Trailhead at Piper's Hill Road", 22.346691, 114.153491, 0.57, 221],
  ["麒麟山", "麒麟山", 222, "nt-north", "", "", "北區", "North District", "麒麟山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.49728, 114.089155, "麒麟山公廁", "Ki Lun Shan Public Toilet", 403, "古洞路登山口", "Trailhead at Kwu Tung Road", 22.503558, 114.087753, 1.83, 8],
  ["魔鬼山", "Devil's Peak", 222, "sai-kung", "", "", "西貢區", "Sai Kung District", "魔鬼山", "https://zh.wikipedia.org/wiki/%E9%AD%94%E9%AC%BC%E5%B1%B1", 22.293773, 114.243888, "鯉魚門(嶺南新村)公廁", "Lei Yue Mun (Ling Nam Sun Tsuen) Public Toilet", 494, "將軍澳華人永遠墳場通道登山口", "Trailhead at Junk Bay Chinese Permanent Cemetery access road", 22.294361, 114.241265, 0.84, 47],
  ["寮肚山", "寮肚山", 218, "nt-west", "", "", "葵青區", "Kwai Tsing District", "寮肚山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.355507, 114.088287, "寮肚路公廁", "Liu To Road Public Toilet", 590, "寮肚路登山口", "Trailhead at Liu To Road", 22.357588, 114.095974, 1.99, 81],
  ["神仙井山", "神仙井山", 217, "sai-kung", "", "", "西貢區", "Sai Kung District", "神仙井山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.351781, 114.309713, "", "", 1482, "滘西村碼頭", "Kau Sai Village Pier", 22.342664, 114.319863, 3.65, 10],
  ["吊鐘大山", "吊鐘大山", 216, "sai-kung", "", "", "西貢區", "Sai Kung District", "吊鐘大山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.335746, 114.323213, "沙橋(糧船灣)公廁", "Sha Kiu (Leung Shuen Wan) Public Toilet", 3242, "滘西村碼頭", "Kau Sai Village Pier", 22.342314, 114.320598, 1.63, 8],
  ["班納山", "Bennet's Hill", 214, "hk-island", "香港仔", "Aberdeen", "南區", "Southern District", "班納山", "https://zh.wikipedia.org/wiki/%E7%8F%AD%E7%B4%8D%E5%B1%B1", 22.253007, 114.166465, "", "", 482, "香港醫學專科學院巴士站", "Hong Kong Academy of Medicine Bus Stop", 22.25108, 114.17046, 1.28, 27],
  ["花山", "花山", 209, "sai-kung", "西貢東", "Sai Kung East", "西貢區", "Sai Kung District", "花山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.358436, 114.370945, "", "", 370, "西貢萬宜路登山口", "Trailhead at Sai Kung Man Yee Road", 22.360578, 114.371442, 0.68, 86],
  ["擺頭墩", "擺頭墩", 204, "sai-kung", "西貢東", "Sai Kung East", "西貢區", "Sai Kung District", "擺頭墩", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.386538, 114.332592, "", "", 673, "西貢萬宜路登山口", "Trailhead at Sai Kung Man Yee Road", 22.383315, 114.334622, 1.33, 79],
  ["寶馬山", "Braemar Hill", 200, "hk-island", "大潭（鰂魚涌擴建部份）", "Tai Tam (Quarry Bay Extension)", "東區", "Eastern District", "寶馬山", "https://zh.wikipedia.org/wiki/%E5%AF%B6%E9%A6%AC%E5%B1%B1", 22.286418, 114.206442, "百福道公廁", "Pak Fuk Road Public Toilet", 533, "寶馬山道登山口", "Trailhead at Braemar Hill Road", 22.287254, 114.204092, 1.59, 134],
  ["西灣山", "西灣山", 197, "hk-island", "", "", "東區", "Eastern District", "西灣山#197", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.272397, 114.235398, "", "", 628, "柴灣道登山口", "Trailhead at Chai Wan Road", 22.273404, 114.232151, 1.44, 77],
  ["玉桂山", "Yuk Kwai Shan", 196, "hk-island", "", "", "南區", "Southern District", "玉桂山", "https://zh.wikipedia.org/wiki/%E7%8E%89%E6%A1%82%E5%B1%B1", 22.238052, 114.156753, "利樂街公廁", "Lee Lok Street Public Toilet", 260, "鴨脷洲 (利樂街)巴士站", "Ap Lei Chau (Lee Lok Street) Bus Stop", 22.237466, 114.153386, 2.73, 25],
  ["社山", "社山", 195, "nt-north", "", "", "大埔區", "Tai Po District", "社山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.445572, 114.146781, "蓮澳公廁", "Lin Au Public Toilet", 365, "石蓮路登山口", "Trailhead at Shek Lin Road", 22.443856, 114.148284, 0.71, 131],
  ["鴉巢山", "Crow's Nest", 194, "kowloon", "", "", "黃大仙區", "Wong Tai Sin District", "鴉巢山", "https://zh.wikipedia.org/wiki/%E9%B4%89%E5%B7%A2%E5%B1%B1", 22.343071, 114.161448, "", "", 366, "南昌街登山口", "Trailhead at Nam Cheong Street", 22.341389, 114.163208, 0.76, 82],
  ["平山", "平山", 180, "kowloon", "", "", "觀塘區", "Kwun Tong District", "平山", "https://zh.wikipedia.org/wiki/%E5%B9%B3%E5%B1%B1_(%E9%A6%99%E6%B8%AF)", 22.330748, 114.218815, "", "", 193, "彩榮里登山口", "Trailhead at Choi Wing Lane", 22.33014, 114.215999, 0.78, 118],
  ["大石磨", "Crest Hill", 183, "nt-north", "", "", "北區", "North District", "大石磨", "https://zh.wikipedia.org/wiki/%E5%A4%A7%E7%9F%B3%E7%A3%A8", 22.52212, 114.10664, "料壆村(南)公廁", "Liu Pok Tsuen (South) Public Toilet", 585, "料壆路登山口", "Trailhead at Liu Pok Road", 22.52412, 114.100955, 1.49, 45],
  ["沈雲山", "Shun Wun Shan", 177, "kowloon", "", "", "觀塘區", "Kwun Tong District", "沈雲山", "https://zh.wikipedia.org/wiki/%E6%B2%88%E9%9B%B2%E5%B1%B1", 22.324223, 114.223135, "振華道公廁", "Chun Wah Road Public Toilet", 366, "樂雅苑巴士站", "Lok Nga Court Bus Stop", 22.322673, 114.220982, 1.7, 66],
  ["細山", "Sai Shan", 169, "nt-west", "", "", "葵青區", "Kwai Tsing District", "細山", "https://zh.wikipedia.org/wiki/%E7%B4%B0%E5%B1%B1", 22.3464, 114.103135, "", "", 306, "青芊街登山口", "Trailhead at Tsing Chin Street", 22.348548, 114.104259, 1.12, 62],
  ["沙田嶺", "Sha Tin Heights", 160, "nt-central", "", "", "沙田區", "Sha Tin District", "沙田嶺", "https://zh.wikipedia.org/wiki/%E6%B2%99%E7%94%B0%E5%B6%BA", 22.367305, 114.167026, "", "", 571, "沙田嶺路登山口", "Trailhead at Sha Tin Heights Road", 22.368797, 114.168331, 0.51, 134],
  ["大嶺", "大嶺", 152, "nt-north", "船灣", "Plover Cove", "北區", "North District", "大嶺", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.507205, 114.332275, "", "", 4693, "船灣淡水湖郊遊徑登山口", "Trailhead at Plover Cove Reservoir Country Trail", 22.460687, 114.260857, 28.18, 15],
  ["小欖山", "Siu Lam Hill", 141, "nt-west", "", "", "屯門區", "Tuen Mun District", "小欖山", "https://zh.wikipedia.org/wiki/%E5%B0%8F%E6%AC%96%E5%B1%B1", 22.368668, 114.018865, "大欖涌村公廁", "Tai Lam Chung Tsuen Public Toilet", 501, "小欖精神病治療中心巴士站", "Siu Lam Psychiatric Centre Bus Stop", 22.366589, 114.016501, 0.84, 74],
  ["壽臣山", "Shouson Hill", 140, "hk-island", "", "", "南區", "Southern District", "壽臣山", "https://zh.wikipedia.org/wiki/%E5%A3%BD%E8%87%A3%E5%B1%B1", 22.24763, 114.181982, "", "", 512, "深水灣道登山口", "Trailhead at Deep Water Bay Road", 22.247764, 114.184071, 0.49, 85],
  ["斧山", "Hammer Hill", 140, "kowloon", "", "", "黃大仙區", "Wong Tai Sin District", "斧山", "https://zh.wikipedia.org/wiki/%E6%96%A7%E5%B1%B1", 22.339038, 114.210477, "", "", 237, "平定道登山口", "Trailhead at Ping Ting Road", 22.340041, 114.207906, 0.85, 44],
  ["崇基山", "Chung Chi Shan", 140, "nt-central", "", "", "沙田區", "Sha Tin District", "崇基山", "https://zh.wikipedia.org/wiki/%E5%B4%87%E5%9F%BA%E5%B1%B1", 22.420739, 114.208633, "", "", 484, "新亞路登山口", "Trailhead at New Asia Road", 22.420593, 114.208252, 0.57, 132],
  ["飛機峒", "飛機峒", 135, "nt-west", "", "", "屯門區", "Tuen Mun District", "飛機峒", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.406571, 113.905893, "龍鼓灘公廁", "Lung Kwu Tan Public Toilet", 2290, "上灘新村附近登山口", "Trailhead near Sheung Tan San Tsuen", 22.405122, 113.911642, 1.59, 7],
  ["道風山", "Tao Fung Shan", 130, "nt-central", "", "", "沙田區", "Sha Tin District", "道風山", "https://zh.wikipedia.org/wiki/%E9%81%93%E9%A2%A8%E5%B1%B1", 22.383751, 114.183231, "田寮村公廁", "Tin Liu Village Public Toilet", 287, "道風山路登山口", "Trailhead at To Fung Shan Road", 22.380977, 114.184089, 0.86, 56],
  ["長牌墩", "長牌墩", 125, "nt-north", "船灣", "Plover Cove", "大埔區", "Tai Po District", "長牌墩", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.469723, 114.264776, "Tl3公廁", "Tl3 Public Toilet", 2380, "船灣淡水湖郊遊徑登山口", "Trailhead at Plover Cove Reservoir Country Trail", 22.460687, 114.260857, 2.94, 15],
  ["雞公嶺", "雞公嶺", 125, "nt-north", "船灣（擴建部份）", "Plover Cove (Extension)", "北區", "North District", "雞公嶺", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.547794, 114.302257, "吉澳西澳公廁", "Kat O Sai O Public Toilet", 1158, "吉澳碼頭", "Kat O Pier", 22.550088, 114.289953, 3.14, 0],
  ["髻山", "Kai Shan", 121, "nt-west", "", "", "元朗區", "Yuen Long District", "髻山", "https://zh.wikipedia.org/wiki/%E9%AB%BB%E5%B1%B1", 22.458538, 114.016085, "盛屋村公廁", "Shing Uk Tsuen Public Toilet", 602, "福順街登山口", "Trailhead at Fuk Shun Street", 22.462684, 114.01725, 1.17, 15],
  ["菠蘿山", "Por Lo Shan", 120, "nt-west", "", "", "屯門區", "Tuen Mun District", "菠蘿山", "https://zh.wikipedia.org/wiki/%E8%8F%A0%E8%98%BF%E5%B1%B1", 22.400367, 113.96305, "", "", 414, "石排頭路登山口", "Trailhead at Shek Pai Tau Road", 22.400892, 113.967578, 1.28, 29],
  ["紅燈山", "紅燈山", 108, "kowloon", "", "", "九龍城區", "Kowloon City District", "紅燈山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.315775, 114.184042, "", "", 202, "常樂街登山口", "Trailhead at Sheung Lok Street", 22.317404, 114.182959, 0.97, 66],
  ["採石山", "Quarry Hill, Hong Kong", 107, "kowloon", "", "", "九龍城區", "Kowloon City District", "採石山", "https://zh.wikipedia.org/wiki/%E6%8E%A1%E7%9F%B3%E5%B1%B1", 22.315775, 114.184042, "", "", 202, "常樂街登山口", "Trailhead at Sheung Lok Street", 22.317404, 114.182959, 0.97, 66],
  ["格仔山", "Checkerboard Hill", 98, "kowloon", "", "", "九龍城區", "Kowloon City District", "格仔山", "https://zh.wikipedia.org/wiki/%E6%A0%BC%E4%BB%94%E5%B1%B1", 22.335691, 114.184279, "", "", 165, "富安街登山口", "Trailhead at Fu On Street", 22.337377, 114.185528, 0.58, 67],
  ["白虎山", "Pak Fu Shan", 98, "nt-north", "", "", "北區", "North District", "白虎山", "https://zh.wikipedia.org/wiki/%E7%99%BD%E8%99%8E%E5%B1%B1", 22.557864, 114.161057, "香園圍公廁", "Heung Yuen Wai Public Toilet", 504, "蓮麻坑路登山口", "Trailhead at Lin Ma Hang Road", 22.554333, 114.159284, 0.96, 18],
  ["鱷魚山", "Crocodile Hill", 96, "kowloon", "", "", "觀塘區", "Kwun Tong District", "鱷魚山", "https://zh.wikipedia.org/wiki/%E9%B1%B7%E9%AD%9A%E5%B1%B1", 22.318851, 114.220101, "", "", 161, "功樂道登山口", "Trailhead at Kung Lok Road", 22.316651, 114.221093, 0.63, 53],
  ["手指山", "Finger Hill", 95, "islands", "", "", "離島區", "Islands District", "手指山", "https://zh.wikipedia.org/wiki/%E6%89%8B%E6%8C%87%E5%B1%B1", 22.283801, 114.044076, "圍仔街公廁", "Wai Tsai Street Public Toilet", 396, "聖家路登山口", "Trailhead at Shing Ka Road", 22.281873, 114.039711, 1.09, 17],
  ["黃麻地", "Wong Shek", 90, "nt-north", "西貢東", "Sai Kung East", "大埔區", "Tai Po District", "黃麻地", "https://zh.wikipedia.org/wiki/%E9%BB%83%E9%BA%BB%E5%9C%B0", 22.432328, 114.335444, "", "", 241, "北潭路登山口", "Trailhead at Pak Tam Road", 22.436728, 114.333942, 1.17, 28],
  ["喃嘸山", "Garden Hill", 90, "kowloon", "", "", "深水埗區", "Sham Shui Po District", "喃嘸山", "https://zh.wikipedia.org/wiki/%E5%96%83%E5%98%B8%E5%B1%B1", 22.335808, 114.163862, "", "", 177, "大埔道登山口", "Trailhead at Tai Po Road", 22.335192, 114.162679, 0.56, 23],
  ["老龍坑山", "Lo Lung Hang Hill", 88, "kowloon", "", "", "九龍城區", "Kowloon City District", "老龍坑山", "https://zh.wikipedia.org/wiki/%E8%80%81%E9%BE%8D%E5%9D%91%E5%B1%B1", 22.310513, 114.180596, "", "", 57, "忠義街登山口", "Trailhead at Chung Yee Street", 22.311414, 114.180177, 0.56, 49],
  ["十二號山", "No. 12 Hill", 84, "kowloon", "", "", "九龍城區", "Kowloon City District", "十二號山", "https://zh.wikipedia.org/wiki/%E5%8D%81%E4%BA%8C%E8%99%9F%E5%B1%B1", 22.310513, 114.180596, "", "", 57, "忠義街登山口", "Trailhead at Chung Yee Street", 22.311414, 114.180177, 0.56, 49],
  ["白泥山", "白泥山", 81, "kowloon", "", "", "觀塘區", "Kwun Tong District", "白泥山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.304741, 114.232146, "", "", 135, "藍田站", "Lam Tin Station", 22.305367, 114.234261, 2.03, 61],
  ["鑽石山", "Diamond Hill", 80, "kowloon", "", "", "黃大仙區", "Wong Tai Sin District", "鑽石山", "https://zh.wikipedia.org/wiki/%E9%91%BD%E7%9F%B3%E5%B1%B1", 22.342654, 114.205892, "", "", 238, "蒲崗村道登山口", "Trailhead at Po Kong Village Road", 22.342645, 114.207963, 0.58, 76],
  ["窩仔山", "Woh Chai Shan", 79, "kowloon", "", "", "深水埗區", "Sham Shui Po District", "窩仔山", "https://zh.wikipedia.org/wiki/%E7%AA%A9%E4%BB%94%E5%B1%B1", 22.329933, 114.168693, "巴域街主教山晨運徑公廁", "Mission Hill Morning Walk, Berwick Street Public Toilet", 160, "巴域街登山口", "Trailhead at Berwick Street", 22.330183, 114.16728, 0.57, 27],
  ["觀景山", "Scenic Hill", 77, "lantau", "", "", "離島區", "Islands District", "觀景山", "https://zh.wikipedia.org/wiki/%E8%A7%80%E6%99%AF%E5%B1%B1", 22.294249, 113.935475, "東涌海濱長廊公廁", "Tung Chung Waterfront Promenade Public Toilet", 449, "觀景路登山口", "Trailhead at Scenic Road", 22.292182, 113.931853, 1.29, 11],
  ["白鶴山", "Pak Hok Shan", 77, "kowloon", "", "", "黃大仙區", "Wong Tai Sin District", "白鶴山", "https://zh.wikipedia.org/wiki/%E7%99%BD%E9%B6%B4%E5%B1%B1", 22.333661, 114.188986, "樂富公廁", "Lok Fu Public Toilet", 168, "聯合道登山口", "Trailhead at Junction Road", 22.334244, 114.187431, 0.59, 28],
  ["茘枝角山", "茘枝角山", 76, "kowloon", "", "", "深水埗區", "Sham Shui Po District", "茘枝角山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.338103, 114.143035, "", "", 104, "美荔道登山口", "Trailhead at Mei Lai Road", 22.33738, 114.14089, 0.74, 14],
  ["衙前山", "衙前山", 76, "nt-west", "", "", "元朗區", "Yuen Long District", "衙前山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.454267, 114.015602, "蝦尾新村公廁", "Ha Mei San Tsuen Public Toilet", 529, "蝦尾新村路登山口", "Trailhead at Ha Mei San Tsuen Road", 22.453701, 114.010685, 1.34, 10],
  ["虎山", "虎山", 75, "lantau", "", "", "離島區", "Islands District", "虎山", "https://zh.wikipedia.org/wiki/%E8%99%8E%E5%B1%B1_(%E9%A6%99%E6%B8%AF)", 22.258334, 113.855786, "", "", 205, "大澳道登山口", "Trailhead at Tai O Road", 22.252751, 113.862368, 2.65, 3],
  ["老鼠嶺", "老鼠嶺", 75, "nt-north", "", "", "北區", "North District", "老鼠嶺", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.537065, 114.139364, "週田(1)公廁", "Chow Tin(1) Public Toilet", 575, "蓮麻坑路登山口", "Trailhead at Lin Ma Hang Road", 22.540718, 114.137803, 1.59, 15],
  ["圓洲角", "Yuen Chau Kok", 71, "nt-central", "", "", "沙田區", "Sha Tin District", "圓洲角", "https://zh.wikipedia.org/wiki/%E5%9C%93%E6%B4%B2%E8%A7%92", 22.3833, 114.199, "", "", 223, "插桅杆街登山口", "Trailhead at Chap Wai Kon Street", 22.38098, 114.201439, 1.22, 4],
  ["茶果嶺", "Cha Kwo Ling", 70, "kowloon", "", "", "觀塘區", "Kwun Tong District", "茶果嶺", "https://zh.wikipedia.org/wiki/%E8%8C%B6%E6%9E%9C%E5%B6%BA", 22.303062, 114.228666, "茶果嶺道公廁及浴室", "Cha Kwo Ling Road Public Toilet cum Bathhouse", 262, "茶果嶺道登山口", "Trailhead at Cha Kwo Ling Road", 22.30287, 114.22711, 0.66, 10],
  ["昂船洲頂", "昂船洲頂", 68, "kowloon", "", "", "深水埗區", "Sham Shui Po District", "昂船洲頂", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.319762, 114.132238, "", "", 1760, "昂運路登山口", "Trailhead at Ngong Wan Road", 22.320241, 114.129965, 0.93, 7],
  ["信旗山", "信旗山", 65, "kowloon", "", "", "油尖旺區", "Yau Tsim Mong District", "信旗山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.311991, 114.172853, "", "", 174, "京士柏山道登山口", "Trailhead at King's Park Hill Road", 22.311256, 114.174986, 0.52, 43],
  ["山貝嶺", "山貝嶺", 64, "nt-west", "", "", "元朗區", "Yuen Long District", "山貝嶺", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.45, 114.036215, "十八鄉蔡屋村公廁", "Shap Pat Heung Choi Uk Tsuen Public Toilet", 241, "康業街登山口", "Trailhead at Hong Yip Street", 22.449523, 114.033126, 0.78, 3],
  ["大井山", "大井山", 62, "nt-west", "", "", "元朗區", "Yuen Long District", "大井山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.466978, 114.023128, "吳屋村公廁", "Ng Uk Tsuen Public Toilet", 369, "盛屋村巴士站", "Shing Uk Tsuen Bus Stop", 22.463944, 114.018328, 1.48, 9],
  ["禮頓山", "Leighton Hill", 60, "hk-island", "", "", "灣仔區", "Wan Chai District", "禮頓山", "https://zh.wikipedia.org/wiki/%E7%A6%AE%E9%A0%93%E5%B1%B1", 22.276001, 114.18438, "黃泥涌道公廁", "Wong Nai Chung Road Public Toilet", 220, "雲翠大廈巴士站", "Bonaventure House Bus Stop", 22.277452, 114.184679, 0.34, 42],
  ["亞公岩山", "亞公岩山", 54, "hk-island", "", "", "東區", "Eastern District", "亞公岩山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.282584, 114.235227, "", "", 197, "譚公廟道登山口", "Trailhead at Tam Kung Temple Road", 22.282908, 114.233092, 0.47, 28],
  ["豬黃嶺", "Chu Wong Ling", 52, "nt-west", "", "", "元朗區", "Yuen Long District", "豬黃嶺", "https://zh.wikipedia.org/wiki/%E8%B1%AC%E9%BB%83%E5%B6%BA", 22.456734, 114.02672, "福慶村公廁", "Fuk Hing Tsuen Public Toilet", 190, "東頭圍巴士站", "Tung Tau Wai Bus Stop", 22.453946, 114.028077, 0.74, 5],
  ["青洲頂", "青洲頂", 51, "nt-west", "", "", "葵青區", "Kwai Tsing District", "青洲頂", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.350292, 114.116914, "", "", 298, "葵泰路登山口", "Trailhead at Kwai Tai Road", 22.35115, 114.11729, 0.74, 6],
  ["鶴岩頂", "鶴岩頂", 48, "nt-north", "", "", "大埔區", "Tai Po District", "鶴岩頂", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.538521, 114.438457, "東坪洲(三)旱廁TP-86", "Tung Ping Chau Site III Aqua Privy", 356, "東平洲公眾碼頭", "Tung Ping Chau Public Pier", 22.544887, 114.433325, 2.85, 0],
  ["加多利山", "Kadoorie Hill", 47, "kowloon", "", "", "九龍城區", "Kowloon City District", "加多利山", "https://zh.wikipedia.org/wiki/%E5%8A%A0%E5%A4%9A%E5%88%A9%E5%B1%B1", 22.321752, 114.175416, "", "", 195, "布力架街登山口", "Trailhead at Braga Circuit", 22.323238, 114.176565, 0.58, 33],
  ["京士柏山", "King's Park Hill", 40, "kowloon", "", "", "油尖旺區", "Yau Tsim Mong District", "京士柏山", "https://zh.wikipedia.org/wiki/%E4%BA%AC%E5%A3%AB%E6%9F%8F%E5%B1%B1", 22.309447, 114.177213, "", "", 384, "L6 停車場", "L6 Carpark", 22.309765, 114.176553, 0.48, 33],
  ["何文田山", "何文田山", 40, "kowloon", "", "", "九龍城區", "Kowloon City District", "何文田山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.315702, 114.176079, "培正道公廁", "Pui Ching Road Public Toilet", 308, "公主道登山口", "Trailhead at Princess Margaret Road", 22.315994, 114.177615, 0.68, 48],
  ["嚤囉山", "嚤囉山", 38, "nt-west", "", "", "屯門區", "Tuen Mun District", "嚤囉山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.389522, 113.970141, "業旺路公廁", "Yip Wong Road Public Toilet", 147, "洪祥路登山口", "Trailhead at Hung Cheung Road", 22.39112, 113.971268, 0.7, 10],
  ["歐公山", "歐公山", 37, "nt-north", "", "", "大埔區", "Tai Po District", "歐公山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.547717, 114.428343, "東坪洲(一)旱廁TP-84", "Tung Ping Chau Site I Aqua Privy", 211, "東平洲公眾碼頭", "Tung Ping Chau Public Pier", 22.544887, 114.433325, 1.63, 0],
  ["訊號山", "Blackhead Point", 35, "kowloon", "", "", "油尖旺區", "Yau Tsim Mong District", "訊號山", "https://zh.wikipedia.org/wiki/%E8%A8%8A%E8%99%9F%E5%B1%B1", 22.296249, 114.174922, "", "", 42, "棉登徑登山口", "Trailhead at Minden Avenue", 22.29688, 114.174533, 0.59, 29],
  ["天文台山", "Observatory Hill, Hong Kong", 33, "kowloon", "", "", "油尖旺區", "Yau Tsim Mong District", "天文台山", "https://zh.wikipedia.org/wiki/%E5%A4%A9%E6%96%87%E5%8F%B0%E5%B1%B1", 22.301974, 114.174313, "金巴利道尿廁", "Kimberley Road Urinal Toilet", 123, "天文臺道登山口", "Trailhead at Observatory Road", 22.300859, 114.176171, 0.62, 18],
  ["白花嶺", "白花嶺", 31, "nt-west", "", "", "元朗區", "Yuen Long District", "白花嶺", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.446033, 114.014536, "永寧村公廁", "Wing Ning Tsuen Public Toilet", 330, "水邊圍交匯處登山口", "Trailhead at Shui Pin Wai Interchange", 22.444341, 114.016405, 0.77, 2],
  ["流浮山", "流浮山", 30, "nt-west", "", "", "元朗區", "Yuen Long District", "流浮山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.469728, 113.984362, "流浮山迴旋處公廁", "Lau Fau Shan Roundabout Public Toilet", 262, "山東街登山口", "Trailhead at Shan Tung Street", 22.46764, 113.984141, 0.5, 4],
  ["槍會山", "槍會山", 21, "kowloon", "", "", "油尖旺區", "Yau Tsim Mong District", "槍會山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.304317, 114.176759, "", "", 211, "漆咸圍登山口", "Trailhead at Chatham Court", 22.301571, 114.176416, 0.65, 26],
  ["童軍山", "童軍山", 20, "hk-island", "", "", "東區", "Eastern District", "童軍山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.265076, 114.23811, "寧富街公廁", "Ning Foo Street Public Toilet", 96, "怡順街登山口", "Trailhead at Yee Shun Street", 22.264526, 114.239852, 0.59, 23],
  ["天平山", "天平山", 19, "nt-north", "", "", "北區", "North District", "天平山", "https://zh.wikipedia.org/wiki/%E5%A4%A9%E5%B9%B3%E5%B1%B1_(%E9%A6%99%E6%B8%AF)", 22.50844, 114.13315, "石湖新村公廁", "Shek Wu San Tsuen Public Toilet", 300, "天平路登山口", "Trailhead at Tin Ping Road", 22.505822, 114.132027, 0.66, 11],
  ["牛角山", "牛角山", 16, "nt-west", "", "", "元朗區", "Yuen Long District", "牛角山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.522516, 114.089007, "馬草壟信義村(2)公廁", "Ma Tso Lung Shun Yee Tsuen (2) Public Toilet", 809, "邊界道路登山口", "Trailhead at Border Road", 22.519669, 114.087119, 0.95, 7],
  ["元洲仔頂", "元洲仔頂", 16, "nt-north", "", "", "大埔區", "Tai Po District", "元洲仔頂", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.445785, 114.178453, "元洲仔公園廁所", "Yuen Chau Tsai Park Toilet", 103, "元洲仔里登山口", "Trailhead at Island House Lane", 22.446181, 114.178541, 0.1, 6],
  ["大環山", "大環山", 15, "kowloon", "", "", "九龍城區", "Kowloon City District", "大環山", "https://zh.wikipedia.org/wiki/%E5%A4%A7%E7%92%B0%E5%B1%B1", 22.307588, 114.19081, "", "", 53, "戴亞街登山口", "Trailhead at Dyer Avenue", 22.306895, 114.189452, 0.54, 27],
  ["老鼠洲山", "老鼠洲山", 13, "nt-west", "", "", "屯門區", "Tuen Mun District", "老鼠洲山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.383033, 113.975588, "", "", 153, "海榮路登山口", "Trailhead at Hoi Wing Road", 22.382559, 113.975558, 0.52, 23],
  ["圓崗", "圓崗", 11, "nt-north", "", "", "大埔區", "Tai Po District", "圓崗", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.433047, 114.272455, "井頭碼頭旱廁SK-70", "Tseng Tau Pier Public Toilet", 362, "海映路登山口", "Trailhead at Hoi Ying Road", 22.427507, 114.26685, 1.77, 12],
  ["癩痢仔頂", "癩痢仔頂", 10, "sai-kung", "", "", "西貢區", "Sai Kung District", "癩痢仔頂", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.303804, 114.316799, "", "", 2126, "龍蝦灣路登山口", "Trailhead at Lung Ha Wan Road", 22.309087, 114.302409, 3.34, 15],
  ["洲尾墽", "洲尾墽", 10, "nt-north", "", "", "大埔區", "Tai Po District", "洲尾墽", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.432202, 114.271624, "井頭碼頭旱廁SK-70", "Tseng Tau Pier Public Toilet", 250, "海映路登山口", "Trailhead at Hoi Ying Road", 22.427507, 114.26685, 1.69, 12],
  ["烏石崗", "烏石崗", 10, "nt-west", "", "", "荃灣區", "Tsuen Wan District", "烏石崗", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.371178, 114.121099, "", "", 234, "城門道登山口", "Trailhead at Shing Mun Road", 22.371554, 114.122589, 0.5, 13],
  ["石山", "石山", 9, "nt-west", "", "", "元朗區", "Yuen Long District", "石山", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.499495, 114.040651, "白鶴州公廁", "Pak Hok Chau Public Toilet", 905, "担竿洲路登山口", "Trailhead at Tam Kon Chau Road", 22.495692, 114.048659, 2.26, 3],
  ["孖崗", "孖崗", 9, "nt-north", "", "", "大埔區", "Tai Po District", "孖崗", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.43286, 114.272131, "井頭碼頭旱廁SK-70", "Tseng Tau Pier Public Toilet", 323, "海映路登山口", "Trailhead at Hoi Ying Road", 22.427507, 114.26685, 1.69, 12],
  ["白角", "白角", 5, "nt-west", "", "", "屯門區", "Tuen Mun District", "白角", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.372591, 113.960419, "", "", 220, "美樂里登山口", "Trailhead at Mei Lok Lane", 22.372966, 113.96254, 0.51, 4],
  ["細崗", "細崗", 3, "nt-north", "", "", "大埔區", "Tai Po District", "細崗", "https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E5%B1%B1%E5%B3%B0", 22.432308, 114.271724, "井頭碼頭旱廁SK-70", "Tseng Tau Pier Public Toilet", 263, "海映路登山口", "Trailhead at Hoi Ying Road", 22.427507, 114.26685, 1.69, 12],
];

// Curated Hong Kong hiking route catalog.
// Lengths, typical durations, regions and endpoints follow the AFCD
// "Enjoy Hiking" (郊野樂行, hiking.gov.hk) route data, cross-checked against
// published trail summaries. Descriptions are short original summaries.






const REGIONS = [
  { key: "hk-island", zh: "港島區", en: "Hong Kong Island" },
  { key: "kowloon", zh: "九龍區", en: "Kowloon" },
  { key: "nt-central", zh: "新界中區", en: "Central New Territories" },
  { key: "nt-west", zh: "新界西區", en: "Western New Territories" },
  { key: "nt-north", zh: "新界北區", en: "Northern New Territories" },
  { key: "sai-kung", zh: "西貢區", en: "Sai Kung" },
  { key: "lantau", zh: "大嶼山區", en: "Lantau Island" },
  { key: "islands", zh: "離島區", en: "Outlying Islands" },
];

/** Nearest known public toilet to a route (FEHD + OpenStreetMap data,
 *  straight-line distance in metres; name empty when unnamed in source). */


/** A route counts as having a toilet when the nearest known public
 *  toilet is within this distance of its start, finish or summit. */
const TOILET_NEAR_M = 1000;

function hasToilet(route) {
  return route.toilet.distM <= TOILET_NEAR_M;
}

/** A round-trip route finishes back at its start point (peak routes go
 *  up to the summit and back down to the same trailhead; a few curated
 *  routes are loops back to the start). One-way routes finish at a
 *  different place from where they start. */
function isRoundTrip(route) {
  return (
    route.startCoord[0] === route.endCoord[0] &&
    route.startCoord[1] === route.endCoord[1]
  );
}

/** Flat-pace walking time for the Google Maps route, in minutes.
 *  Google Maps estimates walking at roughly 4.5–4.8 km/h with only a
 *  small slope adjustment, so its displayed time is much shorter than
 *  a hiking time that allows for ascent — both are shown, labelled. */
function mapsDurationMin(route) {
  return Math.max(1, Math.round((route.mapsDistanceKm / 4.5) * 60));
}



const CURATED_ROUTES = [
  {
    id: "dragons-back",
    startCoord: [22.226827, 114.23984],
    endCoord: [22.244284, 114.249531],
    waypointCoords: [[22.2357535, 114.2437798], [22.242949, 114.240909]],
    viaZh: "打爛埕頂山頂、雲枕山",
    viaEn: "Shek O Peak summit and Wan Cham Shan",
    mapsDistanceKm: 8.25,
    toilet: { near: "start", nameZh: "", nameEn: "", distM: 25 },
    featured: true,
    heightM: 284,
    nameZh: "龍脊（港島徑第八段）",
    nameEn: "Dragon's Back (Hong Kong Trail Section 8)",
    region: "hk-island",
    mountainZh: "打爛埕頂山",
    mountainEn: "Shek O Peak",
    startZh: "土地灣",
    startEn: "To Tei Wan",
    endZh: "大浪灣",
    endEn: "Big Wave Bay",
    durationMin: 165,
    distanceKm: 8.5,
    difficulty: "moderate",
    descZh: "沿連綿山脊走過打爛埕頂山，俯瞰石澳、大潭灣與南海，最後落到大浪灣沙灘。曾獲選為亞洲最佳市區遠足徑。",
    descEn: "An open coastal ridge over Shek O Peak with views of Shek O, Tai Tam Bay and the South China Sea, finishing at the beach at Big Wave Bay.",
    image: "assets/images/dragons-back.jpg",
    imageAltZh: "龍脊山徑望向石澳海灣",
    imageAltEn: "Dragon's Back ridge trail above Shek O",
    sourceUrl:
      "https://www.hiking.gov.hk/trail/info/id/QVVxLzJWeGxNUndtYUNXY2VpK3QxUT09/map_type/1",
  },
  {
    id: "peak-circuit",
    startCoord: [22.271123, 114.150141],
    endCoord: [22.263758, 114.135911],
    waypointCoords: [
      [22.2782823, 114.1466081],
      [22.2736438, 114.1328563],
      [22.2652061, 114.1372437],
    ],
    viaZh: "盧吉道、龍虎山觀景台、薄扶林水塘",
    viaEn: "Lugard Road, Lung Fu Shan Viewing Point and Pok Fu Lam Reservoir",
    mapsDistanceKm: 4.7,
    toilet: { near: "start", nameZh: "凌霄閣公廁", nameEn: "Peak Tower Public Toilet", distM: 65 },
    featured: true,
    heightM: 552,
    nameZh: "山頂環迴步行徑（港島徑第一段）",
    nameEn: "The Peak Circuit (Hong Kong Trail Section 1)",
    region: "hk-island",
    mountainZh: "太平山",
    mountainEn: "Victoria Peak",
    startZh: "山頂",
    startEn: "The Peak",
    endZh: "薄扶林水塘道",
    endEn: "Pok Fu Lam Reservoir Road",
    durationMin: 135,
    distanceKm: 7,
    difficulty: "moderate",
    descZh: "先走盧吉道，維港景色在腳下展開，再經夏力道落薄扶林水塘，林蔭與海景兼備。",
    descEn: "Lugard Road first, with Victoria Harbour below, then down through the trees to Pok Fu Lam Reservoir.",
    image: "assets/images/victoria-peak.jpg",
    imageAltZh: "由盧吉道望向維多利亞港",
    imageAltEn: "Victoria Harbour seen from Lugard Road",
  },
  {
    id: "jardines-lookout",
    startCoord: [22.25742, 114.193182],
    endCoord: [22.26268, 114.214189],
    waypointCoords: [[22.266356, 114.1983331], [22.2676649, 114.2111196]],
    viaZh: "渣甸山頂、畢拿山頂",
    viaEn: "Jardine's Lookout and Mount Butler summits",
    mapsDistanceKm: 4.38,
    toilet: { near: "start", nameZh: "", nameEn: "", distM: 107 },
    featured: true,
    heightM: 433,
    nameZh: "渣甸山、畢拿山（港島徑第五段）",
    nameEn: "Jardine's Lookout & Mount Butler (Hong Kong Trail Section 5)",
    region: "hk-island",
    mountainZh: "渣甸山",
    mountainEn: "Jardine's Lookout",
    startZh: "黃泥涌峽",
    startEn: "Wong Nai Chung Gap",
    endZh: "柏架山道",
    endEn: "Mount Parker Road",
    durationMin: 120,
    distanceKm: 4,
    difficulty: "moderate",
    descZh: "短程連登兩座山峰，渣甸山與畢拿山頂可俯瞰跑馬地、維港與大潭水塘，城市就在腳下。",
    descEn: "Two summits in a short walk — Jardine's Lookout and Mount Butler look straight down on Happy Valley, the harbour and Tai Tam Reservoir.",
    image: "assets/images/jardine-s-lookout.jpg",
    imageAltZh: "渣甸山山徑望向港島東部",
    imageAltEn: "Trail view from Jardine's Lookout",
  },
  {
    id: "the-twins",
    startCoord: [22.224895, 114.209348],
    endCoord: [22.25663, 114.195193],
    waypointCoords: [[22.2306721, 114.205469], [22.2489675, 114.1999971]],
    viaZh: "孖崗山、紫羅蘭山頂",
    viaEn: "The Twins and Violet Hill summit",
    mapsDistanceKm: 5.36,
    toilet: { near: "end", nameZh: "", nameEn: "", distM: 64 },
    featured: true,
    heightM: 386,
    nameZh: "孖崗山、紫羅蘭山（衞奕信徑第一段）",
    nameEn: "The Twins & Violet Hill (Wilson Trail Section 1)",
    region: "hk-island",
    mountainZh: "孖崗山",
    mountainEn: "The Twins",
    startZh: "赤柱峽道",
    startEn: "Stanley Gap Road",
    endZh: "黃泥涌水塘",
    endEn: "Wong Nai Chung Reservoir",
    durationMin: 165,
    distanceKm: 4.8,
    difficulty: "hard",
    descZh: "起步即要攀過孖崗山過千級石階，再登紫羅蘭山；回望赤柱、聖士提反灣與鶴咀半島，景色是爬坡的回禮。",
    descEn: "Over a thousand steps up The Twins, then Violet Hill — with Stanley, St Stephen's Bay and the Cape D'Aguilar Peninsula as the reward.",
    image: "assets/images/the-twins.webp",
    imageAltZh: "孖崗山石階望向赤柱",
    imageAltEn: "Stone steps on The Twins above Stanley",
    sourceUrl:
      "https://www.hiking.gov.hk/trail/info/id/TCtocVVTL1JuMXpaQVBSOFBYYzRSUT09/map_type/1",
  },
  {
    id: "violet-hill",
    startCoord: [22.25663, 114.195193],
    endCoord: [22.25663, 114.195193],
    waypointCoords: [[22.248968, 114.2]],
    viaZh: "紫羅蘭山頂",
    viaEn: "Violet Hill summit",
    mapsDistanceKm: 3.08,
    toilet: { near: "start", nameZh: "", nameEn: "", distM: 64 },
    featured: true,
    loop: true,
    heightM: 433,
    nameZh: "大潭郊遊徑（紫羅蘭山）",
    nameEn: "Tai Tam Country Trail (Violet Hill)",
    region: "hk-island",
    mountainZh: "紫羅蘭山",
    mountainEn: "Violet Hill",
    startZh: "黃泥涌水塘公園",
    startEn: "Wong Nai Chung Reservoir Park",
    endZh: "黃泥涌水塘公園",
    endEn: "Wong Nai Chung Reservoir Park",
    durationMin: 90,
    distanceKm: 2.6,
    difficulty: "moderate",
    descZh: "短而陡的環線登上紫羅蘭山，一邊是大潭水塘，一邊是淺水灣與赤柱，適合半日快行。",
    descEn: "A short, steep loop over Violet Hill, with Tai Tam Reservoir on one side and Repulse Bay and Stanley on the other.",
    image: "assets/images/violet-hill.jpg",
    imageAltZh: "紫羅蘭山望向大潭水塘",
    imageAltEn: "Tai Tam Reservoir from Violet Hill",
  },
  {
    id: "pottinger-peak",
    startCoord: [22.255875, 114.240425],
    endCoord: [22.257082, 114.232653],
    waypointCoords: [[22.2554705, 114.2465926]],
    viaZh: "砵甸乍山頂",
    viaEn: "Pottinger Peak summit",
    mapsDistanceKm: 2.67,
    toilet: { near: "end", nameZh: "", nameEn: "", distM: 238 },
    featured: true,
    heightM: 312,
    nameZh: "砵甸乍山郊遊徑",
    nameEn: "Pottinger Peak Country Trail",
    region: "hk-island",
    mountainZh: "砵甸乍山",
    mountainEn: "Pottinger Peak",
    startZh: "石澳馬塘坳",
    startEn: "Ma Tong Au, Shek O",
    endZh: "歌連臣角道",
    endEn: "Cape Collinson Road",
    durationMin: 90,
    distanceKm: 1.9,
    difficulty: "moderate",
    descZh: "大浪灣上方的小山徑，沿途望盡石澳與東龍島，行完可以落大浪灣游水。",
    descEn: "A short walk above Big Wave Bay with views over Shek O and Tung Lung Chau — good before a swim.",
    image: "assets/images/pottinger-peak.jpg",
    imageAltZh: "砵甸乍山望向石澳海岸",
    imageAltEn: "Shek O coast from Pottinger Peak",
  },
  {
    id: "aberdeen-reservoirs",
    startCoord: [22.251435, 114.15745],
    endCoord: [22.267571, 114.169734],
    mapsDistanceKm: 2.87,
    toilet: { near: "end", nameZh: "", nameEn: "", distM: 97 },
    featured: true,
    nameZh: "香港仔畔塘徑",
    nameEn: "Aberdeen Reservoirs Walk",
    region: "hk-island",
    mountainZh: "香港仔水塘",
    mountainEn: "Aberdeen Reservoirs",
    startZh: "香港仔郊野公園入口（漁光邨）",
    startEn: "Aberdeen Country Park entrance (Yue Kwong Chuen)",
    endZh: "灣仔峽",
    endEn: "Wan Chai Gap",
    durationMin: 60,
    distanceKm: 2.5,
    difficulty: "easy",
    descZh: "林蔭濃密的畔塘徑，途經香港仔上、下水塘，沿途有二戰遺跡，輕鬆易行。",
    descEn: "A shaded reservoir-side path past the upper and lower Aberdeen reservoirs, with wartime relics along the way.",
    image: "assets/images/aberdeen-reservoirs.jpg",
    imageAltZh: "香港仔水塘與青山",
    imageAltEn: "Aberdeen Reservoir and green hills",
  },
  {
    id: "lion-rock",
    startCoord: [22.357722, 114.217859],
    endCoord: [22.354328, 114.157937],
    waypointCoords: [[22.3530064, 114.1871656], [22.349754, 114.17039]],
    viaZh: "獅子山頂、筆架山",
    viaEn: "Lion Rock summit and Beacon Hill",
    mapsDistanceKm: 8.36,
    toilet: { near: "end", nameZh: "", nameEn: "", distM: 202 },
    featured: true,
    heightM: 495,
    nameZh: "獅子山（麥理浩徑第五段）",
    nameEn: "Lion Rock (MacLehose Trail Section 5)",
    region: "kowloon",
    mountainZh: "獅子山",
    mountainEn: "Lion Rock",
    startZh: "大老山",
    startEn: "Tate's Cairn",
    endZh: "大埔公路",
    endEn: "Tai Po Road",
    durationMin: 225,
    distanceKm: 10.6,
    difficulty: "hard",
    descZh: "走過九龍上空的山脊，登獅子山頭俯瞰整個九龍與港島，尾段近金山有馬騮出沒，勿餵食。",
    descEn: "The ridge Kowloon looks up at: Lion Rock's summit views over the whole city, with macaques near the Tai Po Road end — don't feed them.",
    image: "assets/images/lion-rock.jpg",
    imageAltZh: "獅子山頂望向九龍市區",
    imageAltEn: "Lion Rock summit above Kowloon",
  },
  {
    id: "wilson-5",
    startCoord: [22.35569, 114.19939],
    endCoord: [22.354328, 114.157937],
    waypointCoords: [[22.356593, 114.194397], [22.349754, 114.17039]],
    viaZh: "雞胸山、筆架山",
    viaEn: "Unicorn Ridge and Beacon Hill",
    mapsDistanceKm: 6.11,
    toilet: { near: "start", nameZh: "十二笏村公廁", nameEn: "Shap Yi Wat Village Public Toilet", distM: 10 },
    featured: true,
    heightM: 488,
    nameZh: "沙田坳至大埔公路（衞奕信徑第五段）",
    nameEn: "Sha Tin Pass to Tai Po Road (Wilson Trail Section 5)",
    region: "kowloon",
    mountainZh: "慈雲山",
    mountainEn: "Tsz Wan Shan",
    startZh: "沙田坳",
    startEn: "Sha Tin Pass",
    endZh: "大埔公路（九龍水塘）",
    endEn: "Tai Po Road (Kowloon Reservoir)",
    durationMin: 150,
    distanceKm: 7.4,
    difficulty: "moderate",
    descZh: "沿九龍北邊的山脊西行，途經慈雲山、雞胸山一帶，俯瞰九龍市區，最後落九龍水塘。",
    descEn: "West along the ridge north of Kowloon past Tsz Wan Shan, city views all the way, finishing at Kowloon Reservoir.",
  },
  {
    id: "maclehose-4",
    startCoord: [22.412532, 114.272627],
    endCoord: [22.357722, 114.217859],
    waypointCoords: [[22.402804, 114.254354], [22.396764, 114.252831], [22.396093, 114.249048]],
    viaZh: "彎曲山、大金鐘、昂坪",
    viaEn: "Wan Kuk Shan, Pyramid Hill and Ngong Ping",
    mapsDistanceKm: 12.24,
    toilet: { near: "start", nameZh: "企嶺下老圍公廁", nameEn: "Kei Ling Ha Lo Wai Public Toilet", distM: 285 },
    featured: true,
    heightM: 702,
    nameZh: "馬鞍山山脊（麥理浩徑第四段）",
    nameEn: "Ma On Shan Ridge (MacLehose Trail Section 4)",
    region: "nt-central",
    mountainZh: "馬鞍山",
    mountainEn: "Ma On Shan",
    startZh: "企嶺下",
    startEn: "Kei Ling Ha",
    endZh: "大老山",
    endEn: "Tate's Cairn",
    durationMin: 315,
    distanceKm: 12.7,
    difficulty: "hard",
    descZh: "全日長線：在馬鞍山峭壁下走過昂坪草原與彎曲山山脊，西貢海與沙田景色左右展開。",
    descEn: "A long day under the Ma On Shan cliffs, over the Ngong Ping grassland and the MacLehose ridge, with Sai Kung and Sha Tin on either side.",
    image: "assets/images/ma-on-shan.jpg",
    imageAltZh: "馬鞍山昂坪草原與滑翔傘",
    imageAltEn: "Ngong Ping plateau on Ma On Shan with a paraglider",
  },
  {
    id: "ma-on-shan-country",
    startCoord: [22.408534, 114.236836],
    endCoord: [22.408534, 114.236836],
    waypointCoords: [[22.396093, 114.249048]],
    viaZh: "馬鞍山昂坪",
    viaEn: "Ngong Ping plateau, Ma On Shan",
    mapsDistanceKm: 4.58,
    toilet: { near: "start", nameZh: "", nameEn: "", distM: 77 },
    featured: true,
    heightM: 702,
    nameZh: "馬鞍山郊遊徑（昂坪來回）",
    nameEn: "Ma On Shan Country Trail (Ngong Ping return)",
    region: "nt-central",
    mountainZh: "馬鞍山",
    mountainEn: "Ma On Shan",
    startZh: "馬鞍山燒烤場",
    startEn: "Ma On Shan Barbecue Site",
    endZh: "馬鞍山燒烤場",
    endEn: "Ma On Shan Barbecue Site",
    durationMin: 105,
    distanceKm: 4.6,
    difficulty: "moderate",
    descZh: "由燒烤場上昂坪高原，草原開揚，常有滑翔傘在頭頂盤旋，望盡西貢海；之後落山返燒烤場完結。",
    descEn: "Up from the barbecue site to the Ngong Ping plateau — open grassland, paragliders overhead and Sai Kung seas below — then back down to the start.",
  },
  {
    id: "tai-mo-shan",
    startCoord: [22.412064, 114.158211],
    endCoord: [22.421288, 114.111478],
    waypointCoords: [[22.4101175, 114.124595]],
    viaZh: "大帽山頂",
    viaEn: "Tai Mo Shan summit",
    mapsDistanceKm: 8.49,
    toilet: { near: "start", nameZh: "", nameEn: "", distM: 7 },
    featured: true,
    heightM: 957,
    nameZh: "大帽山（麥理浩徑第八段）",
    nameEn: "Tai Mo Shan (MacLehose Trail Section 8)",
    region: "nt-west",
    mountainZh: "大帽山",
    mountainEn: "Tai Mo Shan",
    startZh: "鉛鑛坳",
    startEn: "Lead Mine Pass",
    endZh: "荃錦公路",
    endEn: "Route Twisk",
    durationMin: 240,
    distanceKm: 9.7,
    difficulty: "hard",
    descZh: "登上全港最高峰大帽山（957米），山頂常在雲霧之中，氣溫比市區低，冬天偶有結霜。",
    descEn: "Over Hong Kong's highest mountain (957 m), often in cloud and cooler than the city all year.",
    image: "assets/images/tai-mo-shan.jpg",
    imageAltZh: "大帽山雲海與山路",
    imageAltEn: "Sea of cloud below Tai Mo Shan",
  },
  {
    id: "shing-mun",
    startCoord: [22.384551, 114.144078],
    endCoord: [22.384551, 114.144078],
    waypointCoords: [[22.386991, 114.150075]],
    viaZh: "城門水塘白千層",
    viaEn: "Paperbark trees, Shing Mun Reservoir",
    mapsDistanceKm: 7.67,
    toilet: { near: "start", nameZh: "城門小食亭廁所", nameEn: "Shing Mun Kiosk Toilet", distM: 66 },
    featured: true,
    loop: true,
    nameZh: "城門水塘環塘徑",
    nameEn: "Shing Mun Reservoir Walk",
    region: "nt-west",
    mountainZh: "城門水塘",
    mountainEn: "Shing Mun Reservoir",
    startZh: "菠蘿壩",
    startEn: "Pineapple Dam",
    endZh: "菠蘿壩",
    endEn: "Pineapple Dam",
    durationMin: 180,
    distanceKm: 8.5,
    difficulty: "easy",
    descZh: "環繞城門水塘一周的林蔭環線，以白千層樹林聞名，路況平坦，留意馬騮，收好食物。",
    descEn: "A shaded loop around Shing Mun Reservoir, famous for its paperbark trees. Mostly flat — mind the monkeys and keep food packed away.",
    image: "assets/images/shing-mun-reservoir.jpg",
    imageAltZh: "城門水塘白千層倒影",
    imageAltEn: "Paperbark trees reflected in Shing Mun Reservoir",
  },
  {
    id: "pat-sin-leng",
    startCoord: [22.472274, 114.23287],
    endCoord: [22.50323, 114.237051],
    mapsDistanceKm: 4.58,
    toilet: { near: "start", nameZh: "大美督公廁", nameEn: "Tai Mei Tuk Public Toilet", distM: 71 },
    featured: true,
    nameZh: "八仙嶺自然教育徑",
    nameEn: "Pat Sin Leng Nature Trail",
    region: "nt-north",
    mountainZh: "八仙嶺",
    mountainEn: "Pat Sin Leng",
    startZh: "大美督管理站",
    startEn: "Tai Mei Tuk Management Station",
    endZh: "新娘潭",
    endEn: "Bride's Pool",
    durationMin: 150,
    distanceKm: 4.4,
    difficulty: "moderate",
    descZh: "八仙嶺較易行的一面，沿途俯瞰船灣淡水湖，設有觀賞點介紹動植物與地質。",
    descEn: "The gentler side of the Pat Sin Leng range above Plover Cove Reservoir, with nature interpretation points along the way.",
    image: "assets/images/pat-sin-leng.jpg",
    imageAltZh: "八仙嶺望向船灣淡水湖",
    imageAltEn: "Plover Cove Reservoir from Pat Sin Leng",
  },
  {
    id: "maclehose-1",
    startCoord: [22.397332, 114.319029],
    endCoord: [22.375697, 114.375148],
    waypointCoords: [[22.361976, 114.3715347]],
    viaZh: "萬宜水庫東壩",
    viaEn: "High Island Reservoir East Dam",
    mapsDistanceKm: 11.45,
    toilet: { near: "start", nameZh: "", nameEn: "", distM: 26 },
    featured: true,
    nameZh: "萬宜水庫（麥理浩徑第一段）",
    nameEn: "High Island Reservoir (MacLehose Trail Section 1)",
    region: "sai-kung",
    mountainZh: "萬宜水庫",
    mountainEn: "High Island Reservoir",
    startZh: "北潭涌",
    startEn: "Pak Tam Chung",
    endZh: "浪茄",
    endEn: "Long Ke",
    durationMin: 195,
    distanceKm: 10.6,
    difficulty: "moderate",
    descZh: "沿萬宜水庫邊的清靜車路前行，途經東壩與六角柱石，最後落到浪茄沙灘。",
    descEn: "Mostly on a quiet road around High Island Reservoir, past the East Dam and its hexagonal rock columns, ending at Long Ke beach.",
    image: "assets/images/high-island-reservoir.jpg",
    imageAltZh: "萬宜水庫東壩全景",
    imageAltEn: "High Island Reservoir East Dam panorama",
  },
  {
    id: "maclehose-2",
    startCoord: [22.375697, 114.375148],
    endCoord: [22.420002, 114.332782],
    waypointCoords: [[22.3990864, 114.3728451], [22.4092191, 114.3753998]],
    viaZh: "西灣、鹹田灣",
    viaEn: "Sai Wan and Ham Tin Wan",
    mapsDistanceKm: 13.54,
    toilet: { near: "start", nameZh: "", nameEn: "", distM: 145 },
    featured: true,
    heightM: 468,
    nameZh: "大浪灣四灘（麥理浩徑第二段）",
    nameEn: "Tai Long Wan Beaches (MacLehose Trail Section 2)",
    region: "sai-kung",
    mountainZh: "蚺蛇尖",
    mountainEn: "Sharp Peak",
    startZh: "浪茄",
    startEn: "Long Ke",
    endZh: "北潭凹",
    endEn: "Pak Tam Au",
    durationMin: 315,
    distanceKm: 13.5,
    difficulty: "hard",
    descZh: "在蚺蛇尖下走過西灣、鹹田灣等白沙海灣，是全港最美的海岸山徑之一，只適合體力佳的行山者。",
    descEn: "White-sand beaches at Sai Wan and Ham Tin Wan beneath Sharp Peak — among Hong Kong's finest coastal trails, for strong walkers.",
    image: "assets/images/sharp-peak.jpg",
    imageAltZh: "蚺蛇尖與大浪灣海灣",
    imageAltEn: "Sharp Peak above Tai Long Wan",
  },
  {
    id: "tai-long-wan-trail",
    startCoord: [22.394746, 114.360117],
    endCoord: [22.420002, 114.332782],
    waypointCoords: [[22.3990864, 114.3728451], [22.4092191, 114.3753998]],
    viaZh: "西灣、鹹田灣",
    viaEn: "Sai Wan and Ham Tin Wan",
    mapsDistanceKm: 10.51,
    toilet: { near: "start", nameZh: "", nameEn: "", distM: 39 },
    featured: true,
    nameZh: "大浪灣遠足徑",
    nameEn: "Tai Long Wan Hiking Trail",
    region: "sai-kung",
    mountainZh: "大浪灣",
    mountainEn: "Tai Long Wan",
    startZh: "西灣亭",
    startEn: "Sai Wan Pavilion",
    endZh: "北潭凹",
    endEn: "Pak Tam Au",
    durationMin: 240,
    distanceKm: 11.4,
    difficulty: "hard",
    descZh: "途經面向太平洋的西灣與鹹田灣，溪流、河口與幼沙碧海，腳下是億多年前的火山岩層。",
    descEn: "Past the Pacific-facing bays of Sai Wan and Ham Tin Wan — streams, estuaries and fine white sand over ancient volcanic rock layers.",
    image: "assets/images/tai-long-wan.jpg",
    imageAltZh: "大浪灣沙灘與碧海",
    imageAltEn: "Tai Long Wan beach and turquoise sea",
    sourceUrl:
      "https://www.hiking.gov.hk/trail/info/id/ckZZcXRjeHpwZzROc0FUN0xFTTJPdz09/map_type/1",
  },
  {
    id: "high-junk-peak",
    startCoord: [22.316756, 114.285481],
    endCoord: [22.27238, 114.291907],
    waypointCoords: [[22.2956381, 114.2859273]],
    viaZh: "釣魚翁頂",
    viaEn: "High Junk Peak summit",
    mapsDistanceKm: 6.47,
    toilet: { near: "end", nameZh: "大廟公廁", nameEn: "Tai Miu Public Toilet", distM: 272 },
    featured: true,
    heightM: 344,
    nameZh: "釣魚翁郊遊徑",
    nameEn: "High Junk Peak Country Trail",
    region: "sai-kung",
    mountainZh: "釣魚翁",
    mountainEn: "High Junk Peak",
    startZh: "五塊田",
    startEn: "Ng Fai Tin",
    endZh: "大廟坳",
    endEn: "Tai Miu Au",
    durationMin: 180,
    distanceKm: 6.5,
    difficulty: "moderate",
    descZh: "西貢三尖之一，山形尖峭，沿途望盡清水灣、布袋澳與將軍澳，登頂一段較陡。",
    descEn: "One of Sai Kung's three sharp peaks, with views over Clear Water Bay, Po Toi O and Tseung Kwan O; the summit push is steep.",
    image: "assets/images/high-junk-peak.jpg",
    imageAltZh: "釣魚翁尖峭山峰",
    imageAltEn: "The sharp summit of High Junk Peak",
  },
  {
    id: "sharp-island",
    startCoord: [22.367722, 114.287088],
    endCoord: [22.356228, 114.294421],
    mapsDistanceKm: 2.32,
    toilet: { near: "start", nameZh: "", nameEn: "", distM: 102 },
    featured: true,
    nameZh: "橋咀郊遊徑",
    nameEn: "Sharp Island Country Trail",
    region: "sai-kung",
    mountainZh: "橋咀洲",
    mountainEn: "Sharp Island",
    startZh: "橋咀碼頭",
    startEn: "Kiu Tsui Pier",
    endZh: "廈門灣",
    endEn: "Hap Mun Bay",
    durationMin: 60,
    distanceKm: 1.9,
    difficulty: "easy",
    descZh: "乘船到橋咀洲的輕鬆島徑，退潮時有連島沙洲通往橋頭洲，終點廈門灣可游水。",
    descEn: "An easy island walk reached by boat from Sai Kung, with a tidal tombolo to a second islet and a swim at Hap Mun Bay.",
    image: "assets/images/sharp-island.jpg",
    imageAltZh: "橋咀洲與廈門灣航拍",
    imageAltEn: "Sharp Island and Hap Mun Bay from above",
  },
  {
    id: "lung-ha-wan",
    startCoord: [22.289557, 114.299911],
    endCoord: [22.310074, 114.301003],
    waypointCoords: [[22.29769, 114.303373]],
    viaZh: "大嶺峒",
    viaEn: "Tai Leng Tung",
    mapsDistanceKm: 3.27,
    toilet: { near: "start", nameZh: "", nameEn: "", distM: 100 },
    featured: true,
    nameZh: "龍蝦灣郊遊徑",
    nameEn: "Lung Ha Wan Country Trail",
    region: "sai-kung",
    mountainZh: "龍蝦灣",
    mountainEn: "Lung Ha Wan",
    startZh: "大坑墩",
    startEn: "Tai Hang Tun",
    endZh: "龍蝦灣",
    endEn: "Lung Ha Wan",
    durationMin: 90,
    distanceKm: 2.5,
    difficulty: "moderate",
    descZh: "清水灣上方的短徑，大坑墩草地常有人放風箏，沿途望向龍蝦灣與果洲群島。",
    descEn: "An hour and a half above Clear Water Bay, where people fly kites at Tai Hang Tun, looking out to Lung Ha Wan and the Ninepin Islands.",
    image: "assets/images/lung-ha-wan.webp",
    imageAltZh: "龍蝦灣上空的風箏與海景",
    imageAltEn: "Kites over Lung Ha Wan, Clear Water Bay",
  },
  {
    id: "sunset-peak",
    startCoord: [22.254126, 113.98625],
    endCoord: [22.248147, 113.94322],
    waypointCoords: [[22.2573263, 113.9527271]],
    viaZh: "大東山頂",
    viaEn: "Sunset Peak summit",
    mapsDistanceKm: 6.89,
    toilet: { near: "end", nameZh: "", nameEn: "", distM: 23 },
    featured: true,
    heightM: 869,
    nameZh: "大東山（鳳凰徑第二段）",
    nameEn: "Sunset Peak (Lantau Trail Section 2)",
    region: "lantau",
    mountainZh: "大東山",
    mountainEn: "Sunset Peak",
    startZh: "南山",
    startEn: "Nam Shan",
    endZh: "伯公坳",
    endEn: "Pak Kung Au",
    durationMin: 195,
    distanceKm: 6.5,
    difficulty: "hard",
    descZh: "登上全港第三高的大東山（869米），山頂有舊石屋群，11月芒草漫山，是看日落的經典路線。",
    descEn: "Up Hong Kong's third-highest peak (869 m), past old stone cabins near the top; silver grass covers the slopes in November.",
    image: "assets/images/sunset-peak.webp",
    imageAltZh: "大東山芒草與日落",
    imageAltEn: "Silver grass on Sunset Peak at golden hour",
  },
  {
    id: "lantau-peak",
    startCoord: [22.248147, 113.94322],
    endCoord: [22.255308, 113.902659],
    waypointCoords: [[22.249297, 113.9199385]],
    viaZh: "鳳凰山頂",
    viaEn: "Lantau Peak summit",
    mapsDistanceKm: 5.58,
    toilet: { near: "start", nameZh: "", nameEn: "", distM: 23 },
    featured: true,
    heightM: 934,
    nameZh: "鳳凰山（鳳凰徑第三段）",
    nameEn: "Lantau Peak (Lantau Trail Section 3)",
    region: "lantau",
    mountainZh: "鳳凰山",
    mountainEn: "Lantau Peak",
    startZh: "伯公坳",
    startEn: "Pak Kung Au",
    endZh: "昂坪",
    endEn: "Ngong Ping",
    durationMin: 180,
    distanceKm: 4.5,
    difficulty: "hard",
    descZh: "陡峭登上全港第二高的鳳凰山（934米），是看日出的熱門山峰，下山直達昂坪天壇大佛。",
    descEn: "A steep climb to Hong Kong's second-highest peak (934 m), famous for sunrise, then down to the Big Buddha at Ngong Ping.",
    image: "assets/images/lantau-peak.webp",
    imageAltZh: "昂坪天壇大佛與鳳凰山",
    imageAltEn: "Tian Tan Buddha at Ngong Ping below Lantau Peak",
  },
  {
    id: "lantau-6-tai-o",
    startCoord: [22.232599, 113.867496],
    endCoord: [22.254152, 113.86362],
    mapsDistanceKm: 3.36,
    toilet: { near: "end", nameZh: "大澳太平街公廁", nameEn: "Tai Ping Street Public Toilet, Tai O", distM: 157 },
    featured: true,
    nameZh: "萬丈布至大澳（鳳凰徑第六段）",
    nameEn: "Man Cheung Po to Tai O (Lantau Trail Section 6)",
    region: "lantau",
    mountainZh: "大澳",
    mountainEn: "Tai O",
    startZh: "萬丈布",
    startEn: "Man Cheung Po",
    endZh: "大澳",
    endEn: "Tai O",
    durationMin: 45,
    distanceKm: 2.5,
    difficulty: "easy",
    descZh: "沿引水道輕鬆走到漁村大澳，看棚屋與鹽田遺跡，尾段食海鮮或豆腐花。",
    descEn: "An easy catchwater walk into the fishing village of Tai O — stilt houses, old salt pans, and seafood at the end.",
    image: "assets/images/tai-o.webp",
    imageAltZh: "大澳棚屋與水道",
    imageAltEn: "Stilt houses on the Tai O waterways",
  },
  {
    id: "lamma-family-walk",
    startCoord: [22.226333, 114.108803],
    endCoord: [22.20564, 114.130989],
    waypointCoords: [[22.2187272, 114.1197128]],
    viaZh: "洪聖爺灣",
    viaEn: "Hung Shing Yeh Beach",
    mapsDistanceKm: 4.82,
    toilet: { near: "start", nameZh: "", nameEn: "", distM: 10 },
    featured: true,
    nameZh: "南丫島家樂徑",
    nameEn: "Lamma Island Family Walk",
    region: "islands",
    mountainZh: "南丫島",
    mountainEn: "Lamma Island",
    startZh: "榕樹灣碼頭",
    startEn: "Yung Shue Wan Ferry Pier",
    endZh: "索罟灣碼頭",
    endEn: "Sok Kwu Wan Ferry Pier",
    durationMin: 105,
    distanceKm: 4.5,
    difficulty: "easy",
    descZh: "全程石屎路，由一個碼頭行到另一個，途經洪聖爺灣泳灘與觀景亭，終點索罟灣食海鮮。",
    descEn: "Paved from one ferry pier to the other, past Hung Shing Yeh Beach and lookout pavilions, with seafood at Sok Kwu Wan.",
    image: "assets/images/lamma-island.jpg",
    imageAltZh: "南丫島榕樹灣海港",
    imageAltEn: "Yung Shue Wan harbour, Lamma Island",
  },
];

// Peak-directory routes: one round-trip route per named Hong Kong peak
// from peaks.ts (230 peaks; the curated routes above cover the
// best-known ones). Each route starts at a fixed trailhead, goes up to
// the summit (a Google Maps waypoint) and finishes back down at the
// same trailhead — the finish is never the summit. Distance is the
// routed round-trip distance from peaks.ts; hiking time is estimated
// from that distance at a trail pace plus an ascent allowance
// (Naismith-style: 15 min/km + 10 min per 100 m of climb from the
// trailhead elevation to the summit), labelled as an estimate. The
// Google Maps walking time shown beside it uses a flat ~4.5 km/h
// pace over the same routed distance, so it lines up with the time
// Google Maps itself displays for the link. Coordinate endpoints
// always resolve in Google Maps — unlike name queries for obscure
// hills (e.g. 平山， 沈雲山） — and the origin is the route's own
// trailhead, not the user's current location.
const PEAK_ROUTES = PEAKS.map(
  (
    [
      nameZh, nameEn, heightM, region, parkZh, parkEn, districtZh, districtEn,
      key, sourceUrl, lat, lon, toiletNameZh, toiletNameEn, toiletDistM,
      startNameZh, startNameEn, startLat, startLon, routedDistKm, startElevM,
    ],
    i,
  ) => {
    // Round-trip climb: when the trailhead sits higher than the summit
    // (e.g. Tai Mo Shan Road starts), the climb is on the way back.
    const ascentM = Math.abs(heightM - startElevM);
    const durationMin = Math.max(
      15,
      Math.round((routedDistKm * 15 + ascentM / 10) / 5) * 5,
    );
    const difficulty =
      durationMin >= 180 || ascentM >= 500
        ? "hard"
        : durationMin <= 75 && ascentM < 250
          ? "easy"
          : "moderate";
    const whereZh = parkZh
      ? `${districtZh}、${parkZh}郊野公園範圍`
      : districtZh;
    const whereEn = parkEn
      ? `${districtEn}, in ${parkEn} Country Park`
      : districtEn;
    return {
      id: `peak-${i + 1}`,
      startCoord: [startLat, startLon] ,
      endCoord: [startLat, startLon] ,
      waypointCoords: [[lat, lon]] ,
      viaZh: `${nameZh}山頂`,
      viaEn: `${nameEn} summit`,
      mapsDistanceKm: routedDistKm,
      toilet: {
        near: "summit",
        nameZh: toiletNameZh,
        nameEn: toiletNameEn,
        distM: toiletDistM,
      },
      nameZh: `${nameZh}登山來回路線`,
      nameEn: `${nameEn} Summit Round Trip`,
      region: region,
      mountainZh: nameZh,
      mountainEn: nameEn,
      mountainKey: key,
      heightM,
      ascentM,
      startElevM,
      estimated: true,
      startZh: startNameZh,
      startEn: startNameEn,
      endZh: startNameZh,
      endEn: startNameEn,
      durationMin,
      distanceKm: routedDistKm,
      difficulty,
      descZh: `高 ${heightM} 米，位於${whereZh}。由${startNameZh}出發上${nameZh}山頂，再落山返${startNameZh}完結；Google Maps 路線經山頂來回。行山需時按來回距離同爬升估算，實際視乎路況。出發前請查漁護署「郊野樂行」及天氣警告，山頂無補給。`,
      descEn: `${heightM} m, in ${whereEn}. From ${startNameEn.replace(/^Trailhead (at|near) /, "")} up to the ${nameEn} summit and back down to the start; the Google Maps route goes via the summit both ways. Hiking time is estimated from the round-trip distance and climb and varies with conditions. Check AFCD Enjoy Hiking and weather warnings before you go — there are no supplies at the top.`,
      sourceUrl,
    };
  },
);

const ROUTES = [...CURATED_ROUTES, ...PEAK_ROUTES];

/** Number of distinct mountains/places in the mountain filter. */
const MOUNTAIN_COUNT = new Set(
  ROUTES.map((r) => r.mountainKey ?? r.mountainZh),
).size;

/**
 * Google Maps walking directions built from verified coordinates only,
 * always with an explicit origin: the route's own start point (trailhead
 * for peak routes), never the user's current location. The destination
 * is back down the mountain — for peak routes the same trailhead, with
 * the summit as a waypoint, so the route goes up and back down instead
 * of ending at the top. Curated routes carry summit/trail waypoints so
 * Google follows the hiking trail rather than shortcutting along roads
 * (which also made its displayed time far shorter than the trail time).
 * Coordinate endpoints always resolve — unlike invented place-name
 * queries, which Google could not find for hills such as 平山 and 沈雲山.
 */
function mapsUrl(route) {
  const origin = `${route.startCoord[0]},${route.startCoord[1]}`;
  const destination = `${route.endCoord[0]},${route.endCoord[1]}`;
  const waypoints = route.waypointCoords?.length
    ? `&waypoints=${route.waypointCoords
        .map(([lat, lon]) => `${lat},${lon}`)
        .join("|")}`
    : "";
  return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}${waypoints}&travelmode=walking`;
}

function regionLabel(key, lang) {
  const region = REGIONS.find((r) => r.key === key);
  if (!region) return key;
  return lang === "zh" ? region.zh : region.en;
}

const STR = {
  zh: {
    heroTitle: "今日去邊座山？",
    heroSub: `收錄 ${MOUNTAIN_COUNT} 座山峰同地點，每條路線都上到山頂或者途經地點，再落返山完結。按你有幾多行山時間、想去邊區、邊座山、咩難度，同埋想來回定單程，揀啱你嘅香港行山路線。`,
    minTime: "最少行山時間",
    maxTime: "最多行山時間",
    noLimit: "不限",
    region: "地區",
    allRegions: "全部地區",
    mountain: (n) => `山峰／地點（共 ${n} 座）`,
    allMountains: "全部山峰",
    count: "建議數量",
    all: "全部",
    toiletFilter: "廁所",
    toiletAll: "全部",
    toiletOnly: "有廁所先至顯示",
    toiletYes: "有廁所",
    toiletNo: "未有已知廁所",
    difficultyFilter: "難度",
    difficultyAll: "全部難度",
    roundTripFilter: "是否來回路線",
    roundTripAll: "全部",
    roundTripYes: "來回／環線（返起點）",
    roundTripNo: "單程（唔同終點）",
    roundTripBadge: "來回路線",
    loopBadge: "環線（返起點）",
    oneWayBadge: "單程路線",
    oneWayNote: (n) =>
      `單程路線共 ${n} 條，主要係精選長線路段；山峰路線全部係來回，落山返去登山口。`,
    shuffle: "換一批",
    results: (shown, total) =>
      total === 0
        ? "冇符合條件嘅路線，試下放寬時間、地區、難度或路線類型。"
        : `為你推介 ${shown} 條（共 ${total} 條符合）`,
    start: "起點",
    via: "途經",
    end: "終點",
    swap: "互換起點／終點",
    swapRestore: "還原起點／終點",
    swappedBadge: "已互換方向",
    swappedNote: "已互換起點同終點，Google Maps 路徑已同步反轉；簡介按原方向描述。",
    swappedRoundTripNote: "來回／環線路線嘅起點同終點係同一地點，互換後起終點不變，Google Maps 路徑亦相同。",
    hikingTime: "行山需時",
    trailDistance: "山徑距離",
    mapsTime: "Google Maps 步行",
    approx: "約",
    maps: "Google Maps 路線",
    save: "儲存",
    saved: "已儲存",
    source: "漁護署郊野樂行",
    sourcePeak: "山峰資料來源",
    est: "估計",
    height: (m) => `高 ${m} 米`,
    savedTitle: "我儲存嘅路線",
    savedEmpty: "未儲存任何路線。喺上面揀啱心水，撳「儲存」就會出現喺呢度。",
    remove: "移除",
    savedOn: (d) => `儲存於 ${d}`,
    difficulty: { easy: "易行", moderate: "普通", hard: "挑戰" },
    duration: (min) => {
      const h = Math.floor(min / 60);
      const m = min % 60;
      if (h === 0) return `${m} 分鐘`;
      return m === 0 ? `${h} 小時` : `${h} 小時 ${m} 分`;
    },
    distance: (km) => `${km} 公里`,
    footer:
      "每條路線都唔會喺山頂完結：山峰路線由登山口上山頂，再落返登山口；精選路線經山頂或者沿途地點，落到山腳、坳位、村落或者碼頭完結。「是否來回路線」篩選入面，來回／環線路線嘅終點會返去起點，唔使安排第二度嘅回程交通；單程路線嘅起點同終點唔同，出發前要預先諗定點樣由終點離開；每張路線卡都可以撳「互換起點／終點」反轉方向，Google Maps 路徑會同步反轉（途經點次序亦會掉轉），儲存清單同複製／下載嘅文字都會跟隨互換後嘅方向；來回／環線路線嘅起點同終點係同一地點，互換後起終點不變，Google Maps 路徑亦相同，卡上會註明。「難度」分易行、普通、挑戰三級：精選路線參考漁護署分級，山峰路線按估算行山需時同爬升分級（需時 3 小時或以上、或者爬升 500 米或以上屬挑戰；需時 75 分鐘或以下而且爬升少過 250 米屬易行；其餘屬普通），實際難度會受天氣同路況影響，量力而為。卡片有兩個時間：「行山需時」計埋爬升同山路路況（精選路線參考漁護署「郊野樂行」，山峰路線按來回距離同爬升估算並已標明），篩選時間亦係用呢個；「Google Maps 步行」係地圖用平路步速（約每小時 4.5 公里）計出嚟嘅時間，所以會短好多，同你撳入 Google Maps 見到嘅時間相若。山徑距離係漁護署路段長度（山峰路線係來回距離），地圖距離係 Google 路線實際行嘅路，量度方法唔同，而且地圖喺個別路段仍可能揀較短嘅路，所以兩者會有差異；行山預算時間請以「行山需時」為準。Google Maps 路線以核實座標建立，經山頂或者沿途地點做中途點，等地圖跟山徑行、唔好抄馬路捷徑，起點係每條路線自己嘅登山口，唔會用你當前嘅位置。山峰目錄（名稱、高度、郊野公園、地區）來自維基百科「香港山峰」列表。廁所標記按食環署公廁位置及 OpenStreetMap 資料計算最近已知公廁嘅直線距離，1 公里內視為「有廁所」；實際開放情況以現場為準。出發前請查看天氣警告，帶足夠食水；緊急事故致電 999，並報上最近標距柱編號。",
    footerSource: "郊野樂行路徑資訊",
    saveFailed: "儲存失敗，請再試一次。",
    removeFailed: "移除失敗，請再試一次。",
    loadingSaved: "載入已儲存路線…",
  },
  en: {
    heroTitle: "Which peak today?",
    heroSub: `${MOUNTAIN_COUNT} mountains and places covered — every route goes up to the summit or via point and back down to finish. Pick a Hong Kong hike by how much hiking time you have, which area you fancy, which mountain you want, how hard it should be, and whether you want a round trip or a one-way route.`,
    minTime: "Minimum hiking time",
    maxTime: "Maximum hiking time",
    noLimit: "No limit",
    region: "Region",
    allRegions: "All regions",
    mountain: (n) => `Mountain / place (${n} total)`,
    allMountains: "All mountains",
    count: "Suggestions",
    all: "All",
    toiletFilter: "Toilets",
    toiletAll: "All routes",
    toiletOnly: "Only with a toilet",
    toiletYes: "Toilet nearby",
    toiletNo: "No known toilet",
    difficultyFilter: "Difficulty",
    difficultyAll: "All difficulties",
    roundTripFilter: "Round-trip route?",
    roundTripAll: "All routes",
    roundTripYes: "Round trip / loop (back to start)",
    roundTripNo: "One-way (different finish)",
    roundTripBadge: "Round trip",
    loopBadge: "Loop (back to start)",
    oneWayBadge: "One-way",
    oneWayNote: (n) =>
      `There are ${n} one-way routes, mostly featured long-trail sections; peak routes are all round trips back down to the trailhead.`,
    shuffle: "Shuffle",
    results: (shown, total) =>
      total === 0
        ? "No routes match — try widening the time window, region, difficulty or route type."
        : `Showing ${shown} of ${total} matching routes`,
    start: "Start",
    via: "Via",
    end: "Finish",
    swap: "Swap start / finish",
    swapRestore: "Restore start / finish",
    swappedBadge: "Direction swapped",
    swappedNote: "Start and finish swapped — the Google Maps route is reversed to match; the description follows the original direction.",
    swappedRoundTripNote: "Round-trip / loop route: start and finish are the same place, so swapping leaves them — and the Google Maps route — unchanged.",
    hikingTime: "Hiking time",
    trailDistance: "Trail distance",
    mapsTime: "Google Maps walking",
    approx: "approx.",
    maps: "Google Maps route",
    save: "Save",
    saved: "Saved",
    source: "AFCD Enjoy Hiking",
    sourcePeak: "Peak data source",
    est: "est.",
    height: (m) => `${m} m`,
    savedTitle: "My saved routes",
    savedEmpty:
      "Nothing saved yet. Find a route you like above and tap Save — it will appear here.",
    remove: "Remove",
    savedOn: (d) => `Saved ${d}`,
    difficulty: { easy: "Easy", moderate: "Moderate", hard: "Hard" },
    duration: (min) => {
      const h = Math.floor(min / 60);
      const m = min % 60;
      if (h === 0) return `${m} min`;
      return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
    },
    distance: (km) => `${km} km`,
    footer:
      "No route ends at the summit: peak routes go from the trailhead up to the top and back down to the same trailhead, and featured routes pass the summit or via points and finish down at a road, pass, village or pier. In the “Round-trip route?” filter, round-trip and loop routes finish back at their start, so there is no second journey home to arrange; one-way routes start and finish in different places, so plan how you will leave the finish before you set off; every route card has a “Swap start / finish” button to reverse the direction — the Google Maps route reverses to match (via points in reverse order too), and your saved list and its copy/download text follow the swapped direction; round-trip and loop routes start and finish at the same place, so swapping leaves them and the Google Maps route unchanged, as the card notes. “Difficulty” has three grades — Easy, Moderate and Hard: featured routes follow the AFCD grading, while peak routes are graded from their estimated hiking time and ascent (Hard at 3 hours or more, or 500 m or more of climb; Easy at 75 minutes or less with under 250 m of climb; Moderate otherwise). Actual difficulty varies with weather and trail conditions, so know your limits. Each card shows two times. “Hiking time” allows for climbing and trail conditions (featured routes follow AFCD Enjoy Hiking; peak routes are estimated from round-trip distance and ascent and labelled as estimates), and the time filter uses it. “Google Maps walking” is the flat-pace estimate (about 4.5 km/h) Google Maps itself shows, so it is much shorter — it should look similar to the time in Google Maps when you open the link. Trail distance is the AFCD section length (round-trip distance for peak routes), while the map distance is the road-and-path route Google actually draws, and the map may still choose a shorter path on some sections, so the two differ — budget your time by the hiking time. Google Maps routes are built from verified coordinates via the summit or trail via points, so the map follows the hiking trail instead of shortcutting along roads, starting at each route's own trailhead — never from your current location. The peak directory (names, heights, country parks, districts) comes from the Wikipedia list of Hong Kong peaks. Toilet labels use FEHD public-toilet locations and OpenStreetMap data: the nearest known public toilet within 1 km counts as “toilet nearby”, straight-line distance; check on site for actual opening. Check weather warnings before you go and carry enough water. In an emergency call 999 and quote the nearest distance-post number.",
    footerSource: "AFCD Enjoy Hiking trails",
    saveFailed: "Couldn't save. Please try again.",
    removeFailed: "Couldn't remove. Please try again.",
    loadingSaved: "Loading saved routes…",
  },
}
/*DATA-END*/

/* Public static edition: same route data and filters as the Muse space.
   Saved routes live only in this page session (no account, no server);
   use Copy / Download to keep the list. */

const TIME_OPTIONS = [0, 15, 30, 45, 60, 90, 120, 150, 180, 210, 240, 300, 360, 420];
const COUNT_OPTIONS = [3, 5, 8, 10, 15, 20, 30, 0]; // 0 = all
const DIFFICULTY_OPTIONS = ["easy", "moderate", "hard"];
const ROUND_TRIP_COUNT = ROUTES.filter(isRoundTrip).length;
const ONE_WAY_COUNT = ROUTES.length - ROUND_TRIP_COUNT;
const DIFFICULTY_COUNTS = {
  easy: ROUTES.filter((r) => r.difficulty === "easy").length,
  moderate: ROUTES.filter((r) => r.difficulty === "moderate").length,
  hard: ROUTES.filter((r) => r.difficulty === "hard").length,
};

Object.assign(STR.zh, {
  savedEmpty: "未儲存任何路線。喺上面揀啱心水，撳「儲存」就會出現喺呢度。",
  savedNote: "公開版冇帳戶儲存：呢度嘅清單只會保留喺今次開啟嘅頁面，閂咗頁面就會冇咗。想留低嘅話，撳下面「複製清單」或者「下載清單」。",
  copyList: "複製清單",
  downloadList: "下載清單 (.txt)",
  copied: "已複製儲存清單。",
  copyFailed: "複製唔到，請改用「下載清單」。",
  filtersLabel: "篩選條件",
});
Object.assign(STR.en, {
  savedEmpty: "Nothing saved yet. Find a route you like above and tap Save — it will appear here.",
  savedNote: "This public edition has no account saving: the list below lasts only while this page stays open. Use Copy list or Download list to keep it.",
  copyList: "Copy list",
  downloadList: "Download list (.txt)",
  copied: "Saved list copied.",
  copyFailed: "Couldn't copy — please use Download list instead.",

  filtersLabel: "Filters",
});

/* 2026-12-24 improvements (GitHub + in-Muse versions only; the Muse
   public version is intentionally untouched): help guide, peak search,
   sorting, remembered settings, elevation profile, transit links,
   sunrise/sunset + latest start, HKO weather snapshot, share/copy,
   GPX export, saved favourites/notes/export/import, route comparison,
   seasonal highlights, and (GitHub only) PWA install/offline. */
Object.assign(STR.zh, {
  help: "使用說明", helpTitle: "使用說明", close: "關閉",
  search: "搜尋山峰／路線（中英文）", searchPh: "例如：大帽山 / Tai Mo Shan",
  sort: "排序", sortRec: "推介排序", sortTimeAsc: "行山需時（短至長）",
  sortTimeDesc: "行山需時（長至短）", sortDist: "距離（短至長）",
  sortDiff: "難度（易至難）", sortHeight: "山峰高度（高至低）",
  settingsNote: "設定（篩選、排序）同儲存清單會記喺呢部裝置嘅瀏覽器，唔會上傳；語言同字體選擇會同其他 Dixonary GitHub 小工具共用。",
  weatherTitle: "今日天氣", seasonalTitle: "季節推介",
  weatherLoading: "載入天文台天氣中…",
  weatherFail: "而家載入唔到天文台天氣，請撳下面連結去天文台查看，出發前務必查警告。",
  weatherSource: (t) => `資料：香港天文台開放數據${t ? `，更新時間 ${t}` : ""}。`,
  weatherLink: "香港天文台",
  warnings: "現時警告", noWarnings: "現時冇天氣警告生效（以天文台公布為準）。",
  sunrise: "日出", sunset: "日落",
  latestStart: (t) => `最遲建議出發 ${t}（預留日落前 30 分鐘完成）`,
  peakHeight: "山峰高度", ascent: "總爬升", descent: "總下降", elevProfile: "高度剖面（估計示意）",
  transitStart: "公共交通去起點", transitEnd: "公共交通去終點",
  transitNote: "交通連結會開 Google Maps 公共交通路線去固定起點／終點，唔會改路線起點。",
  shareCopy: "分享／複製路線", gpx: "下載 GPX",
  gpxNote: "GPX 只含起點／途經／終點座標，唔係完整山徑軌跡。",
  copiedRoute: "已複製路線摘要。",
  copyManual: "複製唔到，請長按下面文字手動複製。",
  compare: "加入比較", compareRemove: "移出比較", compareTitle: "比較路線",
  compareClear: "清除比較", compareFull: "最多比較 3 條路線，請先移出一條。",
  compareHint: "喺路線卡撳「加入比較」，最多揀 3 條並排比較。",
  favourite: "最愛（置頂）", notePh: "加備註（例如：同邊個去、泊車位）",
  exportJson: "匯出儲存清單 (JSON)", importJson: "匯入儲存清單",
  imported: (n) => `已匯入 ${n} 條儲存路線。`,
  importFail: "匯入失敗：檔案唔係有效嘅儲存清單 JSON。",
  savedNote: "儲存清單、最愛同備註會記喺呢部裝置嘅瀏覽器；換裝置前請用「匯出儲存清單」備份。",
  seasonalNow: "而家合適", seasonal: [
    { months: [12, 1], zh: "大棠紅葉（約12月至1月）", en: "Tai Tong red leaves (about Dec–Jan)", descZh: "元朗大棠楓香林紅葉季，留意漁護署紅葉指數同特別交通安排。", descEn: "Sweet-gum red leaves at Tai Tong, Yuen Long — check the AFCD red-leaf index and special transport." },
    { months: [2, 3, 4], zh: "春花（約2月至4月）", en: "Spring flowers (about Feb–Apr)", descZh: "吊鐘花、杜鵑等春季開花，山徑較潮濕，著防滑鞋。", descEn: "Chinese New Year flowers and azaleas bloom; trails can be damp, wear grippy shoes." },
    { months: [5, 6, 7, 8, 9], zh: "夏日溪澗與泳灘（約5月至9月）", en: "Summer streams and beaches (about May–Sep)", descZh: "揀短線、近泳灘或有樹蔭路線，避開正午，帶足水同留意酷熱／雷暴警告。", descEn: "Pick short, shaded or beach-finish routes, avoid midday, carry water and watch heat/thunderstorm warnings." },
    { months: [10, 11], zh: "秋高氣爽（約10月至11月）", en: "Clear autumn hiking (about Oct–Nov)", descZh: "天氣較乾爽，適合長線同山脊路線；留意火災危險警告。", descEn: "Drier, clearer weather suits long and ridge routes; watch the fire danger warning." },
  ],
  helpSections: [
    ["篩選", "用最少／最多行山時間、地區、難度（易行／普通／挑戰）、是否來回路線、廁所同建議數量篩選；亦可以直接搜尋山峰名（中英文都得），再用排序按需時、距離、難度或高度排。"],
    ["起點、終點同互換", "每條路線起點係固定登山口／巴士站／碼頭，唔會用你目前位置；終點一定落返山，唔會喺山頂完。撳「互換起點／終點」可以反轉方向，Google Maps 路徑、途經次序同儲存清單都會跟住反轉；來回／環線起終點相同，互換後路徑不變。"],
    ["兩個時間", "「行山需時」計埋爬升同路況，篩選用呢個；「Google Maps 步行」係地圖平路步速估計，會短好多，同 Google Maps 顯示相若。預算時間以行山需時為準。"],
    ["廁所標記", "按食環署同 OpenStreetMap 資料，1 公里內有已知公廁會標「有廁所」連名稱距離；「未有已知廁所」只代表資料入面附近冇記錄，唔保證現場冇。"],
    ["儲存、最愛同備註", "撳「儲存」加入清單；清單入面可以標最愛置頂、加備註、匯出／匯入 JSON 備份。GitHub 版清單記喺呢部裝置瀏覽器。"],
    ["比較、分享同 GPX", "最多揀 3 條路線並排比較需時、距離、爬升、難度同廁所。每張卡可以分享／複製中英文摘要連 Google Maps 連結，亦可以下載 GPX（只含起點／途經／終點，唔係完整軌跡）。"],
    ["天氣、日出日落同安全", "天氣來自香港天文台開放數據並標明更新時間；卡上最遲建議出發時間按今日日落減需時再預留 30 分鐘。出發前查警告、帶足水；緊急致電 999 並報最近標距柱編號。"],
  ],
});
Object.assign(STR.en, {
  help: "Help", helpTitle: "Help / 使用說明", close: "Close",
  search: "Search peak / route (Chinese or English)", searchPh: "e.g. Tai Mo Shan / 大帽山",
  sort: "Sort by", sortRec: "Recommended", sortTimeAsc: "Hiking time (shortest first)",
  sortTimeDesc: "Hiking time (longest first)", sortDist: "Distance (shortest first)",
  sortDiff: "Difficulty (easiest first)", sortHeight: "Peak height (highest first)",
  settingsNote: "Settings (filters, sort) and your saved list are remembered in this device's browser only — nothing is uploaded. Language and font-size choices are shared with the other Dixonary GitHub mini apps.",
  weatherTitle: "Today's weather", seasonalTitle: "Seasonal highlights",
  weatherLoading: "Loading Hong Kong Observatory weather…",
  weatherFail: "Couldn't load Observatory weather right now — use the link below and always check warnings before you go.",
  weatherSource: (t) => `Source: Hong Kong Observatory open data${t ? `, updated ${t}` : ""}.`,
  weatherLink: "Hong Kong Observatory",
  warnings: "Warnings in force", noWarnings: "No weather warnings in force (per the Observatory).",
  sunrise: "Sunrise", sunset: "Sunset",
  latestStart: (t) => `Latest sensible start ${t} (finishing 30 min before sunset)`,
  peakHeight: "Peak height", ascent: "Total ascent", descent: "Total descent", elevProfile: "Elevation profile (estimated schematic)",
  transitStart: "Transit to start", transitEnd: "Transit to finish",
  transitNote: "Transit links open Google Maps public-transport directions to the fixed start/finish; they never change the route's start point.",
  shareCopy: "Share / copy route", gpx: "Download GPX",
  gpxNote: "The GPX contains start / via / finish points only, not a full trail track.",
  copiedRoute: "Route summary copied.",
  copyManual: "Copy didn't work — long-press the text below to copy it manually.",
  compare: "Add to compare", compareRemove: "Remove from compare", compareTitle: "Compare routes",
  compareClear: "Clear comparison", compareFull: "You can compare up to 3 routes — remove one first.",
  compareHint: "Tap “Add to compare” on route cards to compare up to 3 routes side by side.",
  favourite: "Favourite (pinned first)", notePh: "Add a note (e.g. who with, parking)",
  exportJson: "Export saved list (JSON)", importJson: "Import saved list",
  imported: (n) => `Imported ${n} saved route(s).`,
  importFail: "Import failed: that file is not a valid saved-list JSON.",
  savedNote: "Your saved list, favourites and notes are kept in this device's browser; export a JSON backup before changing devices.",
  seasonalNow: "Good now", seasonal: STR.zh.seasonal,
  helpSections: [
    ["Filters", "Filter by minimum/maximum hiking time, region, difficulty (Easy / Moderate / Hard), round-trip or one-way, toilets and number of suggestions — or search a peak name in Chinese or English, then sort by time, distance, difficulty or height."],
    ["Start, finish and swapping", "Every route starts at a fixed trailhead / bus stop / pier, never your current location, and finishes back down the mountain, never at the summit. “Swap start / finish” reverses the direction — the Google Maps route, via order and saved list reverse with it; round-trip/loop routes start and finish at the same place, so their route is unchanged."],
    ["The two times", "“Hiking time” allows for climb and trail conditions and drives the time filter. “Google Maps walking” is the flat-pace map estimate, much shorter, similar to what Google Maps shows. Budget by hiking time."],
    ["Toilet marker", "From FEHD and OpenStreetMap data: a known public toilet within 1 km is marked “Toilet nearby” with name and distance. “No known toilet” only means none is recorded nearby in the data."],
    ["Saved routes, favourites, notes", "Tap Save to add a route; in the saved list you can pin favourites first, add notes, and export/import a JSON backup. On the GitHub version the list lives in this device's browser."],
    ["Compare, share and GPX", "Compare up to 3 routes side by side (time, distance, ascent, difficulty, toilets). Each card can share/copy a bilingual summary with its Google Maps link, or download a GPX (start / via / finish points only, not a full track)."],
    ["Weather, daylight and safety", "Weather comes from Hong Kong Observatory open data with its update time shown; each card's latest sensible start is today's sunset minus the hiking time and a 30-minute buffer. Check warnings, carry water; in an emergency call 999 and quote the nearest distance-post number."],
  ],
});

const ICONS = {
  clock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  mountain: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 20 10 6l4 7 2.5-3.5L21 20Z"/></svg>',
  pin: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11Z"/><circle cx="12" cy="10" r="2.6"/></svg>',
  route: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="5" cy="19" r="2.4"/><circle cx="19" cy="5" r="2.4"/><path d="M7.4 19H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h.6" stroke-dasharray="3 3"/></svg>',
  gauge: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 15a8 8 0 1 1 16 0"/><path d="M12 15l4.5-5"/><path d="M3 19h18"/></svg>',
  repeat: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3l3 3-3 3"/><path d="M20 6H8a4 4 0 0 0-4 4"/><path d="M7 21l-3-3 3-3"/><path d="M4 18h12a4 4 0 0 0 4-4"/></svg>',
  arrow: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15"/><path d="M13 5l7 7-7 7"/></svg>',
  toilet: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="5" r="2.2"/><path d="M12 8v5M8.5 21l1.6-6h3.8l1.6 6M7 11h10"/></svg>',
  swap: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h13"/><path d="m14 4 3 3-3 3"/><path d="M20 17H7"/><path d="m10 14-3 3 3 3"/></svg>',
  shuffle: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h4l10 12h4"/><path d="M18 15l3 3-3 3"/><path d="M3 18h4l2.5-3M13.5 9 17 6h4"/><path d="M18 3l3 3-3 3"/></svg>',
  nav: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M21 3 10.5 13.5M21 3l-6.8 18-3.7-7.5L3 9.8Z"/></svg>',
  steps: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 4c1.8 0 3 1.6 3 3.6S8.8 11 7 11 4 9.4 4 7.6 5.2 4 7 4Z"/><path d="M17 13c1.8 0 3 1.6 3 3.6S18.8 20 17 20s-3-1.6-3-3.4S15.2 13 17 13Z"/></svg>',
  bookmark: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4.5L6 21Z"/></svg>',
  bookmarkCheck: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4.5L6 21Z"/><path d="m9.5 10 2 2 3.5-4"/></svg>',
  trash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>',
  external: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9"/><path d="M19 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h6"/></svg>',
};

const state = {
  lang: "zh",
  minMin: 0,
  maxMin: 0,
  region: "all",
  mountain: "all",
  count: 5,
  roundTrip: "all",
  difficulty: "all",
  toiletOnly: false,
  shuffleSeed: 0,
  savedIds: [], // route ids, in save order; remembered on this device
  swappedIds: [], // route ids whose start/finish are swapped
  search: "",
  sort: "recommended",
  compareIds: [],
  savedMeta: {}, // id -> {fav: boolean, note: string}
};

const $ = (id) => document.getElementById(id);
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));

function matchesRoundTrip(route, filter) {
  if (filter === "all") return true;
  return filter === "round" ? isRoundTrip(route) : !isRoundTrip(route);
}
function matchesDifficulty(route, filter) {
  return filter === "all" || route.difficulty === filter;
}
function routeTypeLabel(route, lang) {
  if (!isRoundTrip(route)) return STR[lang].oneWayBadge;
  return route.loop ? STR[lang].loopBadge : STR[lang].roundTripBadge;
}
function toiletText(route, lang) {
  const { near, nameZh, nameEn, distM } = route.toilet;
  const name = lang === "zh" ? nameZh : nameEn;
  const dist =
    distM < 1000
      ? lang === "zh" ? `${distM} 米` : `${distM} m`
      : lang === "zh" ? `${(distM / 1000).toFixed(1)} 公里` : `${(distM / 1000).toFixed(1)} km`;
  const nearPoint =
    lang === "zh"
      ? { start: "起點", end: "終點", route: "路線", summit: "山頂" }[near]
      : { start: "the start", end: "the finish", route: "the route", summit: "the summit" }[near];
  if (hasToilet(route)) {
    if (lang === "zh")
      return name
        ? `${nearPoint}附近有廁所：${name}（約 ${dist}）`
        : `${nearPoint}附近有廁所：未命名公廁（約 ${dist}，資料未有名稱）`;
    return name
      ? `Toilet near ${nearPoint}: ${name} (about ${dist})`
      : `Toilet near ${nearPoint}: unnamed public toilet (about ${dist}; no name in source data)`;
  }
  if (lang === "zh")
    return name
      ? `${nearPoint} 1 公里內未有已知公廁，最近係${name}（約 ${dist}）`
      : `${nearPoint} 1 公里內未有已知公廁，最近係未命名公廁（約 ${dist}，資料未有名稱）`;
  return name
    ? `No known public toilet within 1 km of ${nearPoint}; nearest is ${name} (about ${dist})`
    : `No known public toilet within 1 km of ${nearPoint}; nearest is an unnamed public toilet (about ${dist}; no name in source data)`;
}

/* Start/finish swap: every result card can reverse its direction.
   The swapped direction is shared state, so the result card, the
   saved list and the copy/download text always agree, and the Google
   Maps link reverses with it (origin and destination trade places
   and the via waypoints run in reverse order). Round-trip and loop
   routes start and finish at the same place with a single via point,
   so swapping them leaves the endpoints and the Google Maps route
   unchanged — the card says so instead of pretending otherwise. */
function isSwapped(route) {
  return state.swappedIds.includes(route.id);
}
function reverseVia(text, lang) {
  if (!text) return text;
  const parts =
    lang === "zh" ? text.split("、") : text.split(/\s*,\s*|\s+and\s+/);
  if (parts.length < 2) return text;
  const rev = parts.reverse();
  if (lang === "zh") return rev.join("、");
  return rev.length === 2
    ? rev.join(" and ")
    : rev.slice(0, -1).join(", ") + " and " + rev[rev.length - 1];
}
/** The route as currently oriented: when swapped, start and finish
 *  (names and coordinates), via order and the toilet's near-point
 *  label all flip, so every display and the mapsUrl() built from it
 *  follow the swapped direction. */
function orientedRoute(route) {
  if (!isSwapped(route)) return route;
  return {
    ...route,
    startCoord: route.endCoord,
    endCoord: route.startCoord,
    startZh: route.endZh,
    startEn: route.endEn,
    endZh: route.startZh,
    endEn: route.startEn,
    waypointCoords: [...(route.waypointCoords || [])].reverse(),
    viaZh: reverseVia(route.viaZh, "zh"),
    viaEn: reverseVia(route.viaEn, "en"),
    toilet: {
      ...route.toilet,
      // Start and finish are the same place on round trips, so the
      // near-point label only flips on one-way routes.
      near: isRoundTrip(route)
        ? route.toilet.near
        : route.toilet.near === "start"
          ? "end"
          : route.toilet.near === "end"
            ? "start"
            : route.toilet.near,
    },
  };
}
function toggleSwap(id, containerId) {
  const i = state.swappedIds.indexOf(id);
  if (i >= 0) state.swappedIds.splice(i, 1);
  else state.swappedIds.push(id);
  saveSettings();
  hideNotice();
  renderResults();
  renderSaved();
  const btn = $(containerId).querySelector(`[data-swap="${id}"]`);
  if (btn) btn.focus();
}

function mountainsPool() {
  const pool = ROUTES.filter(
    (r) =>
      (state.region === "all" || r.region === state.region) &&
      matchesRoundTrip(r, state.roundTrip) &&
      matchesDifficulty(r, state.difficulty),
  );
  const seen = new Map();
  for (const r of pool) {
    const key = r.mountainKey ?? r.mountainZh;
    const existing = seen.get(key);
    if (!existing) seen.set(key, { key, zh: r.mountainZh, en: r.mountainEn, heightM: r.heightM });
    else if (r.heightM && (!existing.heightM || r.heightM > existing.heightM)) existing.heightM = r.heightM;
  }
  return [...seen.values()].sort(
    (a, b) =>
      (b.heightM ?? -1) - (a.heightM ?? -1) ||
      (state.lang === "zh" ? a.zh.localeCompare(b.zh, "zh-HK") : a.en.localeCompare(b.en)),
  );
}


/* ---- 2026-12-24 feature helpers ---- */
const SETTINGS_KEY = "hk-hiking-settings-v1";
function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    const d = raw ? JSON.parse(raw) : {};
    const sharedLang = localStorage.getItem("dixonary-lang");
    if (sharedLang === "zh" || sharedLang === "en") state.lang = sharedLang;
    else if (d.lang === "zh" || d.lang === "en") state.lang = d.lang;
    localStorage.setItem("dixonary-lang", state.lang);
    for (const k of ["minMin","maxMin","count"]) if (Number.isFinite(d[k])) state[k] = d[k];
    for (const k of ["region","mountain","roundTrip","difficulty","sort","search"])
      if (typeof d[k] === "string") state[k] = d[k];
    if (typeof d.toiletOnly === "boolean") state.toiletOnly = d.toiletOnly;
    if (Array.isArray(d.savedIds)) state.savedIds = d.savedIds.filter((id) => ROUTES.some((r) => r.id === id));
    if (Array.isArray(d.swappedIds)) state.swappedIds = d.swappedIds.filter((id) => ROUTES.some((r) => r.id === id));
    if (Array.isArray(d.compareIds)) state.compareIds = d.compareIds.filter((id) => ROUTES.some((r) => r.id === id)).slice(0, 3);
    if (d.savedMeta && typeof d.savedMeta === "object") state.savedMeta = d.savedMeta;
  } catch (e) { /* private mode etc: run session-only */ }
}
function saveSettings() {
  try {
    localStorage.setItem("dixonary-lang", state.lang);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({
      lang: state.lang, minMin: state.minMin, maxMin: state.maxMin,
      region: state.region, mountain: state.mountain, count: state.count,
      roundTrip: state.roundTrip, difficulty: state.difficulty,
      toiletOnly: state.toiletOnly, sort: state.sort, search: state.search,
      savedIds: state.savedIds, swappedIds: state.swappedIds,
      compareIds: state.compareIds, savedMeta: state.savedMeta,
    }));
  } catch (e) { /* ignore */ }
}

/* Estimated elevation profile. Peak routes use the verified summit
   height and trailhead elevation from the catalogue; curated routes
   estimate ascent/descent from summit height. Always labelled as an
   estimated schematic in the UI — it is not a surveyed track. */
function routeElevation(route) {
  const h = route.heightM || 0;
  let ascent, descent, startE, endE;
  if (Number.isFinite(route.ascentM)) {
    ascent = route.ascentM; descent = route.ascentM;
    startE = route.startElevM || 0; endE = startE;
  } else {
    ascent = Math.round(h * 0.85);
    descent = isRoundTrip(route) ? ascent : Math.round(h * 0.75);
    startE = Math.max(0, h - ascent);
    endE = Math.max(0, h - descent);
  }
  const pts = isRoundTrip(route)
    ? [[0, startE], [0.3, startE + ascent * 0.55], [0.5, h], [0.7, startE + ascent * 0.55], [1, endE]]
    : [[0, startE], [0.35, startE + ascent * 0.6], [0.6, h], [0.82, endE + descent * 0.35], [1, endE]];
  return { ascent, descent, pts, maxE: Math.max(h, startE, endE, 1) };
}
function elevationSvg(route, lang) {
  const t = STR[lang];
  const { ascent, descent, pts, maxE } = routeElevation(route);
  const W = 320, H = 72, pad = 6;
  const xy = pts.map(([f, e]) =>
    `${(pad + f * (W - pad * 2)).toFixed(1)},${(H - pad - (e / maxE) * (H - pad * 2)).toFixed(1)}`).join(" ");
  return `<div class="elev">
    <p class="elev-head">${esc(t.elevProfile)} · ${esc(t.ascent)} ${esc(t.approx)} ${ascent} m · ${esc(t.descent)} ${esc(t.approx)} ${descent} m</p>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t.elevProfile)}" preserveAspectRatio="none">
      <polyline points="${xy}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" />
    </svg></div>`;
}

/* Sunrise/sunset for Hong Kong (22.32N, 114.17E), NOAA approximation,
   computed on-device for today; labelled approximate in the UI. */
function sunTimes(date) {
  const lat = 22.32, lon = 114.17, tz = 8;
  const start = new Date(date.getFullYear(), 0, 0);
  const doy = Math.floor((date - start) / 86400000);
  const rad = Math.PI / 180;
  const gamma = (2 * Math.PI / 365) * (doy - 1 + 0.5);
  const eqtime = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma)
    - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
  const decl = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma)
    - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma)
    - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma);
  const cosHa = (Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(decl)))
    - Math.tan(lat * rad) * Math.tan(decl);
  const ha = Math.acos(Math.min(1, Math.max(-1, cosHa))) / rad;
  const sunriseMin = 720 - 4 * (lon + ha) - eqtime + tz * 60;
  const sunsetMin = 720 - 4 * (lon - ha) - eqtime + tz * 60;
  const fmt = (m) => {
    const total = Math.round(m);
    const hh = Math.floor(total / 60), mm = total % 60;
    return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
  };
  return { sunrise: fmt(sunriseMin), sunset: fmt(sunsetMin), sunsetMin };
}
const SUN = sunTimes(new Date());
function latestStart(route) {
  const m = SUN.sunsetMin - route.durationMin - 30;
  if (m < 0) return null;
  const total = Math.round(m);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function transitUrl(coord) {
  return `https://www.google.com/maps/dir/?api=1&destination=${coord[0]},${coord[1]}&travelmode=transit`;
}

function routeSummaryText(route) {
  const r = orientedRoute(route);
  const lines = [];
  for (const lang of ["zh", "en"]) {
    const t = STR[lang];
    lines.push(lang === "zh" ? route.nameZh : route.nameEn);
    lines.push(`${regionLabel(route.region, lang)} · ${t.difficulty[route.difficulty]} · ${routeTypeLabel(route, lang)}`);
    lines.push(`${t.hikingTime} ${t.approx} ${t.duration(route.durationMin)} · ${t.trailDistance} ${t.distance(route.distanceKm)} · ${t.ascent} ${t.approx} ${routeElevation(route).ascent} m`);
    lines.push(`${t.start}：${lang === "zh" ? r.startZh : r.startEn}`);
    if (r.viaZh || r.viaEn) lines.push(`${t.via}：${lang === "zh" ? r.viaZh : r.viaEn}`);
    lines.push(`${t.end}：${lang === "zh" ? r.endZh : r.endEn}`);
    lines.push(toiletText(r, lang));
    lines.push("");
  }
  lines.push(`Google Maps: ${mapsUrl(r)}`);
  return lines.join("\n");
}

function showCopyFallback(text) {
  const t = STR[state.lang];
  $("copy-title").textContent = t.shareCopy;
  $("copy-hint").textContent = t.copyManual;
  $("copy-text").value = text;
  const d = $("copy-dialog");
  if (typeof d.showModal === "function") d.showModal();
  $("copy-text").select();
}
async function copyTextWithFallback(text, okMsg) {
  try {
    await navigator.clipboard.writeText(text);
    showNotice(okMsg);
    return true;
  } catch (e) {
    showCopyFallback(text);
    return false;
  }
}
async function shareRoute(id) {
  const route = ROUTES.find((r) => r.id === id);
  if (!route) return;
  const text = routeSummaryText(route);
  if (navigator.share) {
    try {
      await navigator.share({ title: state.lang === "zh" ? route.nameZh : route.nameEn, text });
      return;
    } catch (e) {
      if (e && e.name === "AbortError") return;
    }
  }
  await copyTextWithFallback(text, STR[state.lang].copiedRoute);
}
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
function downloadGpx(id) {
  const route = ROUTES.find((r) => r.id === id);
  if (!route) return;
  const r = orientedRoute(route);
  const pts = [
    { c: r.startCoord, n: r.startEn || r.startZh },
    ...(r.waypointCoords || []).map((c, i) => ({ c, n: `Via ${i + 1}` })),
    { c: r.endCoord, n: r.endEn || r.endZh },
  ];
  const wpts = pts.map((p) =>
    `  <wpt lat="${p.c[0]}" lon="${p.c[1]}"><name>${esc(p.n)}</name></wpt>`).join("\n");
  const trkpts = pts.map((p) =>
    `      <trkpt lat="${p.c[0]}" lon="${p.c[1]}"></trkpt>`).join("\n");
  const gpx = `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Hong Kong Hiking Routes" xmlns="http://www.topografix.com/GPX/1/1">\n  <metadata><name>${esc(route.nameEn)}</name><desc>Start / via / finish points only — not a full trail track. ${esc(mapsUrl(r))}</desc></metadata>\n${wpts}\n  <trk><name>${esc(route.nameEn)}</name><trkseg>\n${trkpts}\n    </trkseg></trk>\n</gpx>\n`;
  downloadBlob(new Blob([gpx], { type: "application/gpx+xml" }), `${route.id}.gpx`);
  showNotice(STR[state.lang].gpxNote);
}
function toggleCompare(id) {
  const i = state.compareIds.indexOf(id);
  if (i >= 0) state.compareIds.splice(i, 1);
  else if (state.compareIds.length >= 3) { showNotice(STR[state.lang].compareFull); return; }
  else state.compareIds.push(id);
  hideNotice();
  saveSettings();
  renderResults();
  renderCompare();
}
function renderCompare() {
  const t = STR[state.lang];
  const lang = state.lang;
  const list = state.compareIds.map((id) => ROUTES.find((r) => r.id === id)).filter(Boolean);
  $("compare-section").hidden = !list.length;
  $("compare-title").textContent = t.compareTitle;
  $("compare-clear").textContent = t.compareClear;
  if (!list.length) { $("compare-body").innerHTML = ""; return; }
  const rows = [
    ["", list.map((r) => `<strong>${esc(lang === "zh" ? r.nameZh : r.nameEn)}</strong>`)],
    [t.hikingTime, list.map((r) => `${esc(t.approx)} ${esc(t.duration(r.durationMin))}`)],
    [t.trailDistance, list.map((r) => esc(t.distance(r.distanceKm)))],
    [t.ascent, list.map((r) => `${esc(t.approx)} ${routeElevation(r).ascent} m`)],
    [t.descent, list.map((r) => `${esc(t.approx)} ${routeElevation(r).descent} m`)],
    [t.difficultyFilter, list.map((r) => esc(t.difficulty[r.difficulty]))],
    [t.peakHeight, list.map((r) => r.heightM ? `${r.heightM} m` : "—")],
    [t.toiletFilter, list.map((r) => esc(hasToilet(r) ? t.toiletYes : t.toiletNo))],
    [t.start, list.map((r) => esc(lang === "zh" ? orientedRoute(r).startZh : orientedRoute(r).startEn))],
    [t.end, list.map((r) => esc(lang === "zh" ? orientedRoute(r).endZh : orientedRoute(r).endEn))],
    ["Google Maps", list.map((r) => `<a class="src-link" href="${esc(mapsUrl(orientedRoute(r)))}" target="_blank" rel="noreferrer">${esc(t.maps)}${ICONS.external}</a>`)],
  ];
  $("compare-body").innerHTML =
    `<p class="note">${esc(t.compareHint)}</p><table class="compare-table"><tbody>` +
    rows.map(([label, cells]) =>
      `<tr><th>${esc(label)}</th>${cells.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("") +
    "</tbody></table>";
}

/* Weather snapshot: Hong Kong Observatory open data (flw + warnsum).
   Never faked — on failure we say so and link to the Observatory. */
let weatherCache = {};
async function renderWeather() {
  const t = STR[state.lang];
  const lang = state.lang;
  $("weather-title").textContent = t.weatherTitle;
  $("seasonal-title").textContent = t.seasonalTitle;
  const month = new Date().getMonth() + 1;
  $("seasonal-body").innerHTML = t.seasonal.map((item) => {
    const now = item.months.includes(month);
    return `<p class="seasonal-item${now ? " now" : ""}"><strong>${esc(lang === "zh" ? item.zh : item.en)}</strong>` +
      (now ? ` <span class="type-pill">${esc(t.seasonalNow)}</span>` : "") +
      `<br><span>${esc(lang === "zh" ? item.descZh : item.descEn)}</span></p>`;
  }).join("") +
    `<p class="note">${esc(t.sunrise)} ${SUN.sunrise} · ${esc(t.sunset)} ${SUN.sunset} (${esc(t.approx)})</p>`;
  const body = $("weather-body"), meta = $("weather-meta");
  const link = ` <a class="src-link" href="https://www.weather.gov.hk/" target="_blank" rel="noreferrer">${esc(t.weatherLink)}${ICONS.external}</a>`;
  if (weatherCache[lang]) {
    body.innerHTML = weatherCache[lang].body;
    meta.innerHTML = weatherCache[lang].meta + link;
    return;
  }
  body.textContent = t.weatherLoading;
  meta.innerHTML = link;
  try {
    const apiLang = lang === "zh" ? "tc" : "en";
    const base = "https://data.weather.gov.hk/weatherAPI/opendata/weather.php";
    const [flwRes, warnRes] = await Promise.all([
      fetch(`${base}?dataType=flw&lang=${apiLang}`),
      fetch(`${base}?dataType=warnsum&lang=${apiLang}`),
    ]);
    if (!flwRes.ok) throw new Error("flw " + flwRes.status);
    const flw = await flwRes.json();
    const warn = warnRes.ok ? await warnRes.json() : {};
    const warnNames = Object.values(warn || {})
      .map((w) => w && w.name).filter(Boolean);
    const parts = [];
    if (flw.forecastPeriod || flw.forecastDesc)
      parts.push(`<strong>${esc(flw.forecastPeriod || "")}</strong> ${esc(flw.forecastDesc || "")}`);
    if (flw.fireDangerWarning) parts.push(esc(flw.fireDangerWarning));
    if (flw.tcInfo) parts.push(esc(flw.tcInfo));
    parts.push(warnNames.length
      ? `<strong>${esc(t.warnings)}：${esc(warnNames.join(lang === "zh" ? "、" : ", "))}</strong>`
      : esc(t.noWarnings));
    const bodyHtml = parts.filter(Boolean).join("<br>");
    const metaHtml = esc(t.weatherSource(flw.updateTime
      ? new Date(flw.updateTime).toLocaleString(lang === "zh" ? "zh-HK" : "en-HK")
      : ""));
    weatherCache[lang] = { body: bodyHtml, meta: metaHtml };
    if (state.lang === lang) { body.innerHTML = bodyHtml; meta.innerHTML = metaHtml + link; }
  } catch (e) {
    if (state.lang === lang) { body.textContent = t.weatherFail; meta.innerHTML = link; }
  }
}

function matchedRoutes() {
  const filtered = ROUTES.filter((r) => {
    if (r.durationMin < state.minMin) return false;
    if (state.maxMin > 0 && r.durationMin > state.maxMin) return false;
    if (state.region !== "all" && r.region !== state.region) return false;
    if (state.mountain !== "all" && (r.mountainKey ?? r.mountainZh) !== state.mountain) return false;
    if (!matchesRoundTrip(r, state.roundTrip)) return false;
    if (!matchesDifficulty(r, state.difficulty)) return false;
    if (state.toiletOnly && !hasToilet(r)) return false;
    if (state.search) {
      const q = state.search.trim().toLowerCase();
      const hay = [r.nameZh, r.nameEn, r.mountainZh, r.mountainEn, r.startZh, r.startEn, r.endZh, r.endEn]
        .join(" ").toLowerCase();
      if (q && !hay.includes(q)) return false;
    }
    return true;
  });
  if (state.sort !== "recommended" && state.shuffleSeed === 0) {
    const diffRank = { easy: 0, moderate: 1, hard: 2 };
    const by = {
      "time-asc": (a, b) => a.durationMin - b.durationMin,
      "time-desc": (a, b) => b.durationMin - a.durationMin,
      "distance": (a, b) => a.distanceKm - b.distanceKm,
      "difficulty": (a, b) => diffRank[a.difficulty] - diffRank[b.difficulty] || a.durationMin - b.durationMin,
      "height": (a, b) => (b.heightM || 0) - (a.heightM || 0),
    }[state.sort];
    if (by) return [...filtered].sort(by);
  }
  if (state.shuffleSeed > 0) {
    let s = state.shuffleSeed * 2654435761;
    const rand = () => {
      s = (s * 1103515245 + 12345) % 2147483648;
      return s / 2147483648;
    };
    return filtered.map((r) => ({ r, k: rand() })).sort((a, b) => a.k - b.k).map((x) => x.r);
  }
  const mid = state.maxMin > 0 ? (state.minMin + state.maxMin) / 2 : state.minMin + 120;
  return [...filtered].sort(
    (a, b) =>
      Number(b.featured ?? false) - Number(a.featured ?? false) ||
      Math.abs(a.durationMin - mid) - Math.abs(b.durationMin - mid) ||
      a.durationMin - b.durationMin,
  );
}

function chip(label, pressed, onClick, iconHtml) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "chip";
  b.setAttribute("aria-pressed", String(pressed));
  b.innerHTML = (iconHtml || "") + esc(label);
  b.addEventListener("click", onClick);
  return b;
}

function keepMountainIfValid() {
  if (
    state.mountain !== "all" &&
    !ROUTES.some(
      (r) =>
        (r.mountainKey ?? r.mountainZh) === state.mountain &&
        (state.region === "all" || r.region === state.region) &&
        matchesRoundTrip(r, state.roundTrip) &&
        matchesDifficulty(r, state.difficulty),
    )
  ) {
    state.mountain = "all";
  }
}

function renderFilters() {
  const t = STR[state.lang];
  const lang = state.lang;
  $("label-min").innerHTML = ICONS.clock + esc(t.minTime);
  $("label-max").innerHTML = ICONS.clock + esc(t.maxTime);
  const mountains = mountainsPool();
  $("label-mountain").innerHTML = ICONS.mountain + esc(t.mountain(mountains.length));
  $("label-count").innerHTML = ICONS.route + esc(t.count);
  $("region-label").innerHTML = ICONS.pin + esc(t.region);
  $("difficulty-label").innerHTML = ICONS.gauge + esc(t.difficultyFilter);
  $("roundtrip-label").innerHTML = ICONS.repeat + esc(t.roundTripFilter);
  $("toilet-label").innerHTML = ICONS.toilet + esc(t.toiletFilter);
  $("filters").setAttribute("aria-label", t.filtersLabel);
  $("label-search").innerHTML = ICONS.mountain + esc(t.search);
  $("peak-search").placeholder = t.searchPh;
  if ($("peak-search").value !== state.search) $("peak-search").value = state.search;
  $("peak-list").innerHTML = mountainsPool().map((m) =>
    `<option value="${esc(lang === "zh" ? m.zh : m.en)}">${esc(lang === "zh" ? m.en : m.zh)}</option>`).join("");
  $("label-sort").innerHTML = ICONS.gauge + esc(t.sort);
  $("sort").innerHTML = [
    ["recommended", t.sortRec], ["time-asc", t.sortTimeAsc], ["time-desc", t.sortTimeDesc],
    ["distance", t.sortDist], ["difficulty", t.sortDiff], ["height", t.sortHeight],
  ].map(([v, label]) => `<option value="${v}">${esc(label)}</option>`).join("");
  $("sort").value = state.sort;
  $("settings-note").textContent = t.settingsNote;

  const timeOpts = TIME_OPTIONS.map(
    (v) => `<option value="${v}">${v === 0 ? esc(t.noLimit) : esc(t.duration(v))}</option>`,
  ).join("");
  $("min-time").innerHTML = timeOpts;
  $("min-time").value = String(state.minMin);
  $("max-time").innerHTML = timeOpts;
  $("max-time").value = String(state.maxMin);

  $("mountain").innerHTML =
    `<option value="all">${esc(t.allMountains)}</option>` +
    mountains
      .map((m) => {
        const label =
          m.en === m.zh ? m.zh : lang === "zh" ? `${m.zh} ${m.en}` : `${m.en} ${m.zh}`;
        return `<option value="${esc(m.key)}">${esc(label)}${m.heightM ? ` · ${m.heightM}m` : ""}</option>`;
      })
      .join("");
  $("mountain").value = state.mountain;

  $("count").innerHTML = COUNT_OPTIONS.map(
    (c) => `<option value="${c}">${c === 0 ? esc(t.all) : c}</option>`,
  ).join("");
  $("count").value = String(state.count);

  const regionChips = $("region-chips");
  regionChips.replaceChildren(
    chip(t.allRegions, state.region === "all", () => {
      state.region = "all"; state.mountain = "all"; state.shuffleSeed = 0; render();
    }),
    ...REGIONS.map((r) =>
      chip(lang === "zh" ? r.zh : r.en, state.region === r.key, () => {
        state.region = r.key; state.mountain = "all"; state.shuffleSeed = 0; render();
      }),
    ),
  );

  const diffChips = $("difficulty-chips");
  diffChips.replaceChildren(
    chip(`${t.difficultyAll} · ${ROUTES.length}`, state.difficulty === "all", () => {
      state.difficulty = "all"; state.shuffleSeed = 0; keepMountainIfValid(); render();
    }),
    ...DIFFICULTY_OPTIONS.map((d) =>
      chip(`${t.difficulty[d]} · ${DIFFICULTY_COUNTS[d]}`, state.difficulty === d, () => {
        state.difficulty = d; state.shuffleSeed = 0; keepMountainIfValid(); render();
      }, `<span class="dot ${d}" aria-hidden="true"></span>`),
    ),
  );

  const rtChips = $("roundtrip-chips");
  rtChips.replaceChildren(
    chip(`${t.roundTripAll} · ${ROUTES.length}`, state.roundTrip === "all", () => {
      state.roundTrip = "all"; state.shuffleSeed = 0; keepMountainIfValid(); render();
    }),
    chip(`${t.roundTripYes} · ${ROUND_TRIP_COUNT}`, state.roundTrip === "round", () => {
      state.roundTrip = "round"; state.shuffleSeed = 0; keepMountainIfValid(); render();
    }, ICONS.repeat),
    chip(`${t.roundTripNo} · ${ONE_WAY_COUNT}`, state.roundTrip === "oneway", () => {
      state.roundTrip = "oneway"; state.shuffleSeed = 0; keepMountainIfValid(); render();
    }, ICONS.arrow),
  );
  const onewayNote = $("oneway-note");
  onewayNote.hidden = state.roundTrip !== "oneway";
  onewayNote.textContent = t.oneWayNote(ONE_WAY_COUNT);

  const toiletChips = $("toilet-chips");
  toiletChips.replaceChildren(
    chip(t.toiletAll, !state.toiletOnly, () => {
      state.toiletOnly = false; state.shuffleSeed = 0; render();
    }),
    chip(t.toiletOnly, state.toiletOnly, () => {
      state.toiletOnly = true; state.shuffleSeed = 0; render();
    }, ICONS.toilet),
  );
}

function cardHtml(route) {
  const t = STR[state.lang];
  const lang = state.lang;
  const isSaved = state.savedIds.includes(route.id);
  const r = orientedRoute(route);
  const swapped = isSwapped(route);
  const name = lang === "zh" ? route.nameZh : route.nameEn;
  const altName = lang === "zh" ? route.nameEn : route.nameZh;
  const toiletYes = hasToilet(route);
  const badges =
    `<span class="badge toilet ${toiletYes ? "yes" : "no"}">${ICONS.toilet}${esc(toiletYes ? t.toiletYes : t.toiletNo)}</span>` +
    `<span class="badge diff ${route.difficulty}">${esc(t.difficulty[route.difficulty])}</span>`;
  const media = route.image
    ? `<div class="media"><img src="${esc(route.image)}" alt="${esc(lang === "zh" ? route.imageAltZh : route.imageAltEn)}" loading="lazy" />${badges}</div>`
    : `<div class="media peak-panel">${badges}
         <p class="pname font-display">${esc(lang === "zh" ? route.mountainZh : route.mountainEn)}</p>
         <p class="palt">${esc(lang === "zh" ? route.mountainEn : route.mountainZh)}</p>
       </div>`;
  const both = (zh, en) => (lang === "zh" ? `${zh} ${en}` : `${en} ${zh}`);
  const via = r.viaZh || r.viaEn
    ? `<p><span class="sdot via" aria-hidden="true"></span><span><span class="slabel">${esc(t.via)}：</span>${esc(both(r.viaZh ?? "", r.viaEn ?? ""))}</span></p>`
    : "";
  const source = route.sourceUrl
    ? `<a class="src-link" href="${esc(route.sourceUrl)}" target="_blank" rel="noreferrer">${esc(route.estimated ? t.sourcePeak : t.source)}${ICONS.external}</a>`
    : "";
  return `<article class="card">
    ${media}
    <div class="body">
      <h3 class="font-display">${esc(name)}</h3>
      <p class="altname">${esc(altName)}</p>
      <div class="meta">
        <span>${ICONS.clock}${esc(t.hikingTime)} ${esc(t.approx)} ${esc(t.duration(route.durationMin))}${route.estimated ? ` (${esc(t.est)})` : ""}</span>
        <span>${ICONS.steps}${esc(t.trailDistance)} ${esc(t.distance(route.distanceKm))}</span>
        <span>${ICONS.nav}${esc(t.mapsTime)} ${esc(t.approx)} ${esc(t.duration(mapsDurationMin(route)))} · ${esc(t.distance(route.mapsDistanceKm))}</span>
        <span>${ICONS.mountain}${esc(lang === "zh" ? route.mountainZh : route.mountainEn)}</span>
        <span>${ICONS.pin}${esc(regionLabel(route.region, lang))}</span>
        ${route.heightM ? `<span>${ICONS.mountain}${esc(t.height(route.heightM))}</span>` : ""}
        <span class="type-pill">${isRoundTrip(route) ? ICONS.repeat : ICONS.arrow}${esc(routeTypeLabel(route, lang))}</span>
        ${swapped ? `<span class="type-pill">${ICONS.swap}${esc(t.swappedBadge)}</span>` : ""}
      </div>
      <div class="stops">
        <p><span class="sdot start" aria-hidden="true"></span><span><span class="slabel">${esc(t.start)}：</span>${esc(both(r.startZh, r.startEn))}</span></p>
        ${via}
        <p><span class="sdot end" aria-hidden="true"></span><span><span class="slabel">${esc(t.end)}：</span>${esc(both(r.endZh, r.endEn))}</span></p>
      </div>
      <p class="toilet-line"><span class="${toiletYes ? "yes" : "no"}">${ICONS.toilet}</span><span>${esc(toiletText(r, lang))}</span></p>
      ${elevationSvg(route, lang)}
      <p class="sun-line">${esc(t.sunrise)} ${SUN.sunrise} · ${esc(t.sunset)} ${SUN.sunset}${latestStart(route) ? ` · ${esc(t.latestStart(latestStart(route)))}` : ""}</p>
      <p class="desc">${esc(lang === "zh" ? route.descZh : route.descEn)}</p>
      ${swapped ? `<p class="swap-note">${esc(isRoundTrip(route) ? t.swappedRoundTripNote : t.swappedNote)}</p>` : ""}
      <div class="actions">
        <a class="btn primary" href="${esc(mapsUrl(r))}" target="_blank" rel="noreferrer"
           aria-label="${esc(t.maps)}：${esc(name)}">${ICONS.nav}${esc(t.maps)}</a>
        <button type="button" class="btn${isSaved ? " saved" : ""}" data-save="${esc(route.id)}"
           aria-pressed="${isSaved}" aria-label="${esc(isSaved ? t.saved : t.save)}：${esc(name)}">
           ${isSaved ? ICONS.bookmarkCheck : ICONS.bookmark}${esc(isSaved ? t.saved : t.save)}</button>
        <button type="button" class="btn${swapped ? " swap-active" : ""}" data-swap="${esc(route.id)}"
           aria-pressed="${swapped}" aria-label="${esc(swapped ? t.swapRestore : t.swap)}：${esc(name)}">
           ${ICONS.swap}${esc(swapped ? t.swapRestore : t.swap)}</button>
        ${source}
      </div>
      <div class="actions">
        <a class="btn" href="${esc(transitUrl(r.startCoord))}" target="_blank" rel="noreferrer">${esc(t.transitStart)}</a>
        <a class="btn" href="${esc(transitUrl(r.endCoord))}" target="_blank" rel="noreferrer">${esc(t.transitEnd)}</a>
        <button type="button" class="btn${state.compareIds.includes(route.id) ? " swap-active" : ""}" data-compare="${esc(route.id)}" aria-pressed="${state.compareIds.includes(route.id)}">${esc(state.compareIds.includes(route.id) ? t.compareRemove : t.compare)}</button>
        <button type="button" class="btn" data-share="${esc(route.id)}">${esc(t.shareCopy)}</button>
        <button type="button" class="btn" data-gpx="${esc(route.id)}">${esc(t.gpx)}</button>
      </div>
      <p class="note">${esc(t.transitNote)} ${esc(t.gpxNote)}</p>
    </div>
  </article>`;
}

function renderResults() {
  const t = STR[state.lang];
  const matches = matchedRoutes();
  const shown = state.count === 0 ? matches : matches.slice(0, state.count);
  $("results-title").textContent = t.results(shown.length, matches.length);
  const shuffleBtn = $("shuffle-btn");
  shuffleBtn.hidden = !(matches.length > shown.length);
  shuffleBtn.innerHTML = ICONS.shuffle + esc(t.shuffle);
  $("cards").innerHTML = shown.map(cardHtml).join("");
  $("cards").querySelectorAll("[data-save]").forEach((btn) => {
    btn.addEventListener("click", () => toggleSave(btn.getAttribute("data-save")));
  });
  $("cards").querySelectorAll("[data-swap]").forEach((btn) => {
    btn.addEventListener("click", () => toggleSwap(btn.getAttribute("data-swap"), "cards"));
  });
  $("cards").querySelectorAll("[data-compare]").forEach((btn) => {
    btn.addEventListener("click", () => toggleCompare(btn.getAttribute("data-compare")));
  });
  $("cards").querySelectorAll("[data-share]").forEach((btn) => {
    btn.addEventListener("click", () => shareRoute(btn.getAttribute("data-share")));
  });
  $("cards").querySelectorAll("[data-gpx]").forEach((btn) => {
    btn.addEventListener("click", () => downloadGpx(btn.getAttribute("data-gpx")));
  });
}

function savedRoutes() {
  return state.savedIds
    .map((id) => ROUTES.find((r) => r.id === id))
    .filter(Boolean)
    .sort((a, b) =>
      Number(Boolean(state.savedMeta[b.id]?.fav)) - Number(Boolean(state.savedMeta[a.id]?.fav)));
}

function renderSaved() {
  const t = STR[state.lang];
  const lang = state.lang;
  const list = savedRoutes();
  $("saved-section").setAttribute("aria-label", t.savedTitle);
  $("saved-title").innerHTML =
    `<span aria-hidden="true">${ICONS.bookmarkCheck}</span>${esc(t.savedTitle)}` +
    (list.length ? `<span class="count-pill">${list.length}</span>` : "");
  $("saved-note").textContent = t.savedNote;
  const both = (zh, en) => (lang === "zh" ? `${zh} ${en}` : `${en} ${zh}`);
  if (!list.length) {
    $("saved-body").innerHTML = `<p class="empty">${esc(t.savedEmpty)}</p>`;
  } else {
    $("saved-body").innerHTML =
      "<ul>" +
      list
        .map((s) => {
          const name = lang === "zh" ? s.nameZh : s.nameEn;
          const r = orientedRoute(s);
          const swapped = isSwapped(s);
          const via = r.viaZh || r.viaEn
            ? `<span class="arrow" aria-hidden="true">→</span><span class="slabel">${esc(t.via)}：</span>${esc(both(r.viaZh ?? "", r.viaEn ?? ""))}`
            : "";
          return `<li>
            <div class="shead">
              <div>
                <h3 class="font-display">${esc(name)}</h3>
                <p class="ssub">${esc(regionLabel(s.region, lang))} · ${esc(lang === "zh" ? s.mountainZh : s.mountainEn)} ·
                  ${esc(t.hikingTime)} ${esc(t.approx)} ${esc(t.duration(s.durationMin))}${s.estimated ? ` (${esc(t.est)})` : ""} ·
                  ${esc(t.trailDistance)} ${esc(t.distance(s.distanceKm))} ·
                  ${esc(t.mapsTime)} ${esc(t.approx)} ${esc(t.duration(mapsDurationMin(s)))} · ${esc(t.distance(s.mapsDistanceKm))} ·
                  ${esc(t.difficulty[s.difficulty])}</p>
              </div>
              <div class="spills">
                <span class="type-pill">${isRoundTrip(s) ? ICONS.repeat : ICONS.arrow}${esc(routeTypeLabel(s, lang))}</span>
                ${swapped ? `<span class="type-pill">${ICONS.swap}${esc(t.swappedBadge)}</span>` : ""}
                <span class="badge diff ${s.difficulty}" style="position:static">${esc(t.difficulty[s.difficulty])}</span>
              </div>
            </div>
            <p class="sroute"><span class="slabel">${esc(t.start)}：</span>${esc(both(r.startZh, r.startEn))}${via}<span class="arrow" aria-hidden="true">→</span><span class="slabel">${esc(t.end)}：</span>${esc(both(r.endZh, r.endEn))}</p>
            <p class="sdesc">${esc(lang === "zh" ? s.descZh : s.descEn)}</p>
            ${swapped ? `<p class="swap-note">${esc(isRoundTrip(s) ? t.swappedRoundTripNote : t.swappedNote)}</p>` : ""}
            <p class="toilet-line"><span class="${hasToilet(s) ? "yes" : "no"}">${ICONS.toilet}</span><span>${esc(toiletText(r, lang))}</span></p>
            <div class="actions">
              <a class="btn primary" href="${esc(mapsUrl(r))}" target="_blank" rel="noreferrer"
                 aria-label="${esc(t.maps)}：${esc(name)}">${ICONS.nav}${esc(t.maps)}</a>
              <button type="button" class="btn${swapped ? " swap-active" : ""}" data-swap="${esc(s.id)}"
                 aria-pressed="${swapped}" aria-label="${esc(swapped ? t.swapRestore : t.swap)}：${esc(name)}">
                 ${ICONS.swap}${esc(swapped ? t.swapRestore : t.swap)}</button>
              <button type="button" class="btn" data-remove="${esc(s.id)}"
                 aria-label="${esc(t.remove)}：${esc(name)}">${ICONS.trash}${esc(t.remove)}</button>
              <button type="button" class="btn${state.savedMeta[s.id]?.fav ? " saved" : ""}" data-fav="${esc(s.id)}" aria-pressed="${Boolean(state.savedMeta[s.id]?.fav)}">${state.savedMeta[s.id]?.fav ? "★" : "☆"} ${esc(t.favourite)}</button>
              <button type="button" class="btn" data-share="${esc(s.id)}">${esc(t.shareCopy)}</button>
              <button type="button" class="btn" data-gpx="${esc(s.id)}">${esc(t.gpx)}</button>
            </div>
            <label class="note-label"><span>${esc(t.notePh)}</span>
              <textarea data-note="${esc(s.id)}" rows="2" placeholder="${esc(t.notePh)}">${esc(state.savedMeta[s.id]?.note || "")}</textarea>
            </label>
          </li>`;
        })
        .join("") +
      "</ul>";
    $("saved-body").querySelectorAll("[data-remove]").forEach((btn) => {
      btn.addEventListener("click", () => toggleSave(btn.getAttribute("data-remove")));
    });
    $("saved-body").querySelectorAll("[data-swap]").forEach((btn) => {
      btn.addEventListener("click", () => toggleSwap(btn.getAttribute("data-swap"), "saved-body"));
    });
    $("saved-body").querySelectorAll("[data-fav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-fav");
        state.savedMeta[id] = { ...(state.savedMeta[id] || {}), fav: !state.savedMeta[id]?.fav };
        saveSettings(); renderSaved();
      });
    });
    $("saved-body").querySelectorAll("[data-note]").forEach((ta) => {
      ta.addEventListener("change", () => {
        const id = ta.getAttribute("data-note");
        state.savedMeta[id] = { ...(state.savedMeta[id] || {}), note: ta.value };
        saveSettings(); showNotice(STR[state.lang].saved);
      });
    });
    $("saved-body").querySelectorAll("[data-share]").forEach((btn) => {
      btn.addEventListener("click", () => shareRoute(btn.getAttribute("data-share")));
    });
    $("saved-body").querySelectorAll("[data-gpx]").forEach((btn) => {
      btn.addEventListener("click", () => downloadGpx(btn.getAttribute("data-gpx")));
    });
  }
  $("export-row").hidden = false;
  $("copy-btn").textContent = t.copyList;
  $("copy-btn").disabled = !list.length;
  $("download-btn").textContent = t.downloadList;
  $("download-btn").disabled = !list.length;
  $("export-json-btn").textContent = t.exportJson;
  $("export-json-btn").disabled = !list.length;
  $("import-json-btn").textContent = t.importJson;
}

function toggleSave(id) {
  const i = state.savedIds.indexOf(id);
  if (i >= 0) state.savedIds.splice(i, 1);
  else state.savedIds.push(id);
  saveSettings();
  hideNotice();
  renderResults();
  renderSaved();
}

function savedListText() {
  const t = STR[state.lang];
  const lang = state.lang;
  const lines = [lang === "zh" ? "香港行山路線建議 — 我儲存嘅路線" : "Hong Kong Hiking Routes — My saved routes", ""];
  savedRoutes().forEach((s, i) => {
    const name = lang === "zh" ? s.nameZh : s.nameEn;
    const r = orientedRoute(s);
    lines.push(`${i + 1}. ${name}${isSwapped(s) ? ` (${t.swappedBadge})` : ""}`);
    lines.push(
      `   ${regionLabel(s.region, lang)} · ${lang === "zh" ? s.mountainZh : s.mountainEn} · ${t.difficulty[s.difficulty]} · ${routeTypeLabel(s, lang)}`,
    );
    lines.push(
      `   ${t.hikingTime} ${t.approx} ${t.duration(s.durationMin)}${s.estimated ? ` (${t.est})` : ""} · ${t.trailDistance} ${t.distance(s.distanceKm)} · ${t.mapsTime} ${t.approx} ${t.duration(mapsDurationMin(s))} · ${t.distance(s.mapsDistanceKm)}`,
    );
    lines.push(`   ${t.start}：${lang === "zh" ? r.startZh : r.startEn}`);
    if (r.viaZh || r.viaEn) lines.push(`   ${t.via}：${lang === "zh" ? r.viaZh : r.viaEn}`);
    lines.push(`   ${t.end}：${lang === "zh" ? r.endZh : r.endEn}`);
    lines.push(`   ${toiletText(r, lang)}`);
    if (state.savedMeta[s.id]?.note) lines.push(`   ${state.savedMeta[s.id].note}`);
    lines.push(`   ${lang === "zh" ? s.descZh : s.descEn}`);
    lines.push(`   ${t.maps}：${mapsUrl(r)}`);
    lines.push("");
  });
  return lines.join("\n");
}

function showNotice(msg) {
  const n = $("notice");
  n.textContent = msg;
  n.hidden = false;
}
function hideNotice() {
  $("notice").hidden = true;
}

function renderChrome() {
  const t = STR[state.lang];
  const lang = state.lang;
  document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
  $("brand").textContent = lang === "zh" ? "香港行山路線建議" : "Hong Kong Hiking Routes";
  $("hero-img").alt = lang === "zh" ? "龍脊山徑望向石澳海灣" : "Dragon's Back ridge trail above Shek O";
  $("hero-title").textContent = t.heroTitle;
  $("hero-sub").textContent = t.heroSub;
  $("lang-zh").setAttribute("aria-pressed", String(lang === "zh"));
  $("lang-en").setAttribute("aria-pressed", String(lang === "en"));
  $("footer-text").textContent = t.footer;
  $("footer-source").innerHTML = esc(t.footerSource) + ICONS.external;
  $("help-btn").textContent = t.help;
  $("help-title").textContent = t.helpTitle;
  $("help-close").textContent = t.close;
  $("copy-close").textContent = t.close;
  $("help-body").innerHTML = t.helpSections.map(([h, b]) =>
    `<h3>${esc(h)}</h3><p>${esc(b)}</p>`).join("");
}

function render() {
  saveSettings();
  renderChrome();
  renderFilters();
  renderResults();
  renderCompare();
  renderSaved();
  renderWeather();
}

$("lang-zh").addEventListener("click", () => { state.lang = "zh"; render(); });
$("lang-en").addEventListener("click", () => { state.lang = "en"; render(); });
$("min-time").addEventListener("change", (e) => {
  state.minMin = Number(e.target.value);
  if (state.maxMin > 0 && state.minMin > state.maxMin) state.maxMin = state.minMin;
  state.shuffleSeed = 0; render();
});
$("max-time").addEventListener("change", (e) => {
  state.maxMin = Number(e.target.value);
  if (state.maxMin > 0 && state.maxMin < state.minMin) state.minMin = state.maxMin;
  state.shuffleSeed = 0; render();
});
$("mountain").addEventListener("change", (e) => {
  state.mountain = e.target.value; state.shuffleSeed = 0; render();
});
$("count").addEventListener("change", (e) => {
  state.count = Number(e.target.value); renderResults();
});
$("shuffle-btn").addEventListener("click", () => {
  state.shuffleSeed += 1; renderResults();
});
$("peak-search").addEventListener("input", (e) => {
  state.search = e.target.value; state.shuffleSeed = 0;
  saveSettings(); renderResults();
});
$("sort").addEventListener("change", (e) => {
  state.sort = e.target.value; state.shuffleSeed = 0; render();
});
$("help-btn").addEventListener("click", () => {
  const d = $("help-dialog");
  if (typeof d.showModal === "function") d.showModal();
});
$("help-close").addEventListener("click", () => $("help-dialog").close());
$("copy-close").addEventListener("click", () => $("copy-dialog").close());
$("compare-clear").addEventListener("click", () => {
  state.compareIds = []; saveSettings(); renderResults(); renderCompare();
});
$("export-json-btn").addEventListener("click", () => {
  const data = {
    app: "hk-hiking", version: 1, exportedAt: new Date().toISOString(),
    savedIds: state.savedIds, swappedIds: state.swappedIds, savedMeta: state.savedMeta,
  };
  downloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    state.lang === "zh" ? "香港行山路線-儲存清單.json" : "hong-kong-hiking-saved-routes.json");
});
$("import-json-btn").addEventListener("click", () => $("import-file").click());
$("import-file").addEventListener("change", async (e) => {
  const file = e.target.files && e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    const ids = Array.isArray(data.savedIds) ? data.savedIds : null;
    if (!ids) throw new Error("bad format");
    const valid = ids.filter((id) => ROUTES.some((r) => r.id === id));
    state.savedIds = [...new Set([...state.savedIds, ...valid])];
    if (Array.isArray(data.swappedIds))
      state.swappedIds = [...new Set([...state.swappedIds,
        ...data.swappedIds.filter((id) => ROUTES.some((r) => r.id === id))])];
    if (data.savedMeta && typeof data.savedMeta === "object")
      state.savedMeta = { ...state.savedMeta, ...data.savedMeta };
    saveSettings(); render();
    showNotice(STR[state.lang].imported(valid.length));
  } catch (err) {
    showNotice(STR[state.lang].importFail);
  }
});
$("copy-btn").addEventListener("click", async () => {
  const t = STR[state.lang];
  try {
    await navigator.clipboard.writeText(savedListText());
    showNotice(t.copied);
  } catch (err) {
    const ta = document.createElement("textarea");
    ta.value = savedListText();
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    if (ok) showNotice(t.copied); else showCopyFallback(savedListText());
  }
});
$("download-btn").addEventListener("click", () => {
  const blob = new Blob([savedListText()], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = state.lang === "zh" ? "香港行山路線-儲存清單.txt" : "hong-kong-hiking-saved-routes.txt";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
});

loadSettings();
keepMountainIfValid();
render();

/* Font size control: small / medium / large, remembered in localStorage. */
(function(){
  var KEY="font-size", sizes=["small","medium","large"];
  function apply(size){
    if(sizes.indexOf(size)<0) size="medium";
    document.documentElement.setAttribute("data-font-size",size);
    var btns=document.querySelectorAll(".font-size-control button");
    for(var i=0;i<btns.length;i++)
      btns[i].setAttribute("aria-pressed",btns[i].getAttribute("data-size")===size?"true":"false");
    return size;
  }
  var saved=null;
  try{
    var shared={s:"small",m:"medium",l:"large"}[localStorage.getItem("dixonary-font-size")];
    saved=shared || localStorage.getItem(KEY) || "medium";
    localStorage.setItem("dixonary-font-size",{small:"s",medium:"m",large:"l"}[saved] || "m");
  }catch(e){}
  var control=document.createElement("div");
  control.className="font-size-control";
  control.setAttribute("role","group");
  control.setAttribute("aria-label","字體大小 Font size");
  [["small","小","Small"],["medium","中","Medium"],["large","大","Large"]].forEach(function(item){
    var b=document.createElement("button");
    b.type="button";
    b.textContent=item[1];
    b.title=item[2];
    b.setAttribute("data-size",item[0]);
    b.setAttribute("aria-label","字體"+item[1]+" Font size "+item[2].toLowerCase());
    b.addEventListener("click",function(){
      apply(item[0]);
      try{
        localStorage.setItem("dixonary-font-size",{small:"s",medium:"m",large:"l"}[item[0]]);
        localStorage.setItem(KEY,item[0]);
      }catch(e){}
    });
    control.appendChild(b);
  });
  document.body.appendChild(control);
  apply(saved);
})();


/* PWA (GitHub version): installable + offline catalogue cache. */
if ("serviceWorker" in navigator && window.isSecureContext) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}
