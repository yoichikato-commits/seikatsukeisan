// 共通設定・関数（全ページで読み込む）
var RAKUTEN_AFFILIATE_ID = "5b1b6f73.fc80165c.5b1b6f74.a3102e73";

function yen(n){ return Number(n).toLocaleString("ja-JP") + "円"; }
function round100(n){ return Math.round(n/100)*100; }
function escapeHtml(s){ return String(s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }

// 楽天の検索結果ページへのアフィリエイトリンク
function rakutenSearchUrl(keyword, min, max){
  var u = "https://search.rakuten.co.jp/search/mall/" + encodeURIComponent(keyword) + "/";
  var q = [];
  if (min) q.push("min=" + Math.max(0, Math.round(min)));
  if (max) q.push("max=" + Math.round(max));
  if (q.length) u += "?" + q.join("&");
  if (!RAKUTEN_AFFILIATE_ID) return u;
  return "https://hb.afl.rakuten.co.jp/hgc/" + RAKUTEN_AFFILIATE_ID + "/?pc=" + encodeURIComponent(u) + "&m=" + encodeURIComponent(u);
}

// 端末内保存（localStorage）
function loadList(key){ try { return JSON.parse(localStorage.getItem(key)) || []; } catch(e){ return []; } }
function saveList(key, a){ try { localStorage.setItem(key, JSON.stringify(a)); } catch(e){} }

function downloadCsv(filename, rows){
  var csv = "\uFEFF" + rows.map(function(r){ return r.map(function(v){ return '"' + String(v == null ? "" : v).replace(/"/g,'""') + '"'; }).join(","); }).join("\n");
  var link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], {type:"text/csv"}));
  link.download = filename; link.click();
}

if (typeof module !== "undefined") module.exports = {yen:yen, round100:round100, rakutenSearchUrl:rakutenSearchUrl, escapeHtml:escapeHtml};

// ページを開いたときに、初期値で一度計算して結果を見せておく（スクロールはしない）
if (typeof document !== "undefined") window.addEventListener("DOMContentLoaded", function(){
  var b = document.getElementById("calc");
  if (!b) return;
  window.__init = true;
  try { b.click(); } finally { window.__init = false; }
  // 入力を変えたら自動で計算し直す（スクロールはしない）
  var form = b.closest(".card");
  if (form) form.addEventListener("change", function(){
    window.__init = true;
    try { b.click(); } finally { window.__init = false; }
  });
});
