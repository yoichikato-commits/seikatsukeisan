// 壁紙（クロス）の必要量計算
// 考え方：壁の周囲の長さを壁紙の幅で割って「何枚（何列）必要か」を出し、
// 1枚あたりの長さ（天井高＋上下の切りしろ＋柄合わせ分）をかけて合計メートル数を出す。
var KB_ROOMS = [
  {label:"4.5畳（約2.7m×2.7m）", w:2.7, d:2.7},
  {label:"6畳（約2.7m×3.6m）",   w:2.7, d:3.6},
  {label:"8畳（約3.6m×3.6m）",   w:3.6, d:3.6},
  {label:"10畳（約3.6m×4.5m）",  w:3.6, d:4.5},
  {label:"12畳（約3.6m×5.4m）",  w:3.6, d:5.4},
  {label:"自分で入力", w:0, d:0}
];

function kbCalc(o){
  // o: {w, d, h (m), rollWidth (m), repeat (cm), walls: "all"|"one", oneWallWidth (m), bigWindows, smallWindows, ceiling (bool)}
  var trim = 0.1;                          // 上下の切りしろ 合計10cm
  var rep = (o.repeat || 0) / 100;          // 柄リピート（m）
  var stripLen = o.h + trim + rep;          // 1枚あたりの長さ
  var perimeter = o.walls === "one" ? o.oneWallWidth : 2 * (o.w + o.d);
  var strips = Math.ceil(perimeter / o.rollWidth);
  var wallM = strips * stripLen;
  // 窓の分（窓の幅にまるごと収まる枚数 × 窓の高さ）を差し引く。掃き出し窓1.7×1.8m、腰窓1.7×1.1m
  var save = 0;
  var perWin = Math.floor(1.7 / o.rollWidth);
  save += (o.bigWindows || 0) * perWin * 1.8;
  save += (o.smallWindows || 0) * perWin * 1.1;
  wallM = Math.max(0, wallM - save);
  var ceilM = 0, ceilStrips = 0;
  if (o.ceiling){
    var shortSide = Math.min(o.w, o.d), longSide = Math.max(o.w, o.d);
    ceilStrips = Math.ceil(shortSide / o.rollWidth);
    ceilM = ceilStrips * (longSide + trim + rep);
  }
  var total = wallM + ceilM;
  var withSpare = Math.ceil(total * 1.1);   // 失敗や補修用に1割の予備
  return {strips:strips, stripLen:Math.round(stripLen*100)/100, wallM:Math.round(wallM*10)/10, ceilM:Math.round(ceilM*10)/10,
          ceilStrips:ceilStrips, total:Math.round(total*10)/10, buy:withSpare, area:Math.round((perimeter*o.h + (o.ceiling ? o.w*o.d : 0))*10)/10};
}

if (typeof document !== "undefined") (function(){
  var $ = function(id){ return document.getElementById(id); };
  KB_ROOMS.forEach(function(r,i){ var o=document.createElement("option"); o.value=i; o.textContent=r.label; $("room").appendChild(o); });
  $("room").value = "1";
  function syncRoom(){
    var r = KB_ROOMS[+$("room").value];
    if (r.w){ $("w").value = r.w; $("d").value = r.d; }
  }
  $("room").addEventListener("change", syncRoom); syncRoom();
  function syncWalls(){ $("oneWrap").style.display = $("walls").value === "one" ? "block" : "none"; $("roomWrap").style.display = $("walls").value === "one" ? "none" : "block"; }
  $("walls").addEventListener("change", syncWalls); syncWalls();
  $("calc").addEventListener("click", function(){
    var o = {w:parseFloat($("w").value), d:parseFloat($("d").value), h:parseFloat($("h").value), rollWidth:parseFloat($("roll").value)/100,
             repeat:parseFloat($("repeat").value)||0, walls:$("walls").value, oneWallWidth:parseFloat($("oneW").value),
             bigWindows:parseInt($("bigWin").value,10)||0, smallWindows:parseInt($("smallWin").value,10)||0, ceiling:$("ceiling").checked};
    if (o.walls === "one" ? !(o.oneWallWidth > 0) : !(o.w > 0 && o.d > 0)) return;
    if (o.walls === "one") { o.w = 0; o.d = 0; o.ceiling = false; }
    if (!(o.h > 0)) { $("h").focus(); return; }
    var r = kbCalc(o);
    $("rMain").textContent = "約 " + r.buy + " m";
    $("rRange").textContent = "必要量 " + r.total + " m に、失敗や補修用の予備1割を足した長さです";
    $("rStrips").textContent = r.strips + " 枚（1枚 " + r.stripLen + " m）";
    $("rWall").textContent = r.wallM + " m";
    $("rCeil").textContent = o.ceiling ? r.ceilM + " m（" + r.ceilStrips + " 枚）" : "なし";
    $("rArea").textContent = "約 " + r.area + " ㎡";
    $("rShop").href = rakutenSearchUrl("壁紙 のり付き " + r.buy + "m");
    $("rShop2").href = rakutenSearchUrl("壁紙 道具セット");
    $("result").style.display = "block";
    if (!window.__init) $("result").scrollIntoView({behavior:"smooth", block:"start"});
  });
})();
if (typeof module !== "undefined") module.exports = {kbCalc:kbCalc};
