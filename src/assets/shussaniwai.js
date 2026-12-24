// 出産祝いの相場計算。[下限, 上限, 目安]
var SI_REL = {
  child:    {label:"自分の子ども（孫が生まれた）", amt:[30000,100000,50000]},
  sibling:  {label:"兄弟・姉妹",       amt:[10000,30000,10000]},
  relative: {label:"いとこ・甥・姪などの親戚", amt:[5000,10000,10000]},
  friend:   {label:"友人",             amt:[5000,10000,5000]},
  close:    {label:"とても親しい友人", amt:[10000,10000,10000]},
  boss:     {label:"職場の上司",       amt:[5000,10000,5000]},
  coworker: {label:"職場の同僚・部下", amt:[3000,5000,5000]},
  acquaint: {label:"知人・ご近所",     amt:[3000,5000,3000]}
};

function siCalc(relKey, opts){
  var a = SI_REL[relKey].amt, min = a[0], max = a[1], target = a[2];
  var notes = [];
  if (opts.twins){ min = Math.round(min*1.5/1000)*1000; max = Math.round(max*1.5/1000)*1000; target = Math.round(target*1.5/1000)*1000; notes.push("双子の場合は、1人分の1.5倍ほどにするのが一般的です。品物なら2人分そろえると喜ばれます。"); }
  if (opts.joint){ notes.push("職場などで連名にする場合は、1人1,000〜3,000円を集めて、まとめて品物を贈ることが多いです。"); }
  if (opts.second){ notes.push("2人目以降の出産でも、1人目と同じ金額にするのがマナーです。上の子にちょっとしたプレゼントを添えると喜ばれます。"); }
  if (target === 4000 || target === 9000) target += 1000;
  notes.push("お祝いをいただいた側は、半額程度の内祝いを返すのが一般的です。高額すぎると相手の負担になることもあります。");
  return {min:min, max:max, target:target, notes:notes};
}

if (typeof document !== "undefined") (function(){
  var $ = function(id){ return document.getElementById(id); };
  Object.keys(SI_REL).forEach(function(k){ var o=document.createElement("option"); o.value=k; o.textContent=SI_REL[k].label; $("rel").appendChild(o); });
  $("rel").value = "friend";
  $("calc").addEventListener("click", function(){
    var r = siCalc($("rel").value, {twins:$("twins").checked, joint:$("joint").checked, second:$("second").checked});
    $("rMain").textContent = "約 " + yen(r.target);
    $("rRange").textContent = r.min === r.max ? "多くの人が " + yen(r.min) + " ほどを贈ります" : "相場の範囲：" + yen(r.min) + "〜" + yen(r.max);
    $("rNote").textContent = r.notes.join(" ");
    $("rShop").href = rakutenSearchUrl("出産祝い ギフト", Math.round(r.target*0.8), Math.round(r.target*1.2));
    $("rShopSub").textContent = yen(Math.round(r.target*0.8)) + "〜" + yen(Math.round(r.target*1.2)) + " の出産祝いギフト";
    $("result").style.display = "block";
    if (!window.__init) $("result").scrollIntoView({behavior:"smooth", block:"start"});
  });
})();
if (typeof module !== "undefined") module.exports = {siCalc:siCalc};
