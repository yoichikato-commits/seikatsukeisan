// お年玉 相場計算
// base=目安の範囲、typical=目安額（調査で最も多かった金額帯に合わせる）。変えるときは pages/otoshidama.html の表・文章も直す
var OTO_AGES = [
  {key:"pre",   label:"未就学児（0〜6歳）",      base:[500,1000], typical:1000},
  {key:"e1",    label:"小学1〜3年生",            base:[1000,3000], typical:3000},
  {key:"e4",    label:"小学4〜6年生",            base:[3000,5000], typical:5000},
  {key:"jh",    label:"中学生",                  base:[5000,5000], typical:5000},
  {key:"hs",    label:"高校生",                  base:[5000,10000], typical:10000},
  {key:"uni",   label:"大学生・専門学校生",      base:[10000,10000], typical:10000}
];
var OTO_REL = {
  own:     {label:"自分の子・孫", factor:1},
  kin:     {label:"甥・姪など親戚の子", factor:1},
  friend:  {label:"友人・知人の子", factor:0.6}
};
var OTO_STEPS = [500,1000,2000,3000,5000,10000,15000,20000,30000];

function otoSnap(x){
  var best = OTO_STEPS[0];
  for (var i=0;i<OTO_STEPS.length;i++){ if (Math.abs(OTO_STEPS[i]-x) <= Math.abs(best-x)) best = OTO_STEPS[i]; }
  return best;
}

function otoCalc(ageKey, relKey){
  var a = OTO_AGES.filter(function(x){ return x.key === ageKey; })[0];
  var f = OTO_REL[relKey].factor;
  var min = otoSnap(a.base[0]*f), max = otoSnap(a.base[1]*f);
  if (min > max) min = max;
  return {min:min, max:max, target:otoSnap(a.typical*f)};
}

// 必要なお札・硬貨の枚数（新札を用意する目安）
function otoBills(amounts){
  var c = {"10000":0,"5000":0,"1000":0,"500":0};
  amounts.forEach(function(v){
    [10000,5000,1000,500].forEach(function(d){ while (v >= d){ c[String(d)]++; v -= d; } });
  });
  return c;
}

if (typeof document !== "undefined") (function(){
  var $ = function(id){ return document.getElementById(id); };
  var KEY = "otoshidama-list-v1";
  OTO_AGES.forEach(function(a){ var o=document.createElement("option"); o.value=a.key; o.textContent=a.label; $("age").appendChild(o); });
  Object.keys(OTO_REL).forEach(function(k){ var o=document.createElement("option"); o.value=k; o.textContent=OTO_REL[k].label; $("rel").appendChild(o); });
  var last = null;
  $("calc").addEventListener("click", function(){
    var r = otoCalc($("age").value, $("rel").value);
    r.age = $("age").value; r.rel = $("rel").value; r.name = $("name").value.trim();
    last = r;
    $("rMain").textContent = "約 " + yen(r.target);
    $("rRange").textContent = r.min === r.max ? "多くの家庭で " + yen(r.min) + " 前後です" : "目安の範囲：" + yen(r.min) + "〜" + yen(r.max);
    $("result").style.display = "block";
    if (!window.__init) $("result").scrollIntoView({behavior:"smooth", block:"start"});
  });
  function render(){
    var a = loadList(KEY), el = $("list");
    if (!a.length){ el.innerHTML = '<p class="empty">まだありません。「リストに追加」で、あげる相手をまとめて予算を出せます。</p>'; $("bills").textContent=""; return; }
    var total = 0, h = '<table><tr><th>相手</th><th>学年</th><th class="n">金額</th><th></th></tr>';
    a.forEach(function(r,i){
      total += r.target;
      var ageLabel = OTO_AGES.filter(function(x){return x.key===r.age;})[0].label.replace(/（.*）/,"");
      h += "<tr><td>" + (r.name ? escapeHtml(r.name) : "（名前なし）") + "</td><td>" + ageLabel + "</td><td class='n'><input type='number' step='500' min='0' value='" + r.target + "' data-i='" + i + "' class='amt' style='width:6.5em;padding:4px;font-size:14px;text-align:right'></td><td><button class='del' data-i='" + i + "' aria-label='削除'>×</button></td></tr>";
    });
    h += "<tr class='tot'><td colspan='2'>合計（" + a.length + "人）</td><td class='n'>" + yen(total) + "</td><td></td></tr></table>";
    el.innerHTML = h;
    var b = otoBills(a.map(function(r){ return r.target; }));
    var names = {"10000":"一万円札","5000":"五千円札","1000":"千円札","500":"500円玉"}, parts = [];
    ["10000","5000","1000","500"].forEach(function(d){ if (b[d]) parts.push(names[d] + " " + b[d] + "枚"); });
    $("bills").textContent = "用意するお金の目安：" + parts.join("、") + "／ポチ袋 " + a.length + "枚";
    Array.prototype.forEach.call(el.querySelectorAll(".del"), function(x){ x.addEventListener("click", function(){ var a=loadList(KEY); a.splice(+x.dataset.i,1); saveList(KEY,a); render(); }); });
    Array.prototype.forEach.call(el.querySelectorAll(".amt"), function(x){ x.addEventListener("change", function(){ var a=loadList(KEY); a[+x.dataset.i].target = Math.max(0, parseInt(x.value,10)||0); saveList(KEY,a); render(); }); });
  }
  $("add").addEventListener("click", function(){ if(!last) return; var a=loadList(KEY); a.push(last); saveList(KEY,a); render(); $("add").textContent="追加しました"; setTimeout(function(){ $("add").textContent="リストに追加"; },1200); });
  $("clear").addEventListener("click", function(){ saveList(KEY, []); render(); });
  $("shop").href = rakutenSearchUrl("ポチ袋");
  render();
})();
if (typeof module !== "undefined") module.exports = {otoCalc:otoCalc, otoBills:otoBills};
