"""Aggiunge al PDF i collegamenti cliccabili (coordinate in pixel sulla pagina 1080x1350)."""
from pypdf import PdfReader,PdfWriter
from pypdf.annotations import Link
F='Apex-Media-Offerta-Gennaio-2027.pdf'
w=PdfWriter(clone_from=F); k=float(w.pages[0].mediabox.width)/1080
def l(p,x,y,x2,y2,u): w.add_annotation(p-1,Link(rect=(x*k,(1350-y2)*k,x2*k,(1350-y)*k),url=u,border=[0,0,0]))
l(3,90,304,890,632,'https://bagnarinocoworking.it');l(3,140,638,940,872,'https://essenzadoriente.it');l(3,190,874,990,1218,'https://anticafioreriadelcentro.it')
l(10,90,1074,990,1330,'https://infoapex.eu/pacchetto-2027')
w.write(F)
