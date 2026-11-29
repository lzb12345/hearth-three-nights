"""Rebuild the original 24 px household sprites and the copy embedded in hearth-art.js."""
import base64
from pathlib import Path
import re
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
TILE = 24
SPRITES = {}
wood, oak, maple, honey = "#70513e", "#a47451", "#cd9d6c", "#eac188"
paper, warm, shade = "#fff0cb", "#eacfa5", "#c0a583"
brass, gold, gleam = "#9e7042", "#ddb266", "#ffe3a6"
blue, teal, sky = "#526970", "#779497", "#b3cdbe"
moss, leaf, bud = "#536749", "#839567", "#b4be80"
berry, rose, blush = "#945957", "#be7b68", "#e3a987"
ink = "#675246"


def sprite(name, draw):
    im = Image.new("RGBA", (TILE,TILE))
    d = ImageDraw.Draw(im)
    def r(x,y,x2,y2,c):
        d.rectangle((x,y,x2,y2),fill=c)
    def p(c,*xy):
        d.polygon(xy,fill=c)
    def l(c,*xy):
        d.line(xy,fill=c)
    def e(x,y,x2,y2,c):
        d.ellipse((x,y,x2,y2),fill=c)
    draw(r,p,l,e)
    SPRITES[name]=im


def cushion(r,p,l,e):
    p(berry,(3,5),(7,6),(17,4),(21,4),(20,9),(21,16),(19,20),(15,19),(5,21),(2,19),(4,15))
    p(rose,(4,6),(8,7),(18,5),(19,6),(18,10),(19,16),(16,18),(6,19),(4,18),(5,15))
    p(blush,(6,8),(12,7),(13,12),(6,14))
    p(teal,(13,7),(17,6),(18,11),(14,12))
    p(blue,(7,14),(13,12),(14,17),(6,18))
    p(honey,(14,12),(18,12),(19,16),(15,17))
    for x,y in [(7,9),(10,8),(13,10),(9,13),(12,13),(15,15),(18,18),(5,17)]:r(x,y,x+1,y,warm)


def envelope(r,p,l,e):
    p(blue,(2,7),(18,4),(22,15),(20,17),(5,20))
    p(teal,(3,7),(18,5),(21,15),(5,19))
    p(paper,(4,8),(17,6),(20,15),(6,18))
    l(shade,(5,9),(12,13),(17,7));l(warm,(6,17),(10,12));l(shade,(14,12),(19,15))
    for a in [(5,8),(8,7),(14,6),(10,17),(16,16)]:r(*a,a[0]+1,a[1],sky)
    e(10,11,14,14,berry);r(11,11,12,11,blush)


def frame(r,p,l,e):
    p(blue,(4,5),(18,3),(20,4),(21,18),(6,21),(4,20));p(teal,(5,6),(18,4),(19,17),(6,19))
    p(sky,(7,7),(16,6),(17,15),(8,17));p(warm,(8,8),(15,7),(16,14),(9,15))
    r(9,10,11,12,oak);r(13,9,14,11,ink);r(10,10,11,11,honey);r(14,10,14,10,blush)
    r(9,13,12,14,moss);r(13,12,15,14,berry)
    l("#b6ccae",(6,6),(17,4));l(blue,(8,18),(18,16))


def throw(r,p,l,e):
    p(berry,(2,10),(14,4),(22,8),(21,17),(10,21),(2,17));p(teal,(3,10),(14,5),(21,8),(10,14))
    p(blue,(10,14),(21,9),(20,15),(10,19));p(rose,(3,11),(9,14),(9,19),(3,16))
    for x,y in [(8,10),(13,8),(16,9)]:
        p(warm,(x-2,y),(x,y-1),(x+2,y),(x,y+1))
    l(blush,(4,13),(8,15));l(sky,(11,15),(19,11))
    for x,y in [(11,19),(14,18),(17,17),(20,16)]:r(x,y,x,y+2,honey)


def ticket(r,p,l,e):
    p(rose,(2,10),(17,4),(21,7),(20,9),(22,12),(6,20),(2,16),(3,13));p(honey,(3,10),(17,5),(20,7),(19,9),(20,12),(6,18),(4,16),(4,13))
    p(paper,(5,11),(15,7),(18,11),(7,16));e(9,10,13,13,berry);r(10,8,10,10,berry);r(12,7,13,10,berry);r(13,11,13,11,gleam)
    l(rose,(16,6),(16,7));l(rose,(18,10),(19,12))


