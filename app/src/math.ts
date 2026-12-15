export function production([mix,oven,pack,hours,yieldPct,target]:number[]){
 const rates=[mix,oven,pack],rate=Math.min(...rates),out=rate*hours,good=out*yieldPct/100
 return {rates,rate,out,good,bottleneck:rates.map((v,i)=>v===rate?['Formen','Ofen','Verpacken'][i]:'').filter(Boolean).join(' und '),gap:target-good}
}
export function freight([distance,empty,load,price,diesel,litres,staff,hourly,vehicle]:number[]){
 const paid=distance-empty,revenue=paid*price,tkm=paid*load,fuel=distance*litres/100,fuelCost=fuel*diesel,wages=staff*hourly
 const cost=fuelCost+wages+vehicle,profit=revenue-cost
 return {paid,revenue,tkm,fuel,fuelCost,wages,cost,profit,ratio:revenue/cost,margin:revenue?100*profit/revenue:null,productivity:distance/fuel,utilization:load/10*100}
}
export const roiCases=[
 {name:'Bäckerei',values:[1300,300,400,150,100,50,1400,300,200,100]},
 {name:'Übungsfall',values:[1200,500,350,250,0,15,150,20,10,0]},
 {name:'Handel',values:[1000,0,600,300,0,85,120,20,35,5]},
 {name:'Frachtführer',values:[1000,0,600,350,0,30,75,0,10,20]},
 {name:'Spedition',values:[1000,800,50,100,0,10,50,0,20,30]}
]
export function dupont([sales,cogs,variable,fixed,interest,tax,assets,stock,invoices,other]:number[]){
 const costs=cogs+variable+fixed,operating=sales-costs,profit=operating-interest-tax,current=stock+invoices+other,capital=assets+current
 return {costs,operating,profit,current,capital,margin:profit/sales*100,turnover:sales/capital,roi:profit/capital*100,eff:costs?sales/costs:null}
}
export function processTime([work,walk,wait,throughput]:number[]){
 const time=work+walk+wait
 return {time,stock:time/60*throughput,eff:work/time*100,saved:(54-time)/54*100}
}
export const variance=(seq:number[])=>{
 const mean=seq.reduce((a,b)=>a+b)/seq.length
 return seq.reduce((acc,v)=>acc+(v-mean)**2,0)/seq.length
}
export function whip([amp,retail,supplier,share]:number[]){
 const a=share/100
 const sales=[100,100+amp,100-amp,100]
 const orders=sales.map(v=>100+(v-100)*retail)
 const supply=orders.map((v,i)=>100+((v-100)*(1-a)+(sales[i]-100)*a)*supplier)
 const series=[sales,orders,supply]
 const vars=series.map(variance),spans=series.map(seq=>Math.max(...seq)-Math.min(...seq))
 const factors=vars.map(v=>vars[0]>0?v/vars[0]:null)
 return {series,vars,spans,factors}
}
export function network([stock,price,area,k,extra]:number[]){
 const plans=[1,4,9].map((n,i)=>{
  const safety=stock*Math.sqrt(n),distance=k*Math.sqrt(area/n),building=[400,880,1300][i],transport=[2400,1500,2000][i],it=i===1?extra:0
  return {n,safety,distance,building,transport,it,cost:building+transport+it+safety*price}
 })
 const low=Math.min(...plans.map(p=>p.cost))
 return {plans,low,winners:plans.filter(p=>Math.abs(p.cost-low)<1e-6)}
}
export function makeBuy([qty,mFix,mVar,bFix,bVar,opp]:number[]){
 const make=(q:number)=>mFix+q*mVar+opp
 const buy=(q:number)=>bFix+q*bVar
 const delta=bVar-mVar,fix=mFix+opp-bFix
 return {make,buy,cross:Math.abs(delta)<1e-8?null:fix/delta,diff:make(qty)-buy(qty),fix,delta}
}
export function interest([capital,pct,years]:number[]){
 const r=pct/100
 const linear=(t:number)=>capital*(1+r*t)
 const compound=(t:number)=>capital*(1+r)**t
 return {linear,compound,simpleYield:linear(years)-capital,compoundYield:compound(years)-capital,bonus:compound(years)-linear(years)}
}
