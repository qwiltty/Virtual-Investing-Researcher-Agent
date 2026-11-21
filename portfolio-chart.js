"use strict";
function forecastDay(date){return date.slice(8)+"."+date.slice(5,7);}
const displayDate=date=>date.slice(8)+"."+date.slice(5,7)+"."+date.slice(0,4);
function portfolioSeries(account,period){
  const {closes,forecasts}=portfolioArchive[account];
  // A weekend target settles at the next available close in the demo data.
  const dates=Object.keys(closes).sort();
  return forecasts[period.days].map(([issue,target,predicted,,lower,upper])=>{
    const closeDate=dates.find(d=>d>=target);
    return {issue,target,predicted,lower,upper,closeDate,actual:closeDate?closes[closeDate]:null};
  });
}
function assetForecastSeries(key,period){
  const {closes,snapshots}=forecastArchive[key];
  return snapshots[period.days].map(([issue,target,,lower,predicted,upper])=>({
    issue,target,predicted,lower,upper,actual:closes[target]??null
  }));
}
function forecastPoint(point){
  const factLabel=point.closeDate && point.closeDate!==point.target?"Факт · "+forecastDay(point.closeDate):"Факт";
  return `<dl>
    <dt>Дата прогноза</dt><dd>${displayDate(point.issue)}</dd>
    <dt>Целевая дата</dt><dd>${displayDate(point.target)}</dd>
    <dt>Прогноз</dt><dd>${money(point.predicted)}</dd>
    <dt>Диапазон прогноза</dt><dd>${point.lower===null?"Мало данных":money(point.lower)+" – "+money(point.upper)}</dd>
    <dt>${factLabel}</dt><dd>${point.actual===null?"Ожидаем закрытия":money(point.actual)}</dd>
  </dl>`;
}
function forecastTimelineView(assetKey){
  let subject="Цена бумаги";
  if(!assetKey){
    const basket=portfolioArchive[mode].basket, state=modes[mode];
    const matchesArchive=state.cash===basket.cash && Object.entries(state.amounts).every(([key,amount])=>
      amount===(basket.units[key]??0)*assets[key].price);
    subject=matchesArchive?"Стоимость портфеля":"Архив исходного портфеля";
  }
  const actualLabel=assetKey?"Цена закрытия":"Фактическая стоимость";
  return `<section class="forecast-chart ${assetKey?"":"card portfolio-archive"}">
    ${assetKey?"":`<header><h2>${subject}</h2></header>`}
    <div class="forecast-key"><span><i></i>Диапазон прогноза</span><span><b></b>Прогноз</span><span><em></em>${actualLabel}</span></div>
    <div class="forecast-timeline-plot">
      <svg class="forecast-timeline" role="img" tabindex="0" aria-label="${subject} в рублях по целевым датам. Голубая область показывает диапазон прогноза. Стрелки влево и вправо переключают точки."></svg>
      <div class="forecast-tooltip" role="status" hidden></div>
    </div>
  </section>`;
}
let forecastObserver;
function bindForecastTimeline(assetKey){
  forecastObserver?.disconnect();
  const svg=document.querySelector(".forecast-timeline");
  if(!svg) return;
  const rows=assetKey?assetForecastSeries(assetKey,horizon):portfolioSeries(mode,horizon);
  const tooltip=svg.parentElement.querySelector(".forecast-tooltip");
  const first=Date.parse(rows[0].target), span=Date.parse(rows.at(-1).target)-first || 1;
  const bandRows=rows.filter(r=>r.lower!==null);
  const values=rows.flatMap(r=>[r.predicted,r.lower,r.upper,r.actual].filter(Number.isFinite));
  const min=Math.min(...values), max=Math.max(...values), pad=Math.max((max-min)*.12,1);
  let y;
  let x, marker, selected=-1;
  function showPoint(index){
    if(!marker) return;
    const point=rows[index], position=x(point);
    if(selected!==index || tooltip.hidden) tooltip.innerHTML=forecastPoint(point);
    selected=index;
    marker.removeAttribute("display");
    marker.setAttribute("transform",`translate(${position} 0)`);
    marker.querySelector(".forecast-dot").setAttribute("cy",y(point.predicted));
    const actualDot=marker.querySelector(".actual-dot");
    actualDot.setAttribute("visibility",point.actual===null?"hidden":"visible");
    if(point.actual!==null) actualDot.setAttribute("cy",y(point.actual));
    tooltip.hidden=false;
    const tooltipWidth=tooltip.offsetWidth, available=svg.clientWidth;
    const left=position+12+tooltipWidth<=available?position+12:position-tooltipWidth-12;
    tooltip.style.left=Math.max(0,Math.min(left,available-tooltipWidth))+"px";
  }
  function hidePoint(){
    selected=-1;
    marker?.setAttribute("display","none");
    tooltip.hidden=true;
  }
  function draw(){
    const width=svg.clientWidth;
    if(!width) return;
    const height=svg.clientHeight||204, top=18, bottom=height-32;
    y=v=>bottom-(bottom-top)*(v-min+pad)/(max-min+2*pad);
    x=r=>60+(width-80)*(Date.parse(r.target)-first)/span;
    const coordinates=(points,field)=>points.map(r=>x(r)+","+y(r[field])).join(" ");
    const band=`<polygon class="forecast-band" points="${coordinates(bandRows,"upper")} ${coordinates(bandRows.slice().reverse(),"lower")}"/>`;
    const line=(field,color,dash)=>`<polyline fill="none" stroke="${color}" stroke-width="2.5" stroke-dasharray="${dash}" points="${coordinates(rows.filter(r=>r[field]!==null),field)}"/>`;
    svg.setAttribute("viewBox",`0 0 ${width} ${height}`);
    svg.innerHTML=[min,(max+min)/2,max].map(v=>`<line x1="60" x2="${width-20}" y1="${y(v)}" y2="${y(v)}" stroke="#e0e5ea"/><text x="54" y="${y(v)+4}" text-anchor="end">${Math.round(v).toLocaleString("ru-RU")}</text>`).join("")+
      '<text x="4" y="13">₽</text>'+band+line("predicted","#3374bc","6 4")+line("actual","#233647","none")+
      `<g class="forecast-marker" display="none"><line y1="${top}" y2="${bottom}" stroke="#697984" stroke-dasharray="2 4"/><circle class="forecast-dot" r="4" fill="#3374bc"/><circle class="actual-dot" r="4" fill="#233647"/></g>`+
      [rows[0],rows[Math.floor(rows.length/2)],rows.at(-1)].map(r=>`<text x="${x(r)}" y="${height-9}" text-anchor="middle">${forecastDay(r.target)}</text>`).join("");
    marker=svg.querySelector(".forecast-marker");
    if(selected>=0) showPoint(selected);
  }
  function inspectPointer(event){
    const rect=svg.getBoundingClientRect(), pixel=event.clientX-rect.left;
    const height=event.clientY-rect.top;
    if(!x || pixel<58 || pixel>rect.width-17 || height<12 || height>svg.clientHeight-26) {
      hidePoint();
      return;
    }
    showPoint(rows.reduce((best,r,i)=>Math.abs(x(r)-pixel)<Math.abs(x(rows[best])-pixel)?i:best,0));
  }
  svg.onpointermove=event=>{if(event.pointerType!=="touch") inspectPointer(event);};
  svg.onpointerleave=event=>{if(event.pointerType!=="touch") hidePoint();};
  svg.onpointerup=event=>{if(event.pointerType==="touch") inspectPointer(event);};
  svg.onblur=hidePoint;
  svg.onkeydown=event=>{
    if(event.key==="Escape"){
      hidePoint();
      return;
    }
    const step=event.key==="ArrowLeft"?-1:event.key==="ArrowRight"?1:0;
    if(!step) return;
    event.preventDefault();
    showPoint(selected<0?0:Math.max(0,Math.min(rows.length-1,selected+step)));
  };
  forecastObserver=new ResizeObserver(draw);forecastObserver.observe(svg);draw();
}