def star(r,p,l,e):
    e(5,18,19,21,brass);e(6,17,18,19,gold);r(11,12,13,18,brass);r(11,12,11,17,honey)
    p(gold,(12,1),(15,7),(21,9),(17,13),(17,18),(12,16),(6,18),(7,13),(3,9),(9,7))
    p("#ffdd85",(12,3),(14,8),(19,9),(15,12),(16,15),(12,14),(8,16),(9,12),(6,9),(10,9));r(10,8,12,10,paper)


def rabbit(r,p,l,e):
    r(10,12,11,22,wood);r(10,16,10,21,maple)
    p(shade,(3,14),(5,12),(6,10),(10,9),(10,6),(9,2),(11,2),(14,7),(16,2),(18,1),(17,7),(18,10),(21,11),(20,13),(16,14),(14,17),(6,17),(3,16))
    p(paper,(5,14),(7,11),(11,10),(11,6),(10,3),(12,5),(14,9),(17,3),(16,8),(18,11),(20,11),(18,13),(15,13),(13,16),(6,16))
    e(2,12,6,15,warm);r(17,10,17,10,berry);l(blush,(11,4),(13,8));l(blush,(15,7),(17,3));r(7,15,10,15,shade)


def lamp(r,p,l,e):
    e(5,18,20,22,wood);e(6,17,19,20,brass);e(7,17,16,18,gold);r(11,9,13,18,wood);r(11,10,11,17,gold)
    p(brass,(6,3),(16,3),(20,11),(20,12),(3,13),(3,11));p(gold,(7,4),(15,4),(18,10),(5,11))
    l(gleam,(7,5),(6,9));l(maple,(15,5),(17,10));r(4,11,18,12,honey);r(6,12,16,13,gleam);r(12,2,13,3,brass)


def clip(r,p,l,e):
    p(brass,(4,14),(15,9),(20,14),(18,18),(8,21),(4,18));p(gold,(5,14),(15,10),(18,14),(8,18));p(honey,(8,18),(19,14),(18,16),(8,20))
    for dx,dy,c in [(0,0,brass),(-1,0,gleam),(3,2,brass)]:
        l(c,(9+dx,14+dy),(11+dx,8+dy),(11+dx,5+dy),(13+dx,3+dy),(15+dx,4+dy),(15+dx,7+dy),(13+dx,11+dy),(13+dx,13+dy))


def notes(r,p,l,e):
    for dx,dy,face,edge in [(0,4,teal,blue),(2,2,blush,rose),(0,0,paper,shade)]:
        p(edge,(3+dx,8+dy),(16+dx,5+dy),(19+dx,12+dy),(6+dx,15+dy))
        p(face,(4+dx,8+dy),(16+dx,6+dy),(18+dx,11+dy),(7+dx,13+dy))
    l(honey,(5,8),(11,11),(16,6));r(10,10,12,11,berry)


def runner(r,p,l,e):
    p(blue,(1,13),(16,4),(23,8),(8,18),(1,16));p(paper,(2,13),(16,5),(21,8),(7,16))
    for a,b in [((4,13),(17,6)),((7,15),(19,8))]:l(teal,a,b)
    for x,y in [(2,15),(4,16),(6,17),(8,17),(18,5),(20,6),(22,7)]:r(x,y,x,y+2,shade)
    r(10,11,11,11,rose);r(14,8,15,8,rose)


def cards(r,p,l,e):
    for x,y,c in [(2,6,teal),(11,5,rose),(6,12,oak)]:
        p(c,(x,y+6),(x+2,y),(x+8,y-1),(x+10,y+5));p(paper,(x+3,y),(x+7,y),(x+9,y+4),(x+2,y+5))
        r(x+4,y+2,x+6,y+2,c)


def book(r,p,l,e):
    p(wood,(1,6),(9,5),(12,7),(19,4),(22,5),(22,17),(13,20),(10,19),(2,20))
    p(warm,(2,7),(8,6),(11,8),(11,17),(3,18));p(paper,(12,8),(20,5),(21,16),(13,18))
    l(shade,(4,9),(8,8));l(shade,(4,11),(8,10));l(teal,(15,9),(19,8));l(shade,(15,12),(19,11));r(14,15,15,19,rose)


