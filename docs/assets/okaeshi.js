var TYPES = {
  shussan: {label:"出産祝いのお返し（出産内祝い）", rate:[1/3,1/2], keyword:"出産内祝い", noshi:"紅白の蝶結び", omote:"内祝", naire:"赤ちゃんの名前（読み仮名を添える）", when:"生後1か月ごろ（お宮参りのころ）まで"},
  kekkon:  {label:"結婚祝いのお返し（結婚内祝い）", rate:[1/3,1/2], keyword:"結婚内祝い", noshi:"紅白の結び切り（10本）", omote:"内祝 または 寿", naire:"新しい姓、または夫婦の名前を連名で", when:"挙式後、またはお祝いを受け取ってから1か月以内"},
  koden:   {label:"香典のお返し（香典返し）", rate:[1/3,1/2], keyword:"香典返し", noshi:"黒白または黄白の結び切り", omote:"志（関西では満中陰志も）", naire:"喪家の姓（〇〇家）または施主の名前", when:"四十九日（忌明け）の法要後、1か月以内"},
  kaiki:   {label:"お見舞いのお返し（快気祝い）", rate:[1/3,1/2], keyword:"快気祝い", noshi:"紅白の結び切り", omote:"快気祝", naire:"本人の姓または名前", when:"退院・床上げ後10日〜1か月ごろ"},
  shinchiku:{label:"新築祝いのお返し（新築内祝い）", rate:[1/3,1/2], keyword:"新築内祝い", noshi:"紅白の蝶結び", omote:"内祝 または 新築内祝", naire:"世帯主の姓または名前", when:"入居後1〜2か月以内（新居へのお招きでお返しにすることも）"},
  nyugaku: {label:"入学・進学祝いのお返し", rate:[1/3,1/2], keyword:"入学内祝い", noshi:"紅白の蝶結び", omote:"内祝 または 入学内祝", naire:"子どもの名前（お礼状は子ども本人からも）", when:"入学後1か月以内"}
};

// 実際のギフトでよくある価格帯に寄せる
var TIERS = [500,1000,1500,2000,2500,3000,3500,5000,5500,6000,7000,8000,10000,12000,15000,20000,25000,30000,35000,50000];

function pickTier(x){
  var best = TIERS[0];
  for (var i=0;i<TIERS.length;i++){ if (Math.abs(TIERS[i]-x) < Math.abs(best-x)) best = TIERS[i]; }
  return best;
}

function calc(typeKey, amount, opts){
  var t = TYPES[typeKey];
  var res = {type:typeKey, amount:amount, skip:false, notes:[]};
  if (typeKey === "kekkon" && opts.attend){
    res.skip = true; res.min = 0; res.max = 0; res.target = 0;
    res.notes.push("結婚式でご祝儀をいただいた方には引出物がお返しになるので、内祝いは基本的に不要です。式後のお礼状や、ご祝儀が特に高額だった場合のみ品物を贈るとていねいです。");
    return res;
  }
  var lo = t.rate[0], hi = t.rate[1];
  if (opts.senior && amount >= 50000){ lo = 1/4; hi = 1/3; res.notes.push("目上の方からの高額なお祝いなので、1/4〜1/3に抑えています。お礼の気持ちは手紙や電話、近況報告で伝えると喜ばれます。"); }
  var min = round100(amount*lo), max = round100(amount*hi);
  var target = pickTier(max); // 基本は「半返し」（上限側）
  if (typeKey === "koden" && opts.sameDay){
    var sameDayValue = 2500;
    if (amount <= 10000){
      res.skip = true; res.min = 0; res.max = 0; res.target = 0;
      res.notes.push("香典が1万円以下なら、当日返し（2,000〜3,000円程度）で済んでいるので、忌明け後のお返しは基本的に不要です。");
      return res;
    }
    min = Math.max(0, round100(min - sameDayValue)); max = Math.max(0, round100(max - sameDayValue));
    target = pickTier(max);
    res.notes.push("当日返し（約2,500円と仮定）の分を差し引いた、忌明け後に贈る差額の目安です。");
  }
  if (target === 4000 || target === 9000) target += 500;
  res.min = min; res.max = max; res.target = target;
  if (String(target).charAt(0) === "4" || String(target).charAt(0) === "9") res.notes.push("「4」「9」で始まる金額は避けたほうが無難です。");
  res.notes.push("品物の金額のほか、送料・包装代は含めなくてかまいません。");
  return res;
}

function shopUrl(typeKey, min, max){ return rakutenSearchUrl(TYPES[typeKey].keyword, min, max); }

