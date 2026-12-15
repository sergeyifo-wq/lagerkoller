import test from 'node:test'
import assert from 'node:assert/strict'
import {production,freight,roiCases,dupont,processTime,whip,network,makeBuy,interest} from '../src/math.ts'
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,x+' != '+y)
test('Engpass, Gutanteil und Schichtlänge',()=>{
 const a=production([120,150,100,6,95,720])
 assert.equal(a.bottleneck,'Verpacken')
 near(a.good,570);near(a.gap,150)
 const b=production([120,150,140,6,95,720])
 assert.equal(b.bottleneck,'Formen')
 near(b.gap,36)
})
test('Fracht · Betriebs-, Markt- und Verkehrsleistung',()=>{
 const a=freight([4000,500,6,2.2,1.6,20,160,25,1500])
 near(a.revenue,7700);near(a.fuelCost,1280);near(a.cost,6780);near(a.profit,920)
 near(a.productivity,5);near(a.tkm,21000)
 const b=freight([4410,570,5.5,2.05,1.6,20.5,165,25,1400])
 near(b.paid,3840);near(b.tkm,21120);near(b.profit,900.52);near(b.ratio,1.1291719979114907);near(b.margin,11.439532520325192)
 const c=freight([4305,505,4.5,2.03,1.59,23,190,25,1400])
 near(c.profit,-10.3385);near(c.margin,-0.13402255639097743)
 assert.equal(freight([2000,2000,10,2.2,1.6,20,160,25,1500]).margin,null)
})
test('ROI · Bäckerei, Übungsfall, Handel, Fracht, Spedition',()=>{
 const ref=[[300,2000],[85,180],[15,180],[20,105],[40,100]]
 roiCases.forEach((v,i)=>{const a=dupont(v.values);near(a.profit,ref[i][0]);near(a.capital,ref[i][1]);near(a.roi,a.margin*a.turnover);near(a.roi,ref[i][0]/ref[i][1]*100)})
 const a=dupont(roiCases[0].values)
 assert.equal(a.eff.toFixed(2),'1.53');near(a.roi,15);near(a.operating,450)
})
test('Prozess · halbe Stunde im System',()=>{
 near(processTime([8,4,42,30]).stock,27)
 near(processTime([8,4,18,30]).stock,15)
})
test('Bullwhip · Varianz, gemeinsame Daten und Nullsignal',()=>{
 const a=whip([10,3,2,0])
 assert.deepEqual(a.spans,[20,60,120]);assert.deepEqual(a.vars,[50,450,1800]);assert.deepEqual(a.factors,[1,9,36])
 near(whip([10,3,2,100]).factors[2],4)
 assert.equal(whip([0,3,2,50]).factors[1],null)
})
test('Netz · Reserve, mittlere Distanz und Kosten',()=>{
 const a=network([100,1,400,.5,0])
 assert.deepEqual(a.plans.map(p=>p.cost),[2900,2580,3600])
 near(a.plans[1].distance,5);near(a.plans[2].safety,300)
 assert.equal(network([100,1,400,.5,320]).winners.length,2)
 assert.equal(network([100,1,400,.5,350]).winners[0].n,1)
})
test('Make or Buy · Schnittpunkt, Opportunitätskosten und Parallelfall',()=>{
 const a=makeBuy([12500,4200,.6,600,1,0])
 near(a.cross,9000);near(a.diff,-1400);near(a.make(12500),11700)
 near(makeBuy([12500,4200,.6,600,1,1600]).diff,200)
 assert.equal(makeBuy([12500,4200,.6,600,.6,0]).cross,null)
})
test('Wiederanlage · Zinsen vs. Endkapital',()=>{
 const a=interest([1,2,150])
 near(a.simpleYield,3);near(a.compoundYield,18.499602766766998)
 near(interest([100,0,50]).bonus,0)
})
