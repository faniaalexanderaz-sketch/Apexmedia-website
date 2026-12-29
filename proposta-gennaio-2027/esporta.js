// node esporta.js  → png/ (poi il PDF si monta dai PNG)
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:8640,height:1350}});await p.goto('file://'+__dirname+'/proposta.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(600);
const n=['1-offerta','2-sito','3-prenotazioni','4-clienti','5-incassi','6-asporto','7-prezzi','8-come-si-parte'];for(let i=0;i<8;i++)await p.screenshot({path:`${__dirname}/png/${n[i]}.png`,clip:{x:i*1080,y:0,width:1080,height:1350}});await b.close()})()