// ===== 画面 =====
if (typeof document !== "undefined") (function(){
  var $ = function(id){ return document.getElementById(id); };
  var sel = $("type");
  Object.keys(TYPES).forEach(function(k){ var o=document.createElement("option"); o.value=k; o.textContent=TYPES[k].label; sel.appendChild(o); });
  function toggle(){ $("attendWrap").style.display = sel.value==="kekkon" ? "flex":"none"; $("sameDayWrap").style.display = sel.value==="koden" ? "flex":"none"; }
  sel.addEventListener("change", toggle); toggle();

  var last = null;
  var KEY = "okaeshi-list-v1";
  function load(){ try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch(e){ return []; } }
  function save(a){ try { localStorage.setItem(KEY, JSON.stringify(a)); } catch(e){} }

  $("calc").addEventListener("click", function(){
    var amount = parseInt($("amount").value, 10);
    if (!(amount > 0)) { $("amount").focus(); return; }
    var k = sel.value, t = TYPES[k];
    var r = calc(k, amount, {senior:$("senior").checked, attend:$("attend").checked, sameDay:$("sameDay").checked});
    r.name = $("name").value.trim();
    last = r;
    $("rTitle").textContent = (r.name ? r.name + "への" : "") + t.keyword + "の目安";
    if (r.skip){ $("rMain").textContent = "お返しは基本的に不要"; $("rRange").textContent = ""; $("rShop").style.display="none"; }
    else {
      $("rMain").textContent = "約 " + yen(r.target);
      $("rRange").textContent = "目安の範囲：" + yen(r.min) + "〜" + yen(r.max) + "（いただいた " + yen(amount) + " に対して）";
      $("rShop").style.display="";
      $("rShop").href = shopUrl(k, r.min, r.max);
      $("rShopSub").textContent = t.keyword + "・" + yen(r.min) + "〜" + yen(r.max);
    }
    $("rNoshi").textContent = t.noshi; $("rOmote").textContent = t.omote; $("rNaire").textContent = t.naire; $("rWhen").textContent = t.when;
    $("rNote").textContent = r.notes.join(" ");
    $("result").style.display = "block";
    if (!window.__init) $("result").scrollIntoView({behavior:"smooth", block:"start"});
  });

  function render(){
    var a = load(), el = $("list");
    if (!a.length){ el.innerHTML = '<p class="empty">まだありません。計算結果の「リストに追加」で、相手ごとのお返しをまとめて管理できます。</p>'; return; }
    var total = 0, h = '<table><tr><th>相手</th><th>種類</th><th class="n">いただいた額</th><th class="n">お返し目安</th><th></th></tr>';
    a.forEach(function(r,i){
      total += r.target;
      h += "<tr><td>" + (r.name ? r.name.replace(/[<>&"]/g,"") : "（名前なし）") + "</td><td>" + TYPES[r.type].keyword + "</td><td class='n'>" + yen(r.amount) + "</td><td class='n'>" + (r.skip ? "不要" : yen(r.target)) + "</td><td><button class='del' data-i='" + i + "' aria-label='削除'>×</button></td></tr>";
    });
    h += "<tr class='tot'><td colspan='3'>お返しの予算合計</td><td class='n'>" + yen(total) + "</td><td></td></tr></table>";
    el.innerHTML = h;
    Array.prototype.forEach.call(el.querySelectorAll(".del"), function(b){ b.addEventListener("click", function(){ var a=load(); a.splice(+b.dataset.i,1); save(a); render(); }); });
  }
  $("add").addEventListener("click", function(){ if(!last) return; var a=load(); a.push(last); save(a); render(); $("add").textContent="追加しました"; setTimeout(function(){ $("add").textContent="リストに追加"; },1200); });
  $("clear").addEventListener("click", function(){ save([]); render(); });
  $("csv").addEventListener("click", function(){
    var a = load(); if(!a.length) return;
    var rows = [["相手","種類","いただいた額","お返し目安","下限","上限"]].concat(a.map(function(r){ return [r.name, TYPES[r.type].keyword, r.amount, r.skip?0:r.target, r.min, r.max]; }));
    var csv = "\uFEFF" + rows.map(function(r){ return r.map(function(v){ return '"' + String(v).replace(/"/g,'""') + '"'; }).join(","); }).join("\n");
    var link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([csv],{type:"text/csv"})); link.download = "okaeshi-list.csv"; link.click();
  });
  render();
})();
if (typeof module !== "undefined") module.exports = {calc:calc, shopUrl:shopUrl, pickTier:pickTier};
