// 結婚式のご祝儀 相場計算
// 金額は [20代, 30代, 40代以上] の目安
var GS_REL = {
  friend:   {label:"友人・知人",          amt:[30000,30000,30000]},
  coworker: {label:"同僚・先輩・後輩",    amt:[30000,30000,30000]},
  boss:     {label:"上司（あなたが部下）", amt:[30000,30000,30000]},
  sub:      {label:"部下（あなたが上司）", amt:[30000,30000,50000]},
  sibling:  {label:"兄弟・姉妹",          amt:[50000,50000,100000]},
  cousin:   {label:"いとこ",              amt:[30000,30000,50000]},
  nephew:   {label:"甥・姪",              amt:[30000,50000,100000]},
  relative: {label:"その他の親戚",        amt:[30000,30000,50000]}
};

function gsCalc(relKey, ageIdx, mode){
  var base = GS_REL[relKey].amt[ageIdx];
  var r = {notes:[]};
  if (mode === "couple"){
    r.amount = base === 30000 ? 50000 : 100000;
    if (base === 30000) r.notes.push("夫婦2人で出席する場合、3万円×2人ではなく5万円にまとめるのが一般的です（偶数を避けるため）。ご家族ぐるみで親しい場合は7万円にすることもあります。");
  } else if (mode === "absent"){
    r.amount = base >= 50000 ? 30000 : 10000;
    r.notes.push("招待を受けて欠席する場合は、出席する場合のおよそ1/3が目安です。挙式の1週間前までに現金書留で送るか、お祝いの品を贈ります。");
  } else if (mode === "notinvited"){
    r.amount = base >= 50000 ? 10000 : 5000;
    r.notes.push("招待されていない場合は、お祝いの気持ちとして5,000〜1万円程度、またはその金額のプレゼントを贈るのが一般的です。");
  } else {
    r.amount = base;
  }
  if (relKey === "boss") r.notes.push("目上の方へのご祝儀は、相手より立場が下でも3万円で失礼にあたりません。多く包みすぎると、かえって気を遣わせることがあります。");
  if (relKey === "sibling" && ageIdx === 0) r.notes.push("20代で兄弟姉妹の結婚式の場合、3万円にして別途お祝いの品を贈る人もいます。親と相談して決めると安心です。");
  r.envelope = r.amount >= 100000 ? "金銀や紅白の豪華な水引（あわじ結び・結び切り）、檀紙を使った大きめの袋"
             : r.amount >= 50000 ? "金銀の水引（あわじ結び・結び切り）の少し格の高い袋"
             : r.amount >= 30000 ? "紅白または金銀の水引（10本、あわじ結び・結び切り）の袋"
             : "水引が印刷されたシンプルな袋";
  r.bills = r.amount === 20000 ? "1万円札1枚＋5千円札2枚（3枚にして奇数に）" : "すべて新札で、お札の枚数は奇数に";
  return r;
}

if (typeof document !== "undefined") (function(){
  var $ = function(id){ return document.getElementById(id); };
  Object.keys(GS_REL).forEach(function(k){ var o=document.createElement("option"); o.value=k; o.textContent=GS_REL[k].label; $("rel").appendChild(o); });
  $("calc").addEventListener("click", function(){
    var r = gsCalc($("rel").value, +$("age").value, $("mode").value);
    $("rMain").textContent = yen(r.amount);
    $("rEnv").textContent = r.envelope;
    $("rBills").textContent = r.bills;
    $("rNote").textContent = r.notes.join(" ") || "金額に迷ったら、同じ式に出る友人や家族と金額をそろえておくと安心です。";
    $("rShop").href = rakutenSearchUrl(r.amount >= 50000 ? "ご祝儀袋 高額" : "ご祝儀袋");
    $("result").style.display = "block";
    if (!window.__init) $("result").scrollIntoView({behavior:"smooth", block:"start"});
  });
})();
if (typeof module !== "undefined") module.exports = {gsCalc:gsCalc};