def plant(r,p,l,e):
    p(rose,(4,13),(20,13),(17,21),(8,21));r(5,13,18,15,blush);r(7,17,8,19,blush)
    for a,b,c in [((11,13),(5,6),leaf),((12,14),(15,5),moss),((13,12),(19,9),leaf)]:l(c,a,b)
    for x,y,dx,dy,c in [(2,5,8,8,leaf),(4,7,9,10,moss),(13,2,16,8,leaf),(16,7,21,10,bud),(8,5,11,11,bud)]:
        e(x,y,dx,dy,c)


def chair(r,p,l,e):
    r(4,12,6,21,wood);r(17,13,19,21,wood);p(wood,(3,3),(7,2),(17,3),(19,5),(17,13),(20,14),(19,17),(5,17),(2,13),(4,11))
    p(rose,(5,4),(15,4),(17,6),(16,11),(6,11));r(6,5,14,6,blush);p(honey,(4,12),(16,12),(18,14),(5,14));r(5,15,18,15,oak)


def shelf(r,p,l,e):
    r(2,3,21,21,wood);r(4,5,19,18,ink);r(4,4,19,4,honey)
    for x,h,c in [(5,5,rose),(8,4,sky),(11,5,honey),(15,4,bud),(17,5,teal)]:r(x,11-h,x+1,10,c)
    r(3,11,20,12,maple);r(5,16,11,17,warm);r(5,14,11,15,teal);e(14,14,18,18,blush);r(15,13,16,15,rose);r(3,19,20,19,maple)


def table(r,p,l,e):
    r(5,14,7,21,wood);r(16,14,18,20,wood);e(2,8,21,16,wood);e(2,6,21,13,maple);e(4,6,18,11,honey)
    e(10,7,14,10,teal);r(12,3,12,7,moss);e(9,3,12,5,bud);e(12,2,15,4,rose)


def rug(r,p,l,e):
    p(teal,(1,10),(13,4),(22,11),(10,19),(1,13));p(warm,(3,11),(13,6),(20,11),(10,17))
    p(rose,(5,11),(13,7),(18,11),(10,15));p(gleam,(8,11),(13,9),(15,11),(10,13))
    for x,y in [(2,14),(4,15),(6,16),(8,17),(11,18),(19,12),(21,11)]:r(x,y,x,y+2,honey)


def parcel(r,p,l,e):
    p(wood,(2,8),(13,3),(22,7),(21,17),(10,22),(2,17));p(honey,(3,8),(13,4),(20,7),(10,12));p(oak,(3,9),(9,13),(9,20),(3,16));p(maple,(11,13),(20,9),(20,16),(11,20))
    l(paper,(7,6),(16,10),(16,16));l(paper,(6,18),(6,11),(17,5))


for n,fn in [('patchCushion',cushion),('blueEnvelope',envelope),('oldFrame',frame),('wovenThrow',throw),
             ('rabbitTicket',ticket),('starLight',star),('paperRabbit',rabbit),('shadowLamp',lamp),
             ('brassClip',clip),('foldedNotes',notes),('linenRunner',runner),('nameCards',cards),
             ('book',book),('plant',plant),('chair',chair),('shelf',shelf),('table',table),('rug',rug),('parcel',parcel)]:
    sprite(n,fn)
sheet=Image.new('RGBA',(8*TILE,3*TILE))
for i,tile in enumerate(SPRITES.values()):
    sheet.paste(tile,((i%8)*TILE,(i//8)*TILE))
asset=HERE/'家物图集.png'
sheet.save(asset,optimize=True)
module=HERE.parent/'hearth-art.js'
if module.is_file():
    js=module.read_text(encoding='utf-8')
    url='data:image/png;base64,'+base64.b64encode(asset.read_bytes()).decode('ascii')
    js,count=re.subn(r"(const atlasUrl=')[^']*(')",lambda m:m[1]+url+m[2],js,count=1)
    if count!=1:raise ValueError('Missing inline atlas.')
    module.write_text(js,encoding='utf-8')
