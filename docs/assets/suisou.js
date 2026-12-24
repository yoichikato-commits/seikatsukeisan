// 水槽の水量・底砂・ヒーター計算
var SS_PRESETS = [
  {label:"30cmキューブ（30×30×30cm）", w:30, d:30, h:30, t:5},
  {label:"45cm水槽（45×27×30cm）",     w:45, d:27, h:30, t:5},
  {label:"60cm規格水槽（60×30×36cm）", w:60, d:30, h:36, t:5},
  {label:"60cmワイド（60×45×45cm）",   w:60, d:45, h:45, t:6},
  {label:"90cm水槽（90×45×45cm）",     w:90, d:45, h:45, t:8},
  {label:"120cm水槽（120×45×45cm）",   w:120, d:45, h:45, t:10},
  {label:"自分で入力", w:0, d:0, h:0, t:5}
];
var SS_SUBSTRATE = {
  soil:   {label:"ソイル（水草・エビ向け）", density:1.0},
  gravel: {label:"大磯砂・砂利",             density:1.6},
  sand:   {label:"田砂・細かい砂",           density:1.5}
};
var SS_HEATERS = [30, 50, 80, 100, 120, 150, 160, 200, 220, 300, 400, 500];

function ssCalc(o){
  // o: {w,d,h (cm 外寸), t (mm ガラス厚), gap (cm 水面〜ふち), sub (cm 底砂の厚さ), subType}
  var t = o.t / 10;
  var iw = o.w - 2*t, id = o.d - 2*t, ih = o.h - t;        // 内寸（底ガラス1枚分を引く）
  var gross = iw * id * ih / 1000;                           // 満水時（L）
  var subL = iw * id * o.sub / 1000;                         // 底砂の体積（L）
  var waterH = Math.max(0, ih - o.gap - o.sub);
  var water = iw * id * waterH / 1000 + subL * 0.3;          // 砂のすき間にも水が入る（約3割）
  var subKg = subL * SS_SUBSTRATE[o.subType].density;
  var heaterNeed = water * 2;                                // 室温が10℃前後まで下がる部屋で1Lあたり約2W
  var heater = SS_HEATERS.filter(function(x){ return x >= heaterNeed; })[0] || SS_HEATERS[SS_HEATERS.length-1];
  return {gross:Math.round(gross*10)/10, water:Math.round(water*10)/10, subL:Math.round(subL*10)/10, subKg:Math.round(subKg*10)/10,
          heater:heater, filterMin:Math.round(water*5), filterMax:Math.round(water*10), fish:Math.floor(water), weight:Math.round(water + subKg)};
}

if (typeof document !== "undefined") (function(){
  var $ = function(id){ return document.getElementById(id); };
  SS_PRESETS.forEach(function(p,i){ var o=document.createElement("option"); o.value=i; o.textContent=p.label; $("preset").appendChild(o); });
  Object.keys(SS_SUBSTRATE).forEach(function(k){ var o=document.createElement("option"); o.value=k; o.textContent=SS_SUBSTRATE[k].label; $("subType").appendChild(o); });
  $("preset").value = "2";
  function sync(){ var p = SS_PRESETS[+$("preset").value]; if (p.w){ $("w").value=p.w; $("d").value=p.d; $("h").value=p.h; $("t").value=p.t; } }
  $("preset").addEventListener("change", sync); sync();
  $("calc").addEventListener("click", function(){
    var o = {w:parseFloat($("w").value), d:parseFloat($("d").value), h:parseFloat($("h").value), t:parseFloat($("t").value)||0,
             gap:parseFloat($("gap").value)||0, sub:parseFloat($("sub").value)||0, subType:$("subType").value};
    if (!(o.w > 0 && o.d > 0 && o.h > 0)) return;
    var r = ssCalc(o);
    $("rMain").textContent = "約 " + r.water + " L";
    $("rRange").textContent = "満水時の容量は約 " + r.gross + " L（ガラスの厚みを引いた内寸で計算）";
    $("rSub").textContent = "約 " + r.subL + " L（約 " + r.subKg + " kg）";
    $("rHeater").textContent = r.heater + " W 前後";
    $("rFilter").textContent = "1時間あたり " + r.filterMin + "〜" + r.filterMax + " L";
    $("rFish").textContent = "体長3cmほどの小型魚なら " + Math.floor(r.fish/3) + " 匹程度まで";
    $("rWeight").textContent = "約 " + r.weight + " kg（水槽・機材の重さは別）";
    $("rShop").href = rakutenSearchUrl(o.subType === "soil" ? "ソイル 水草 " + Math.ceil(r.subL) + "L" : "大磯砂 " + Math.ceil(r.subKg) + "kg");
    $("rShop2").href = rakutenSearchUrl("水槽 ヒーター " + r.heater + "W");
    $("result").style.display = "block";
    if (!window.__init) $("result").scrollIntoView({behavior:"smooth", block:"start"});
  });
})();
if (typeof module !== "undefined") module.exports = {ssCalc:ssCalc};
