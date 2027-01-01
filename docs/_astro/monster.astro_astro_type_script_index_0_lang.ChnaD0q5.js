import{s as V,i as X,M as A,e as w,D as Z}from"./monster-bank.BdJM9yEG.js";const J="cs_monster_completed",Q="tb-lang",P="tb-rail-open",S={get(e){try{return localStorage.getItem(e)}catch{return null}},set(e,t){try{localStorage.setItem(e,t)}catch{}}},ee=document.getElementById("cm-syllabus")?.textContent??"[]",x=JSON.parse(ee),h=new Set(JSON.parse(S.get(J)||"[]"));let T=S.get(Q)==="java"?"java":"python",o="all",q=!1,H="all",N="all",O="all",j="all",E=(Date.now()^1597463007)>>>0,L=[];const R=document.getElementById("cm-topics"),te=document.getElementById("cm-total-pill"),D=document.getElementById("cm-questions"),I=document.getElementById("cm-heading"),se=document.getElementById("cm-meta"),M=document.getElementById("cm-toggle-pool"),ae=document.getElementById("cm-reroll"),_=document.getElementById("cm-filter-status"),F=document.getElementById("cm-filter-paper"),K=document.getElementById("cm-filter-level"),U=document.getElementById("cm-filter-diff"),W=[...document.querySelectorAll("[data-cm-lang]")],ne=e=>{const t=e.toLowerCase().replace(/\./g,"-");return`/textbook/${t.split("-")[0]}/${t}/`},ce=e=>`${ne(e.split(".").slice(0,2).join("."))}#${e.toLowerCase().replace(/\./g,"-")}`;function oe(){S.set(J,JSON.stringify([...h]))}function le(e){const t=[...document.querySelectorAll("[data-cm-think]")];let a=!1;for(const l of t){const c=l.dataset.cmThink===e;l.hidden=!c,c&&(a=!0)}if(!a){const l=t.find(c=>c.dataset.cmThink==="all");l&&(l.hidden=!1)}}function Y(){const e=2*Math.PI*16,t=A.length,a=A.filter(n=>h.has(n.id)).length;te.textContent=`${a} / ${t} mastered`;let c=`<button type="button" class="cm-all-btn${o==="all"?" is-active":""}" data-pick="all">
    <span>All Topics (A1–B4)</span>
    <span class="cm-sub-count">${a}/${t}</span>
  </button>`;for(const n of x){const s=A.filter(m=>m.unit===n.code),i=s.filter(m=>h.has(m.id)).length,k=s.length?i/s.length:0,d=e-k*e,p=o===n.code?" is-active":"";c+=`
      <button type="button" class="cm-unit-btn${p}" data-pick="${n.code}">
        <span class="cm-ring" aria-hidden="true">
          <svg viewBox="0 0 40 40">
            <circle class="bg" cx="20" cy="20" r="16" />
            <circle class="fg" cx="20" cy="20" r="16" stroke-dasharray="${e.toFixed(2)}" stroke-dashoffset="${d.toFixed(2)}" />
          </svg>
          <span class="cm-ring-txt">${i}/${s.length}</span>
        </span>
        <span class="cm-unit-label">${n.code}. ${w(n.title)}${n.hlOnly?' <span class="tb-badge">HL</span>':""}</span>
      </button>
      <div class="cm-sublist">
    `;for(const m of n.sections){const y=s.filter(r=>r.section===m.code),C=y.filter(r=>h.has(r.id)).length,$=o===m.code?" is-active":"";c+=`
        <button type="button" class="cm-sub-btn${$}" data-pick="${m.code}">
          <span>${m.code} ${w(m.title)}${m.hl&&!n.hlOnly?' <span class="tb-badge">HL</span>':""}</span>
          <span class="cm-sub-count">${C}/${y.length}</span>
        </button>
      `}c+="</div>"}R.innerHTML=c;for(const n of R.querySelectorAll("[data-pick]"))n.addEventListener("click",()=>{o=n.dataset.pick??"all",q=!1,E=E+2654435769>>>0;const s=o==="all"?"":`#${o.toLowerCase().replace(/\./g,"-")}`;s?history.replaceState(null,"",s):history.replaceState(null,"",window.location.pathname),b(),window.scrollTo({top:0,behavior:"smooth"})})}function ie(){let e=A;return o!=="all"&&(e=o.includes(".")?e.filter(t=>t.section===o):e.filter(t=>t.unit===o)),H==="completed"&&(e=e.filter(t=>h.has(t.id))),H==="incomplete"&&(e=e.filter(t=>!h.has(t.id))),N!=="all"&&(e=e.filter(t=>t.paper===N)),O!=="all"&&(e=e.filter(t=>t.courseLevel===O)),j!=="all"&&(e=e.filter(t=>t.difficulty===j)),e}function re(e){const t=Z[e],a=[1,2,3,4,5].map(l=>`<i class="${l<=t.level?"is-lit":""}"></i>`).join("");return`<span class="cm-diff cm-diff-${e}" title="Difficulty ${t.level} of 5">
    <span class="cm-bars" aria-hidden="true">${a}</span>
    <span>${t.label}</span>
  </span>`}function de(e,t){const a=h.has(e.id),l=e.paper==="Paper 1"?"is-paper1":"is-paper2",c=e.courseLevel==="HL"?"is-hl":"is-sl",n=e.body.kind==="mcq"?"MCQ":e.body.kind==="short"?"TRACE / CALC":`${e.marks} MARKS`,s=e.tags.slice(0,2).map(d=>`<span class="cm-tag">${w(d)}</span>`).join("");let i="";e.body.kind==="mcq"?i=`<div class="cm-mcq-list">${e.body.options.map((d,p)=>`
      <label class="cm-mcq-opt" data-opt-idx="${p}">
        <input type="radio" name="mcq-${e.id}" value="${p}" />
        <span><strong>${String.fromCharCode(65+p)})</strong> ${d}</span>
      </label>`).join("")}</div>`:e.body.kind==="short"?i=`<div class="cm-short-row">
      <input type="text" class="cm-short-input" data-short-input placeholder="${w(e.body.placeholder??"Type your answer…")}" autocomplete="off" />
      ${e.body.unitLabel?`<span class="cm-unit-lbl">${w(e.body.unitLabel)}</span>`:""}
    </div>`:i='<textarea class="cm-textarea" data-struct-input placeholder="Write your answer here (include key terms, reasoning, or code)…"></textarea>';const k=e.body.kind==="structured"?e.body.rubric.map((d,p)=>`<li data-rubric-idx="${p}">${d.point}</li>`).join(""):e.body.markscheme.map(d=>`<li>${d}</li>`).join("");return`
    <article class="cm-card${a?" is-solved":""}" data-qid="${e.id}">
      <div class="cm-card-head">
        <div class="cm-qtitle-wrap">
          <span class="cm-qnum">Question ${t+1}</span>
          <a href="${ce(e.topic)}" class="cm-topic-link">${e.topic} ↗</a>
        </div>
        <div class="cm-tags">
          <span class="cm-tag ${c}">${e.courseLevel}</span>
          <span class="cm-tag ${l}">${e.paper}</span>
          ${re(e.difficulty)}
          <span class="cm-tag">${n}</span>
          ${s}
        </div>
      </div>
      <div class="cm-prompt">${e.body.prompt}</div>
      <div class="cm-answer">${i}</div>
      <div class="cm-actions">
        <button type="button" class="cm-btn-ms" data-ms-btn>Markscheme</button>
        <button type="button" class="cm-btn-grade" data-grade-btn>Grade Answer</button>
      </div>
      <div class="cm-feedback" data-feedback hidden></div>
      <div class="cm-markscheme" data-ms hidden>
        <p class="cm-ms-label">Markscheme · ${e.marks} mark${e.marks===1?"":"s"}</p>
        <ul class="cm-ms-list">${k}</ul>
      </div>
    </article>
  `}function G(e){return e.toLowerCase().replace(/\s+/g,"").replace(/[–−]/g,"-").trim()}function me(){for(const e of D.querySelectorAll(".cm-card")){const t=e.dataset.qid,a=L.find(k=>k.id===t);if(!a)continue;const l=e.querySelector("[data-ms-btn]"),c=e.querySelector("[data-grade-btn]"),n=e.querySelector("[data-ms]"),s=e.querySelector("[data-feedback]"),i=()=>{h.has(t)||(h.add(t),oe(),e.classList.add("is-solved"),Y())};l.addEventListener("click",()=>{n.hidden=!n.hidden,n.hidden||i()}),c.addEventListener("click",()=>{if(s.hidden=!1,s.className="cm-feedback",a.body.kind==="mcq"){const $=e.querySelector(`input[name="mcq-${t}"]:checked`);if(!$){s.classList.add("is-part"),s.textContent="Select an option (A–D) before grading.";return}const r=Number($.value),f=a.body.correctIndex;for(const u of e.querySelectorAll("[data-opt-idx]")){const g=Number(u.dataset.optIdx);u.classList.remove("is-right","is-wrong"),g===f?u.classList.add("is-right"):g===r&&r!==f&&u.classList.add("is-wrong")}r===f?(s.classList.add("is-ok"),s.innerHTML=`<strong>Correct!</strong> (${a.marks}/${a.marks} marks) — well reasoned.`):(s.classList.add("is-no"),s.innerHTML=`<strong>Not quite.</strong> The right choice is <strong>${String.fromCharCode(65+f)}</strong>. Review the markscheme below.`),n.hidden=!1,i();return}if(a.body.kind==="short"){const r=e.querySelector("[data-short-input]").value.trim();if(!r){s.classList.add("is-part"),s.textContent="Enter your answer first.";return}const f=G(r);let u=a.body.accepted.some(g=>G(g)===f);if(!u&&a.body.numeric){const g=Number(r.replace(/,/g,""));!Number.isNaN(g)&&Math.abs(g-a.body.numeric.value)<=a.body.numeric.tolerance&&(u=!0)}u?(s.classList.add("is-ok"),s.innerHTML=`<strong>Spot on!</strong> (${a.marks}/${a.marks} marks)`):(s.classList.add("is-no"),s.innerHTML=`<strong>Keep checking.</strong> Compare your working against the markscheme below (expected: <code>${w(a.body.accepted[0])}</code>).`),n.hidden=!1,i();return}const d=e.querySelector("[data-struct-input]").value.trim().toLowerCase();if(!d){s.classList.add("is-part"),s.textContent="Write at least a brief answer before grading — or click Markscheme to inspect points.";return}let p=0;const m=[...e.querySelectorAll("[data-rubric-idx]")];a.body.rubric.forEach(($,r)=>{const f=$.keywords.some(g=>d.includes(g.toLowerCase()));f&&(p+=1);const u=m[r];u&&(u.classList.toggle("is-hit",f),u.classList.toggle("is-miss",!f))});const y=a.body.rubric.length,C=y?p/y:0;s.classList.add(C>=.75?"is-ok":C>=.4?"is-part":"is-no"),s.innerHTML=`<strong>Estimated rubric match: ${p} / ${y} key point${y===1?"":"s"} detected.</strong> Green bullets matched keywords in your answer; check any remaining points below.`,n.hidden=!1,i()})}}function b(){Y(),le(o);const e=ie(),t=!o.includes("."),a=20;if(t&&e.length>a?(M.hidden=!1,M.textContent=q?"Show 20-question set":`Show all ${e.length}`):M.hidden=!0,L=(q||!t||e.length<=a?[...e].sort((n,s)=>{const i=["easy","medium","hard","brutal","nightmare"];return i.indexOf(n.difficulty)-i.indexOf(s.difficulty)}):V(e,a,E)).map((n,s)=>X(n,E+s*7919,T)),o==="all")I.textContent="All Topics · Mixed Arena";else if(o.includes(".")){const n=x.flatMap(s=>s.sections).find(s=>s.code===o);I.textContent=`${o} · ${n?.title??""}`}else{const n=x.find(s=>s.code===o);I.textContent=`${o} · ${n?.title??""}`}const c=n=>L.filter(s=>s.difficulty===n).length;if(se.textContent=`Showing ${L.length} of ${e.length} matching templates · ${c("easy")} Easy · ${c("medium")} Med · ${c("hard")} Hard · ${c("brutal")} Brutal · ${c("nightmare")} Nightmare`,L.length===0){D.innerHTML='<div class="cm-empty">No questions match those filters yet. Try resetting a filter or picking another topic.</div>';return}D.innerHTML=L.map(de).join(""),me()}const z=()=>{for(const e of W)e.setAttribute("aria-pressed",String(e.dataset.cmLang===T))};for(const e of W)e.addEventListener("click",()=>{T=e.dataset.cmLang==="java"?"java":"python",S.set(Q,T),z(),b()});z();_.addEventListener("change",()=>{H=_.value,b()});F.addEventListener("change",()=>{N=F.value,b()});K.addEventListener("change",()=>{O=K.value,b()});U.addEventListener("change",()=>{j=U.value,b()});M.addEventListener("click",()=>{q=!q,b()});ae.addEventListener("click",()=>{E=E+104729+Math.floor(Math.random()*9999)>>>0,b()});const v=document.querySelector("[data-rail]");if(v){const e=v.querySelector("[data-rail-toggle]"),t=v.querySelector("#tb-rail-panel"),a=v.querySelector("[data-rail-close]"),l=(c,n=!0)=>{v.classList.toggle("is-open",c),document.body.classList.toggle("has-rail-open",c),e.setAttribute("aria-expanded",String(c)),e.hidden=c,t.hidden=!c,S.set(P,c?"1":"0"),n&&(c?a:e).focus({preventScroll:!0})};window.innerWidth>=1440&&S.get(P)==="1"&&l(!0,!1),e.addEventListener("click",()=>l(!0)),a.addEventListener("click",()=>l(!1)),v.addEventListener("keydown",c=>{c.key==="Escape"&&v.classList.contains("is-open")&&l(!1)})}const B=window.location.hash.replace("#","").toUpperCase();if(B){const e=x.find(a=>a.code===B),t=x.flatMap(a=>a.sections).find(a=>a.code===B.replace("-","."));e?o=e.code:t&&(o=t.code)}b();
