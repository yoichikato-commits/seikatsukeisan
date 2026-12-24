# サイトで使うSVGアイコン（48×48、フラット。色はCSS変数）
B = "var(--blue)"      # 藍
Y = "var(--yellow)"    # 黄
S = "var(--sky)"       # 淡い青
K = "var(--ink)"       # 墨
W = "#fff"

def svg(body, cls="ico"):
    return f'<svg class="{cls}" viewBox="0 0 48 48" aria-hidden="true">{body}</svg>'

ICONS = {
    # ギフトボックス
    "okaeshi": svg(f'<rect x="8" y="20" width="32" height="22" rx="2" fill="{B}"/><rect x="6" y="14" width="36" height="8" rx="2" fill="{K}"/>'
                   f'<rect x="21" y="14" width="6" height="28" fill="{Y}"/><path d="M24 14c-3-7-11-8-11-3 0 3 6 3 11 3zM24 14c3-7 11-8 11-3 0 3-6 3-11 3z" fill="{Y}" stroke="{K}" stroke-width="1.5"/>'),
    # 哺乳びん
    "shussaniwai": svg(f'<rect x="19" y="4" width="10" height="6" rx="3" fill="{Y}"/><rect x="16" y="10" width="16" height="5" rx="1.5" fill="{K}"/>'
                       f'<rect x="14" y="15" width="20" height="29" rx="6" fill="{S}" stroke="{B}" stroke-width="2.5"/><rect x="16.5" y="27" width="15" height="14.5" rx="4" fill="{B}"/>'
                       f'<path d="M20 21h5M20 25h5" stroke="{B}" stroke-width="2" stroke-linecap="round"/>'),
    # 香典袋（白黒の水引）
    "koden": svg(f'<rect x="12" y="4" width="24" height="40" rx="1.5" fill="{W}" stroke="{K}" stroke-width="2.5"/>'
                 f'<rect x="12" y="22" width="24" height="4" fill="{K}"/><rect x="12" y="26" width="24" height="3" fill="#9aa0aa"/>'
                 f'<path d="M24 9v9M24 33v6" stroke="{K}" stroke-width="2" stroke-linecap="round"/>'),
    # ポチ袋
    "otoshidama": svg(f'<path d="M12 10h24v32a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2z" fill="{Y}" stroke="{K}" stroke-width="2.5" stroke-linejoin="round"/>'
                      f'<path d="M12 10l12 10 12-10" fill="none" stroke="{K}" stroke-width="2.5" stroke-linejoin="round"/>'
                      f'<circle cx="24" cy="32" r="6" fill="{B}"/><path d="M21 32h6M24 29v6" stroke="{W}" stroke-width="2" stroke-linecap="round"/>'),
    # ご祝儀袋（あわじ結び）
    "goshugi": svg(f'<rect x="12" y="4" width="24" height="40" rx="1.5" fill="{W}" stroke="{K}" stroke-width="2.5"/>'
                   f'<rect x="12" y="22" width="24" height="5" fill="{B}"/>'
                   f'<path d="M18 24.5c0-6 12-6 12 0s-12 6-12 0z" fill="none" stroke="{Y}" stroke-width="3"/>'
                   f'<path d="M20 34l-3 8M28 34l3 8" stroke="{B}" stroke-width="2.5" stroke-linecap="round"/>'),
    # フードボウル
    "petfood": svg(f'<circle cx="17" cy="22" r="3.2" fill="{K}"/><circle cx="24" cy="19" r="3.2" fill="{K}"/><circle cx="31" cy="22" r="3.2" fill="{K}"/><circle cx="21" cy="25" r="3" fill="{K}"/><circle cx="27" cy="25" r="3" fill="{K}"/>'
                   f'<path d="M6 26h36l-4 14a3 3 0 0 1-3 2H13a3 3 0 0 1-3-2z" fill="{B}"/><path d="M6 26h36" stroke="{Y}" stroke-width="4" stroke-linecap="round"/>'),
    # 壁紙ロール
    "kabegami": svg(f'<rect x="20" y="8" width="20" height="34" fill="{S}" stroke="{B}" stroke-width="2"/>'
                    f'<path d="M24 14l4 4 4-4 4 4M24 24l4 4 4-4 4 4M24 34l4 4 4-4 4 4" fill="none" stroke="{B}" stroke-width="2"/>'
                    f'<rect x="6" y="4" width="16" height="12" rx="6" fill="{Y}" stroke="{K}" stroke-width="2.5"/><circle cx="14" cy="10" r="2.5" fill="{K}"/>'
                    f'<path d="M14 16v28" stroke="{K}" stroke-width="2.5"/>'),
    # 水槽
    "suisou": svg(f'<rect x="5" y="10" width="38" height="28" rx="2" fill="{S}" stroke="{K}" stroke-width="2.5"/>'
                  f'<path d="M6.5 16c6-3 10 3 16 0s10-3 19 0V37H6.5z" fill="{B}" opacity=".85"/>'
                  f'<path d="M19 27c3-4 8-4 11 0-3 4-8 4-11 0zM30 27l4-3v6z" fill="{Y}"/><circle cx="22" cy="26.3" r="1" fill="{K}"/>'
                  f'<rect x="5" y="38" width="38" height="5" fill="{K}"/>'),
}

