const petals=(cx,cy,r,colors,rotation=0)=>{
  const outer=Array.from({length:14},(_,i)=>`<ellipse cx="0" cy="${-r*.53}" rx="${r*.30}" ry="${r*.58}" transform="rotate(${i*360/14})" fill="url(#premium-petal)" stroke="${colors[0]}" stroke-opacity=".25" stroke-width="1.2"/>`).join("");
  const inner=Array.from({length:10},(_,i)=>`<ellipse cx="0" cy="${-r*.31}" rx="${r*.22}" ry="${r*.40}" transform="rotate(${i*36+9})" fill="url(#premium-inner)" opacity=".96"/>`).join("");
  const stamens=Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<circle cx="${Math.cos(a)*r*.13}" cy="${Math.sin(a)*r*.13}" r="${Math.max(1.7,r*.026)}" fill="${colors[2]}" opacity=".9"/>`;}).join("");
  return `<g transform="translate(${cx} ${cy}) rotate(${rotation})">${outer}${inner}<circle r="${r*.16}" fill="${colors[1]}"/><circle r="${r*.095}" fill="${colors[2]}"/>${stamens}</g>`;
};

const leaf=(x,y,s,angle,color)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})"><path d="M0 0 C-34 -28 -40 -78 0 -104 C38 -78 34 -28 0 0Z" fill="url(#premium-leaf)" stroke="${color}" stroke-opacity=".48" stroke-width="2"/><path d="M0 -3 Q1 -49 0 -98 M0 -43 Q-15 -57 -23 -72 M0 -58 Q16 -70 23 -83" fill="none" stroke="${color}" stroke-opacity=".7" stroke-width="1.5"/></g>`;

const sprig=(x,y,scale,flip=1)=>{
  const leaves=Array.from({length:5},(_,i)=>leaf((i-2)*19, -i*25, scale*.36, (i%2?34:-34)*flip, "#6e8869")).join("");
  return `<g transform="translate(${x} ${y}) scale(${flip} 1)"><path d="M0 0 Q28 -85 4 -190" fill="none" stroke="#9b8650" stroke-width="2.3" opacity=".8"/>${leaves}<circle cx="4" cy="-191" r="5" fill="#d5b66e"/><circle cx="18" cy="-163" r="3.5" fill="#d5b66e"/><circle cx="-9" cy="-133" r="3" fill="#d5b66e"/></g>`;
};

export function premiumCoverDecor(palette){
  const p=Array.isArray(palette)?palette:["#fff8e9","#f6e8ce","#bd8b36","#801e36","#492b2b","#dfc18a"];
  const colors=[p[3]||"#801e36",p[2]||"#bd8b36",p[5]||"#dfc18a"];
  const branch=(d)=>`<path d="${d}" fill="none" stroke="#a58a55" stroke-width="2.4" stroke-linecap="round" opacity=".76"/>`;
  const bloom=(x,y,r,turn=0)=>petals(x,y,r,colors,turn);
  return `<g class="premium-botanical-cover" pointer-events="none">
    <defs>
      <radialGradient id="premium-petal" cx="38%" cy="30%" r="76%"><stop offset="0" stop-color="#fffaf2"/><stop offset=".28" stop-color="${p[1]||"#f6e8ce"}"/><stop offset=".69" stop-color="${p[5]||"#dfc18a"}"/><stop offset="1" stop-color="${p[3]||"#801e36"}"/></radialGradient>
      <radialGradient id="premium-inner" cx="34%" cy="27%" r="78%"><stop offset="0" stop-color="#fffdf5"/><stop offset=".54" stop-color="#f2c8c8"/><stop offset="1" stop-color="${p[3]||"#801e36"}"/></radialGradient>
      <linearGradient id="premium-leaf" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#dce4c9"/><stop offset=".48" stop-color="#829b79"/><stop offset="1" stop-color="#496a52"/></linearGradient>
      <filter id="premium-softwash" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.15"/></filter>
    </defs>
    <g opacity=".22" filter="url(#premium-softwash)">${bloom(112,126,108)}${bloom(688,134,106,17)}${bloom(115,1000,118,8)}${bloom(690,994,120,21)}</g>
    ${branch("M38 104 Q144 160 204 278 Q250 350 224 422")}
    ${branch("M762 100 Q654 168 598 286 Q560 354 584 426")}
    ${branch("M30 1003 Q148 939 205 826 Q243 754 222 684")}
    ${branch("M770 1000 Q652 928 599 820 Q560 753 583 682")}
    ${sprig(62,350,1.08,1)}${sprig(736,354,1.05,-1)}${sprig(72,850,.96,1)}${sprig(725,845,.98,-1)}
    ${leaf(210,200,.78,-50,"#6e8869")}${leaf(250,248,.66,36,"#6e8869")}${leaf(584,198,.78,48,"#6e8869")}${leaf(548,252,.68,-38,"#6e8869")}
    ${leaf(205,922,.85,42,"#6e8869")}${leaf(252,874,.72,-38,"#6e8869")}${leaf(592,914,.84,-44,"#6e8869")}${leaf(548,864,.72,36,"#6e8869")}
    ${bloom(112,130,92,8)}${bloom(218,215,48,21)}${bloom(688,137,94,17)}${bloom(588,221,47,5)}
    ${bloom(112,990,105,6)}${bloom(220,892,50,12)}${bloom(690,987,108,19)}${bloom(582,888,49,28)}
    ${bloom(54,570,45,12)}${bloom(748,574,42,28)}
    <g fill="#d5b66e" opacity=".9"><circle cx="160" cy="304" r="4"/><circle cx="186" cy="332" r="3"/><circle cx="632" cy="310" r="4"/><circle cx="606" cy="342" r="3"/><circle cx="158" cy="806" r="4"/><circle cx="186" cy="780" r="3"/><circle cx="640" cy="800" r="4"/><circle cx="610" cy="772" r="3"/></g>
  </g>`;
}
