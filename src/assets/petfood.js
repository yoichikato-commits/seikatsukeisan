// 犬・猫の1日のフード量計算（RER×係数）
// RER（安静時エネルギー要求量）= 70 × 体重kg^0.75
var PF_STAGES = {
  dog: [
    {key:"puppy1", label:"子犬（生後4か月まで）", f:3.0},
    {key:"puppy2", label:"子犬（生後4か月〜1歳）", f:2.0},
    {key:"neut",   label:"成犬（避妊・去勢済み）", f:1.6},
    {key:"intact", label:"成犬（避妊・去勢していない）", f:1.8},
    {key:"senior", label:"シニア犬（7歳以上）", f:1.4},
    {key:"diet",   label:"減量中", f:1.0},
    {key:"active", label:"運動量がとても多い", f:3.0}
  ],
  cat: [
    {key:"kitten", label:"子猫（1歳まで）", f:2.5},
    {key:"neut",   label:"成猫（避妊・去勢済み）", f:1.2},
    {key:"intact", label:"成猫（避妊・去勢していない）", f:1.4},
    {key:"senior", label:"シニア猫（7歳以上）", f:1.1},
    {key:"diet",   label:"減量中", f:0.8}
  ]
};

function pfCalc(species, stageKey, kg, kcalPer100g, meals){
  var st = PF_STAGES[species].filter(function(s){ return s.key === stageKey; })[0];
  var rer = 70 * Math.pow(kg, 0.75);
  var der = rer * st.f;
  var grams = der / kcalPer100g * 100;
  return {rer:Math.round(rer), der:Math.round(der), grams:Math.round(grams), perMeal:Math.round(grams / meals), factor:st.f,
          monthKg: Math.round(grams * 30 / 100) / 10};
}

if (typeof document !== "undefined") (function(){
  var $ = function(id){ return document.getElementById(id); };
  function fillStages(){
    var sp = $("species").value, sel = $("stage");
    sel.innerHTML = "";
    PF_STAGES[sp].forEach(function(s){ var o=document.createElement("option"); o.value=s.key; o.textContent=s.label; sel.appendChild(o); });
    sel.value = "neut";
  }
  $("species").addEventListener("change", fillStages); fillStages();
  $("calc").addEventListener("click", function(){
    var kg = parseFloat($("kg").value), kcal = parseFloat($("kcal").value), meals = parseInt($("meals").value, 10);
    if (!(kg > 0)) { $("kg").focus(); return; }
    if (!(kcal > 0)) { $("kcal").focus(); return; }
    var sp = $("species").value;
    var r = pfCalc(sp, $("stage").value, kg, kcal, meals);
    $("rMain").textContent = "1日 約 " + r.grams + " g";
    $("rRange").textContent = "1回あたり 約 " + r.perMeal + " g（1日" + meals + "回）";
    $("rKcal").textContent = "約 " + r.der + " kcal（安静時 " + r.rer + " kcal × 係数 " + r.factor + "）";
    $("rMonth").textContent = "約 " + r.monthKg + " kg";
    $("rShop").href = rakutenSearchUrl(sp === "dog" ? "ドッグフード" : "キャットフード");
    $("rShopSub").textContent = "1か月で約" + r.monthKg + "kg使う計算です。大袋のほうが割安なことが多いです";
    $("result").style.display = "block";
    if (!window.__init) $("result").scrollIntoView({behavior:"smooth", block:"start"});
  });
})();
if (typeof module !== "undefined") module.exports = {pfCalc:pfCalc};
