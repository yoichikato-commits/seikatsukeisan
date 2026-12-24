// 香典の相場計算。金額は [20代, 30代, 40代以上] の [下限, 上限]
var KD_REL = {
  parent:   {label:"自分または配偶者の親", amt:[[30000,100000,50000],[50000,100000,100000],[100000,100000,100000]]},
  grand:    {label:"祖父母",               amt:[[10000,10000,10000],[10000,30000,30000],[30000,50000,30000]]},
  sibling:  {label:"兄弟・姉妹",           amt:[[30000,50000],[50000,50000],[50000,50000]]},
  uncle:    {label:"おじ・おば",           amt:[[10000,10000,10000],[10000,30000,10000],[10000,30000,30000]]},
  relative: {label:"その他の親戚（いとこ等）", amt:[[5000,10000],[10000,10000],[10000,10000]]},
  friend:   {label:"友人・知人",           amt:[[5000,5000],[5000,10000],[5000,10000]]},
  boss:     {label:"職場の上司",           amt:[[5000,5000],[5000,10000],[10000,10000]]},
  coworker: {label:"職場の同僚・部下",     amt:[[5000,5000],[5000,5000],[5000,10000]]},
  client:   {label:"取引先",               amt:[[5000,10000],[5000,10000],[10000,10000]]},
  neighbor: {label:"近所の方",             amt:[[3000,5000],[3000,5000],[3000,5000]]},
  family:   {label:"友人・知人の親や家族", amt:[[3000,5000],[3000,5000],[5000,10000]]}
};
var KD_RELIGION = {
  buddhist: {label:"仏式（宗派がわからない場合も）", omote:"御霊前（四十九日を過ぎた法要では御仏前）", note:"浄土真宗では亡くなった直後から「御仏前」を使います。宗派がわからないときは「御香典」と書くと宗派を問いません。"},
  shinto:   {label:"神式", omote:"御玉串料 または 御榊料", note:"蓮の花が描かれた袋は仏式用なので使いません。"},
  christian:{label:"キリスト教式", omote:"お花料（カトリックなら御ミサ料も可）", note:"白無地の封筒か、十字架や百合の花が描かれた袋を使います。"},
  unknown:  {label:"わからない", omote:"御香典 または 御霊前", note:"「御香典」は宗教・宗派を問わず使えます。"}
};

function kdCalc(relKey, ageIdx, opts){
  var r = KD_REL[relKey].amt[ageIdx];
  var min = r[0], max = r[1];
  // 3つ目の値があればそれを目安に。なければ親族は上限、それ以外は下限を目安にする
  var target = r.length > 2 ? r[2] : max;
  if (r.length < 3 && (relKey === "friend" || relKey === "coworker" || relKey === "boss" || relKey === "client" || relKey === "family" || relKey === "neighbor")) target = min;
  var notes = [];
  if (opts.joint){ notes.push("職場などで連名にする場合は、1人あたり3,000〜5,000円を集めて合計を包むのが一般的です。4人以上なら代表者名と「〇〇一同」と書き、全員の名前は別紙に書いて中袋に入れます。"); }
  if (opts.meal){ notes.push("通夜ぶるまいや精進落としの食事をいただく場合も、金額を大きく増やす必要はありませんが、相場の下限より少なくするのは避けましょう。"); }
  if (relKey === "parent"){ notes.push("喪主側（自分が施主）の場合は香典を出さないのが一般的です。兄弟で葬儀費用を分担する場合も香典は不要です。"); }
  if (target === 20000) notes.push("2万円は偶数ですが、近年は1万円札1枚と5千円札2枚の計3枚にして包むことも多くなっています。");
  var env = target >= 30000 ? "双銀（銀色）の水引の高級な袋" : target >= 10000 ? "黒白または双銀の水引が付いた袋" : "水引が印刷された簡易な袋";
  return {min:min, max:max, target:target, envelope:env, notes:notes};
}

if (typeof document !== "undefined") (function(){
  var $ = function(id){ return document.getElementById(id); };
  Object.keys(KD_REL).forEach(function(k){ var o=document.createElement("option"); o.value=k; o.textContent=KD_REL[k].label; $("rel").appendChild(o); });
  $("rel").value = "friend";
  Object.keys(KD_RELIGION).forEach(function(k){ var o=document.createElement("option"); o.value=k; o.textContent=KD_RELIGION[k].label; $("religion").appendChild(o); });
  $("calc").addEventListener("click", function(){
    var r = kdCalc($("rel").value, +$("age").value, {joint:$("joint").checked, meal:$("meal").checked});
    var rg = KD_RELIGION[$("religion").value];
    $("rMain").textContent = yen(r.target);
    $("rRange").textContent = r.min === r.max ? "多くの人が " + yen(r.min) + " を包みます" : "相場の範囲：" + yen(r.min) + "〜" + yen(r.max);
    $("rOmote").textContent = rg.omote;
    $("rEnv").textContent = r.envelope;
    $("rNote").textContent = [rg.note].concat(r.notes).join(" ");
    $("rShop").href = rakutenSearchUrl(r.target >= 30000 ? "香典袋 双銀" : "香典袋");
    $("rShop2").href = rakutenSearchUrl("袱紗 慶弔両用");
    $("result").style.display = "block";
    if (!window.__init) $("result").scrollIntoView({behavior:"smooth", block:"start"});
  });
})();
if (typeof module !== "undefined") module.exports = {kdCalc:kdCalc};
