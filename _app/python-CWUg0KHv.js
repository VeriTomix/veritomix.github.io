const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["_app/site-Bv3NfkCh.js","_app/site-BW7ztD4j.js","_app/site-CajJ-6iJ.css"])))=>i.map(i=>d[i]);
import"./site-BW7ztD4j.js";import{_ as T}from"./preload-helper-ckwbz45p.js";const k="0.27.7",_="/media/veritomix/python/cassoulet-research.zip?v=02f4ca92",S=`import sys
sys.path.insert(0, 'cassoulet-research')
import numpy as _np
import cassoulet.api as _api
_out = []

def _draw(pictures, titles, same, signed):
    planes = [_api._middle(_np.asarray(p, dtype='float64')) for p in pictures]
    tops = [max(float(_np.abs(a).max()), 1e-10) for a in planes]
    for i, (p, a) in enumerate(zip(pictures, planes)):
        grey = _api._grey(a, getattr(p, 'window', None), signed, max(tops) if same else tops[i])
        _out.append({'kind': 'image', 'title': str(titles[i]) if i < len(titles) else '', 'width': int(grey.shape[1]), 'height': int(grey.shape[0]), 'pixels': grey.tobytes(), 'signed': bool(signed)})

_api.display = _draw
_api.display_bars = lambda charts: _out.extend(dict(c, kind='bars') for c in charts)
`,P=[{id:"nema",title:"NEMA image quality test, Scanner 1 with the 15 cm ring",text:"The 2D scan of our validation library, with the same test object and settings. The bars show your run, the recorded result (mean of three scans) and the values the paper measured. The recorded result is within our limits for all six spheres. One scan varies by several points, and over more scans the 13 mm sphere comes out a little over 10 points too high. To be quick, this run uses pixels twice as wide and the simulated scatter for the correction. It takes the longest of all boxes.",code:`import cassoulet as cs

scan = cs.PET("ToF-15cm-LYSO").scan(cs.nema_body(), seconds=200, grid="half")
image = scan.reconstruct(cs.OSEM(iterations=4, subsets=34), filter_mm=2, scatter="known")

image.show()
image.nema_plot()`},{id:"brain-mri",title:"Brain MRI: T1, T2 and FLAIR",text:"One slice of the brain shown on our home page, measured as k-space with eight coils and noise, then reconstructed. Relaxation times are assigned to each tissue.",code:`import cassoulet as cs

mri = cs.MRI(field=3.0)
images = [mri.scan(cs.brain(), contrast=c).reconstruct() for c in ("t1", "t2", "flair")]

cs.show(*images, titles=["T1", "T2, fluid is bright", "FLAIR, fluid is dark"])`},{id:"fast-mri",title:"Brain MRI in half the time",text:"Only every second line of k-space is measured. A plain Fourier transform folds the head onto itself. SENSE uses the eight coils to unfold it.",code:`import cassoulet as cs

scan = cs.MRI().scan(cs.brain(), contrast="t1", acceleration=2)
print(scan)

cs.show(scan.reconstruct(cs.Fourier()), scan.reconstruct(cs.SENSE()))`},{id:"ct",title:"Head CT",text:"The same slice in a fan-beam CT scanner, with counting noise. A soft filter is smooth, a sharp one shows more detail and more noise, and too few views leave streaks.",code:`import cassoulet as cs

scan = cs.CT(views=360, channels=400).scan(cs.brain(), photons=1e6)

cs.show(scan.reconstruct(cs.FBP("soft")),
        scan.reconstruct(cs.FBP("sharp")),
        scan.reconstruct(cs.FBP("soft", every=6)),
        titles=["Soft filter", "Sharp filter", "60 views"])
print(scan.reconstruct(cs.FBP("soft")).table())`},{id:"pet",title:"A quick PET scan",text:"One plane through a body with six hot spheres, on a 25 cm ring. The table compares each region with the activity that was set, in kBq/mL. In this quick model scatter and randoms are set shares of the counts.",code:`import cassoulet as cs

body = cs.body()
scan = cs.PET("ToF-25cm-LYSO-G2").scan(body, seconds=180)
image = scan.reconstruct(cs.OSEM(iterations=2, subsets=6))

cs.show(body, image, titles=["Activity set", "Image"], same=True)
print(image.table())`},{id:"lesion",title:"Insert a lesion into a finished scan",text:"The lesion is projected and its counts are added to the counts already measured, with their own noise. The rest of the scan stays the same, so the difference shows the lesion alone.",code:`import cassoulet as cs

scan = cs.PET().scan(cs.body(), seconds=180)
before = scan.reconstruct()
after = scan.with_lesion(x=0, y=-68, diameter=16, increment=10).reconstruct()

cs.show(before, after, titles=["Before", "With a 16 mm lesion"], same=True)
cs.show(after.array - before.array, titles=["Difference"], signed=True)`},{id:"own",title:"Your own object",text:"Any two NumPy arrays make an object: the activity in kBq/mL and the attenuation in 1/cm.",code:`import numpy as np
import cassoulet as cs

x, y = np.meshgrid(np.arange(80) - 39.5, np.arange(80) - 39.5, indexing="ij")
activity = 5.0 * (np.hypot(x, y) < 30)
activity[np.hypot(x - 12, y) < 4] = 20.0
mu = 0.096 * (activity > 0)

thing = cs.Phantom(activity, mu, mm=4)
long, short = (cs.PET().scan(thing, seconds=s).reconstruct() for s in (180, 20))

cs.show(thing, long, short, titles=["Activity set", "180 s", "20 s"], same=True)`}],L={title:"On your own computer",text:"The same lines run in any Python 3.12 or newer, and each study is also one command. Download the package, unpack it, and install it with pip. Research and teaching only: the licence does not allow commercial use.",code:`pip install ./cassoulet-research

cassoulet nema
cassoulet mri --contrast flair --save brain.png
cassoulet ct --kernel soft --save head.png
cassoulet pet --seconds 60 --lesion 16 --save pet.zip
cassoulet scanners`},r={pyodide:k,bundle:_,setup:S,cells:P,local:L},o=e=>String(e).replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),c=e=>document.getElementById(e),b=e=>e.split(`
`).length;c("cells").innerHTML=r.cells.map((e,t)=>`<article class="py-cell" id="cell-${e.id}">
  <header><span class="py-n" aria-hidden="true">${t+1}</span><div><h3>${o(e.title)}</h3><p>${o(e.text)}</p></div></header>
  <div class="py-box">
    <textarea class="py-code" rows="${b(e.code)}" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Python code: ${o(e.title)}">${o(e.code)}</textarea>
    <div class="py-bar"><button class="btn py-run" type="button">Run</button><button class="py-reset" type="button" hidden>Reset the code</button><span class="py-s" role="status"></span></div>
  </div>
  <div class="py-out" aria-live="polite"></div>
</article>`).join("");c("local").innerHTML=`<pre tabindex="0">${o(r.local.code)}</pre>`;c("local-t").textContent=r.local.title;c("local-p").textContent=r.local.text;const x=r.cells.map(e=>{const t=c(`cell-${e.id}`);return{...e,el:t,code:t.querySelector(".py-code"),status:t.querySelector(".py-s"),out:t.querySelector(".py-out"),reset:t.querySelector(".py-reset"),ran:!1}}),m=c("py-status"),p=c("py-start");let u,d;const w=new Map;function $(){return d||(p.disabled=!0,d=new Promise((e,t)=>{u=new Worker(new URL("/_app/python-worker-BooYSkzu.js",import.meta.url)),u.onmessage=({data:s})=>{var n;s.type==="step"&&(m.textContent=`${s.text}…`),s.type==="ready"&&(m.textContent="Python is ready. It runs on your machine.",p.textContent="Run every box",p.disabled=!1,e()),s.type==="failed"&&t(new Error(s.text)),(s.type==="done"||s.type==="error")&&((n=w.get(s.id))==null||n(s),w.delete(s.id))},u.onerror=s=>t(new Error(s.message||"Python could not start.")),u.postMessage({type:"start",pyodide:r.pyodide,bundle:new URL(r.bundle,location.href).href,setup:r.setup})}),d.catch(e=>{m.textContent=`${e.message} Check the connection and reload the page.`,m.classList.add("bad"),p.disabled=!1,d=null}),d)}function M(e){const t=document.createElement("figure"),s=document.createElement("canvas");s.width=e.width,s.height=e.height;const n=new ImageData(e.width,e.height);for(let a=0;a<e.pixels.length;a+=1)n.data.set([e.pixels[a],e.pixels[a],e.pixels[a],255],a*4);s.getContext("2d").putImageData(n,0,0),s.setAttribute("role","img"),s.setAttribute("aria-label",e.title||"Image");const l=document.createElement("figcaption");return l.textContent=e.signed?`${e.title} · grey is no change`:e.title,t.append(s,l),t}function C(e){const t=document.createElement("div");return t.className="py-tw",t.innerHTML=`<table class="py-table"><thead><tr>${e.head.map(s=>`<th scope="col">${o(s)}</th>`).join("")}</tr></thead><tbody>${e.rows.map(s=>`<tr>${s.map((n,l)=>l?`<td>${o(n)}</td>`:`<th scope="row">${o(n)}</th>`).join("")}</tr>`).join("")}</tbody></table>`,t}function I(e){const t=document.createElement("figure");t.className="py-bars";const s=Object.entries(e.series),n=Math.max(...s.flatMap(([,a])=>a)),l=s.map(([a,i])=>`${a}: ${i.map((y,h)=>`${e.labels[h]} ${y.toFixed(1)}`).join(", ")}`).join(". ");return t.innerHTML=`<figcaption><b>${o(e.title)}</b>${s.map(([a],i)=>`<span><i class="b${i}"></i>${o(a)}</span>`).join("")}</figcaption>
    <div class="py-plot" role="img" aria-label="${o(`${e.title}. ${l}`)}">${e.labels.map((a,i)=>`<div><div>${s.map(([y,h],E)=>`<i class="b${E}" title="${o(y)}, ${o(a)}: ${h[i].toFixed(1)} %"><em>${h[i].toFixed(0)}</em></i>`).join("")}</div><span>${o(a)}</span></div>`).join("")}</div>`,t.querySelectorAll(".py-plot i").forEach((a,i)=>a.style.setProperty("--h",`${100*s[i%s.length][1][Math.floor(i/s.length)]/n}%`)),t}function j(e,t){if(e.out.replaceChildren(),t.type==="error"){const n=document.createElement("pre");n.className="py-err",n.textContent=[t.lines,t.text].filter(Boolean).join(`
`),e.out.append(n);return}let s;if(t.out.forEach(n=>{n.kind==="image"?(s||(s=document.createElement("div"),s.className="py-plate",e.out.append(s)),s.append(M(n))):(s=null,e.out.append(n.kind==="bars"?I(n):C(n)))}),t.text){const n=document.createElement("pre");n.className="py-text",n.textContent=t.text,e.out.append(n)}}async function R(e){e.el.dataset.state="run",e.status.textContent="Running…";const t=await new Promise(s=>{w.set(e.id,s),u.postMessage({type:"run",id:e.id,code:e.code.value})});return j(e,t),e.ran=t.type==="done",e.el.dataset.state=e.ran?"ok":"err",e.status.textContent=e.ran?`Done in ${t.seconds<10?t.seconds.toFixed(2):t.seconds.toFixed(0)} s`:"Stopped with an error",e.ran}let f=Promise.resolve();function v(e){return f=f.then(async()=>{try{await $()}catch{return}for(const t of e)await R(t)}),f}x.forEach(e=>{e.el.querySelector(".py-run").addEventListener("click",()=>v([e])),e.reset.addEventListener("click",()=>{e.code.value=e.code.defaultValue,e.code.rows=b(e.code.value),e.reset.hidden=!0}),e.code.addEventListener("input",()=>{e.reset.hidden=e.code.value===e.code.defaultValue,e.code.rows=Math.max(b(e.code.value),3)}),e.code.addEventListener("keydown",t=>{t.key==="Enter"&&(t.shiftKey||t.metaKey||t.ctrlKey)&&(t.preventDefault(),v([e])),t.key==="Escape"?e.code.dataset.leave="1":t.key==="Tab"&&!t.shiftKey&&!e.code.dataset.leave?(t.preventDefault(),e.code.setRangeText("    ",e.code.selectionStart,e.code.selectionEnd,"end"),e.code.dispatchEvent(new Event("input"))):delete e.code.dataset.leave})});p.addEventListener("click",()=>d?v(x):$().catch(()=>{}));const g=location.hash.startsWith("#cell-")&&c(location.hash.slice(1));g&&(g.scrollIntoView(),g.querySelector(".py-run").focus({preventScroll:!0}));T(()=>import("./site-Bv3NfkCh.js"),__vite__mapDeps([0,1,2]));