LOGO_MARK = ('<svg class="mark" viewBox="0 0 40 40" aria-hidden="true">'
             '<rect width="40" height="40" rx="10" fill="var(--blue)"/>'
             '<rect x="9" y="13" width="22" height="4.5" rx="2.25" fill="#fff"/>'
             '<rect x="9" y="22.5" width="22" height="4.5" rx="2.25" fill="var(--yellow)"/>'
             '</svg>')

FAVICON = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">'
           '<rect width="40" height="40" rx="10" fill="#2346b0"/>'
           '<rect x="9" y="13" width="22" height="4.5" rx="2.25" fill="#fff"/>'
           '<rect x="9" y="22.5" width="22" height="4.5" rx="2.25" fill="#ffcf33"/></svg>')

# トップページの絵：電卓とご祝儀袋とギフト
HERO = f'''<svg class="hero-art" viewBox="0 0 420 300" aria-hidden="true">
<ellipse cx="215" cy="278" rx="180" ry="14" fill="rgba(0,0,0,.18)"/>
<g transform="rotate(-8 300 150)">
 <rect x="232" y="40" width="130" height="220" rx="18" fill="#16181d"/>
 <rect x="240" y="48" width="114" height="204" rx="12" fill="#2a2e38"/>
 <rect x="252" y="62" width="90" height="42" rx="6" fill="#dfe8c9"/>
 <text x="334" y="93" text-anchor="end" font-family="'Zen Kaku Gothic New',sans-serif" font-weight="700" font-size="22" fill="#16181d">5,000</text>
 {''.join(f'<rect x="{252+c*24}" y="{118+r*30}" width="18" height="22" rx="5" fill="{"#ffcf33" if (c==3 and r==3) else ("#4a5060" if c==3 else "#e9ecf2")}"/>' for r in range(4) for c in range(4))}
</g>
<g transform="rotate(6 120 170)">
 <rect x="60" y="70" width="110" height="190" rx="4" fill="#fff"/>
 <rect x="60" y="150" width="110" height="20" fill="#e2483d"/>
 <rect x="60" y="170" width="110" height="5" fill="#ffcf33"/>
 <path d="M90 160c0-22 50-22 50 0s-50 22-50 0z" fill="none" stroke="#ffcf33" stroke-width="7"/>
 <path d="M100 176l-14 40M130 176l14 40" stroke="#ffcf33" stroke-width="6" stroke-linecap="round"/>
 <rect x="104" y="92" width="22" height="46" rx="2" fill="#f1f3f8"/>
 <text x="115" y="110" text-anchor="middle" font-family="'Zen Kaku Gothic New',serif" font-weight="700" font-size="16" fill="#16181d">御</text>
 <text x="115" y="130" text-anchor="middle" font-family="'Zen Kaku Gothic New',serif" font-weight="700" font-size="16" fill="#16181d">祝</text>
</g>
<g>
 <rect x="150" y="200" width="90" height="64" rx="4" fill="#ffcf33"/>
 <rect x="144" y="186" width="102" height="20" rx="4" fill="#fff"/>
 <rect x="188" y="186" width="14" height="78" fill="#e2483d"/>
 <path d="M195 186c-8-18-30-20-30-8 0 8 16 8 30 8zM195 186c8-18 30-20 30-8 0 8-16 8-30 8z" fill="#e2483d"/>
 <rect x="150" y="206" width="90" height="6" fill="rgba(0,0,0,.12)"/>
</g>
</svg>'''
