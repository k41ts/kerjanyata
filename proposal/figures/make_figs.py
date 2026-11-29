F='font-family="Arial, Helvetica, sans-serif"'
G='#1f6b4f'; GS='#e3efe8'; M='#e9a23b'; MS='#fbecd2'; INK='#1d2621'; MU='#5f6b64'; LN='#d9d2c4'
def box(x,y,w,h,fill,stroke,title,lines,tcol=INK,lcol=MU):
    s=f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="{fill}" stroke="{stroke}" stroke-width="1.5"/>'
    s+=f'<text x="{x+w/2}" y="{y+26}" text-anchor="middle" {F} font-size="15" font-weight="700" fill="{tcol}">{title}</text>'
    for i,l in enumerate(lines):
        s+=f'<text x="{x+w/2}" y="{y+48+i*18}" text-anchor="middle" {F} font-size="12.5" fill="{lcol}">{l}</text>'
    return s
import math
def arrow(x1,y1,x2,y2,label=None,dash=False,lx=None,ly=None):
    d=' stroke-dasharray="5 4"' if dash else ''
    a=math.atan2(y2-y1,x2-x1); L=10; W=5
    bx,by=x2-L*math.cos(a),y2-L*math.sin(a)
    p1=(bx+W*math.sin(a),by-W*math.cos(a)); p2=(bx-W*math.sin(a),by+W*math.cos(a))
    s=f'<line x1="{x1}" y1="{y1}" x2="{bx:.1f}" y2="{by:.1f}" stroke="{INK}" stroke-width="1.6"{d}/>'
    s+=f'<polygon points="{x2},{y2} {p1[0]:.1f},{p1[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}" fill="{INK}"/>'
    if label:
        tx=lx if lx is not None else (x1+x2)/2; ty=ly if ly is not None else (y1+y2)/2-6
        s+=f'<text x="{tx}" y="{ty}" text-anchor="middle" {F} font-size="11.5" fill="{MU}">{label}</text>'
    return s
defs=f'<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="{INK}"/></marker></defs>'
def svg(W,H,body): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="#fff"/>{defs}{body}</svg>'

b=f'<text x="20" y="28" {F} font-size="13" font-weight="700" fill="{M}">UMKM OWNER</text><text x="20" y="318" {F} font-size="13" font-weight="700" fill="{G}">CAMPUS-VERIFIED STUDENT</text>'
for x,t,l in [(20,"1. Pick template",["5 small fixed-scope","digital tasks"]),(230,"2. Brief is generated",["deliverables, acceptance","criteria, minimum fee"]),(440,"3. Publish task",["visible to verified","students near campus"])]:
    b+=box(x,42,170,100,MS,M,t,l)
b+=arrow(190,92,228,92)+arrow(400,92,438,92)
b+=box(650,42,170,100,MS,M,"6. Review with rubric",["check each criterion;","confirm or 1 revision"])
b+=box(440,196,170,100,GS,G,"4. Claim task",["one claimant per task;","campus email verified"])
b+=box(650,196,170,100,GS,G,"5. Submit result",["file + note, checked","against the criteria"])
b+=arrow(525,142,525,194)+arrow(610,246,648,246)+arrow(735,196,735,144)
b+=box(860,110,125,120,G,G,"7. Proof card",["public link:","work + rubric +","owner confirmation"],tcol="#fff",lcol="#e3efe8")
b+=arrow(820,92,858,140,"confirmed",lx=838,ly=80)+arrow(820,246,858,200,"shared",dash=True,lx=842,ly=268)
open('fig1-journey.svg','w',encoding='utf-8').write(svg(1000,330,b))

b=box(20,40,200,120,"#f6f3ec",LN,"Mobile browser",["Next.js pages (React)","owner · student ·","public proof card"])
b+=f'<rect x="270" y="20" width="390" height="250" rx="14" fill="none" stroke="{LN}" stroke-dasharray="6 5"/><text x="285" y="42" {F} font-size="13" font-weight="700" fill="{MU}">Shared domain core (TypeScript, unit-tested)</text>'
b+=box(290,56,170,100,GS,G,"Task state machine",["OPEN → CLAIMED →","SUBMITTED →","CONFIRMED"])
b+=box(475,56,170,100,GS,G,"Brief generator",["template + inputs →","deliverables, criteria"])
b+=box(290,162,355,92,MS,M,"Repository interface",["publish · claim · submit · review · confirm · markPaid"])
b+=arrow(220,100,288,100,"actions")
b+=box(700,30,280,110,"#f6f3ec",LN,"A. Semifinal prototype (now)",["Local repository: seeded fixtures","+ browser storage (simulated)","persona login · sample files"])
b+=box(700,160,280,130,GS,G,"B. Target for the Final",["Supabase Auth (campus email link)","PostgreSQL + row-level security","Storage (submissions bucket)","Next.js server actions on Vercel"])
b+=arrow(645,195,698,95,"now",lx=660,ly=128)+arrow(645,215,698,225,"7–13 Dec",lx=672,ly=240)
b+=box(270,295,390,70,"#fff",LN,"Public proof card /p/[slug]",["the only data readable without login (target)"])
b+=arrow(465,254,465,293)
open('fig2-architecture.svg','w',encoding='utf-8').write(svg(1000,380,b))

import pymupdf
for n in ['fig1-journey','fig2-architecture']:
    d=pymupdf.open(n+'.svg'); p=d[0].get_pixmap(matrix=pymupdf.Matrix(2,2)); p.save(n+'.png'); print(n,p.width,p.height)
