"use strict";

const main = document.querySelector("#main");
const dialog = document.querySelector("#source-dialog");
const series = [
  { name:"Оптимистичный", color:"#16744f", dash:[], css:"" },
  { name:"Базовый", color:"#4a8ec6", dash:[8,4], css:"dash" },
  { name:"Пессимистичный", color:"#ad3449", dash:[2,5], css:"dot" }
];
const assets = {
  A:{ name:"СеверТех", ticker:"SVTX", kind:"Акция", initials:"СТ", style:"risk",
    price:300, returns:[12,4,-18], history:[260,264,262,267,265,270,268,274,273,280,275,283,277,291,286,292,287,296,289,299,294,300],
    stats:[["Выручка","↑ 8%"],["Чистый долг / EBITDA","3,1×"],["Свободный денежный поток","↓ 11%"]],
    notes:["Рост выручки поддерживает базовый сценарий.", "Рост расходов на обслуживание долга может ухудшить денежный поток."],
    events:[["Эмитент обновил условия финансирования","Прямая связь","Более высокая стоимость долга может увеличить процентные расходы.","СеверТех сообщает, что часть долга рефинансируется по плавающей ставке. В учебном сценарии рост ставки повышает расходы эмитента."],
      ["Поставщик повысил тариф на комплектующие","Косвенная связь","Компоненты поставщика используются в основном продукте СеверТеха.","Учебная выдержка из примечаний к отчёту описывает договор с поставщиком. Рост тарифа влияет на себестоимость при неизменной цене продажи."]]},
  B:{ name:"Вектор", ticker:"VCTR", kind:"Акция", initials:"В", style:"b",
    price:220, returns:[7,3,-7], history:[188,190,189,193,191,195,193,198,196,200,198,207,203,206,211,210,213,209,215,216,219,220],
    stats:[["Выручка","↑ 5%"],["Чистый долг / EBITDA","1,2×"],["Свободный денежный поток","↑ 4%"]],
    notes:["Долговая нагрузка ниже, чем у СеверТеха.", "Покупка на всю выручку от А повышает концентрацию."],
    events:[["Вектор опубликовал учебную отчётность","Прямая связь","Денежный поток вырос на 4% по учебным данным.","В этой версии учебного отчёта выручка выросла на 5%, а свободный денежный поток на 4%."]]},
  C:{ name:"Маяк Инфра", ticker:"MYKI", kind:"Акция", initials:"МИ", style:"fit-infra",
    price:180, returns:[6,2.5,-4.2],
    stats:[["Выручка","↑ 6%"],["Чистый долг / EBITDA","0,9×"],["Свободный денежный поток","↑ 6%"]],
    events:[["Маяк Инфра утвердил учебный дивиденд","Прямая связь","В учебном сценарии утверждена выплата 8 ₽ на акцию.","Учебное решение собрания предусматривает дивиденд 8 ₽ на акцию."]]},
  D:{ name:"Ритм Логистика", ticker:"RTML", kind:"Акция", initials:"РЛ", style:"fit-logistics",
    price:160, returns:[10,4,-9.5],
    stats:[["Выручка","↑ 14%"],["Чистый долг / EBITDA","3,2×"],["Свободный денежный поток","↑ 9%"]],
    events:[["Ритм Логистика утвердил учебный дивиденд","Прямая связь","В учебном сценарии утверждена выплата 10 ₽ на акцию.","Учебное решение собрания предусматривает дивиденд 10 ₽ на акцию."]]},
  O1:{ name:"Город Финанс", ticker:"Выпуск 01", kind:"Облигация", initials:"ГФ", style:"bond",
    price:1000, returns:[1.2,.7,-.8], history:[978,980,979,982,981,984,983,986,986,988,986,992,991,995,992,990,994,998,996,998,999,1000],
    stats:[["Номинал","1 000 ₽"],["Тип купона","Фиксированный"],["Валюта","RUB"]],
    notes:["Фиксированный купон задан учебными условиями выпуска.", "При росте рыночных ставок цена может снизиться."],
    events:[["Обновлены параметры учебного выпуска","Прямая связь","В модели используется фиксированный купон.","Демонстрационный выпуск номинирован в рублях. Параметры заданы для проверки карточки инструмента."]]},
  O2:{ name:"Энергия", ticker:"Выпуск 02", kind:"Облигация", initials:"Э", style:"bond",
    price:1000, returns:[1.2,.7,-.8], history:[974,977,976,980,979,982,981,983,983,985,990,989,992,994,992,997,996,998,999,997,999,1000],
    stats:[["Номинал","1 000 ₽"],["Тип купона","Фиксированный"],["Валюта","RUB"]],
    notes:["Учебные параметры выпуска доступны.", "Данные стакана в этом снимке отсутствуют."],
    events:[["Доступны параметры учебного выпуска","Прямая связь","Стакан для этого снимка недоступен.","Карточка сохраняет параметры инструмента и условные сценарии. Снимок заявок отсутствует в учебном наборе."]]}
};
const initialModes = {
  review:{ name:"Проверка портфеля", cash:0, amounts:{ A:30000,B:22000,C:0,D:0,O1:25000,O2:23000 } },
  topup:{ name:"Пополнение портфеля", cash:10000, amounts:{ A:30000,B:22000,C:0,D:0,O1:21000,O2:17000 } }
};
const modes = structuredClone(initialModes);

const horizons = {
  1:{days:1,label:"1D",term:"1 торговый день"},
  5:{days:5,label:"7D",term:"1 неделя · 5 торговых сессий"},
  21:{days:21,label:"1M",term:"21 торговый день"},
  63:{days:63,label:"3M",term:"63 торговых дня"},
  126:{days:126,label:"6M",term:"126 торговых дней"}
};
const month = horizons[21];
let horizon = month;
let mode = "topup";
let newsFilter = "all";
let lastRoute = "";
let chart = null;
let opener = null;
const money = (value, signed=false) => {
  const prefix = value < 0 ? "−" : signed && value > 0 ? "+" : "";
  return prefix + Math.abs(value).toLocaleString("ru-RU",{maximumFractionDigits:2}) + " ₽";
};
const percent = (value, signed=false) => {
  const prefix = value < 0 ? "−" : signed && value > 0 ? "+" : "";
  return prefix + Math.abs(value).toLocaleString("ru-RU",{maximumFractionDigits:2}) + "%";
};
const pill = (tone,label) => `<span class="pill ${tone}">${label}</span>`;

const icons = {
  chart:'<path d="M4 5.5h2v13H20v2H4z"/><path d="m8 15 3.5-3.8 3 2.2L19 8.5l1.5 1.4-5.7 6.2-3-2.2-2.3 2.5z"/>',
  arrow:'<path d="m8 4 8 8-8 8-1.5-1.5L13 12 6.5 5.5z"/>',
  plus:'<path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"/>',
  warning:'<path fill-rule="evenodd" d="M10.7 4.8a1.5 1.5 0 0 1 2.6 0l7.8 13.5a1.5 1.5 0 0 1-1.3 2.2H4.2a1.5 1.5 0 0 1-1.3-2.2zM11 9v5h2V9zm0 7v2h2v-2z"/>',
  down:'<path d="M5 5h2.7l9.8 9.8V9H20v11H9v-2.5h6.8L5 6.7z"/>'
};
function icon(name) {
  return '<svg class="ui-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">'+icons[name]+'</svg>';
}

const link = (to,label,{variant="",arrow=false}={}) => `<a class="button ${variant}" href="#${to}">${label}${arrow?icon("arrow"):""}</a>`;
const riskComparison = period => `compare/risk/${mode}/${period.days}`;
const symbol = asset => `<span class="symbol ${asset.style}" aria-hidden="true">${asset.initials}</span>`;
const sizes = value => Math.round((value + Number.EPSILON)*100)/100;

function scenarioRate(item,index,period=horizon) {
  return Math.max(-100,item.returns[index]*period.days/month.days);
}

function scenarioChange(amount,item,index,period=horizon) {
  return sizes(amount*scenarioRate(item,index,period)/100);
}

const concentrationLimitPct = 45;
const stockLimit = 70;

function calculate(amounts, cash) {
  const total = Object.values(amounts).reduce((sum,value)=>sum+value,cash);
  const stockAmount = Object.entries(amounts).reduce((sum,[key,amount])=>sum+(assets[key].kind==="Акция"?amount:0),0);
  const stockShare = stockAmount/total*100;
  const totalChange = (index,period)=>sizes(Object.entries(amounts).reduce(
    (sum,[key,value])=>sum+scenarioChange(value,assets[key],index,period),0));
  const changes = series.map((_,index)=>totalChange(index,horizon));
  const share = Math.max(...Object.values(amounts))/total*100;
  const loss = Math.max(0,-changes[2]);
  const monthLoss = Math.max(0,-totalChange(2,month));
  const concentrationLimit=share>=concentrationLimitPct;
  const lossLimit=monthLoss/total>=.1;
  return {total,changes,share,stockAmount,stockShare,loss,monthLoss,concentrationLimit,lossLimit,limit:concentrationLimit||lossLimit};
}

function instrumentStatus(key) {
  return auditBadge(auditResult(key)[0]);
}

function metricExplanation(label) {
  const guides={
    "Выручка":"Показывает масштаб продаж. Сравнивайте темп роста с прошлыми периодами и ожиданиями рынка.",
    "Чистый долг / EBITDA":"Ориентир долговой нагрузки относительно операционного результата. Сопоставляйте с динамикой компании и отраслью.",
    "Свободный денежный поток":"Деньги после операционных расходов и инвестиций. Устойчивое снижение может ограничить развитие и выплаты.",
    "Номинал":"Сумма, которую эмитент должен погасить в дату погашения при выполнении обязательств.",
    "Тип купона":"Определяет, как рассчитываются процентные выплаты. Сверяйте условия и даты выплат с документами выпуска.",
    "Валюта":"Валюта обязательств и выплат. Она может создавать валютный риск для инвестора."
  };
  return guides[label]||"Показатель из учебной карточки; интерпретируйте его вместе с остальными данными и условиями инструмента.";
}

function issuerTakeaway(item,key) {
  if(key==="A") return "Выручка растёт, но свободный денежный поток снижается. Проверьте, сохраняется ли эта динамика, и оцените долговую нагрузку: одного роста продаж недостаточно для вывода о привлекательности акции.";
  if(key==="B") return "В учебном наборе выручка и денежный поток растут. Сравните эту динамику с оценкой акции, отраслевыми рисками и долей бумаги в портфеле.";
  if(key==="C") return "В учебном сценарии выручка и свободный денежный поток растут, а чистый долг ниже годовой EBITDA.";
  if(key==="D") return "Учебный сценарий сочетает рост выручки и денежного потока с высокой долговой нагрузкой.";
  if(key==="O1") return "Для решения важны не только номинал и тип купона, но и доходность к погашению, срок, цена покупки и кредитный риск. Эти параметры в учебном макете не показаны.";
  return "Проверьте условия выплат, доходность к погашению, срок и кредитный риск эмитента. Если части рыночных данных нет, вывод по выпуску будет неполным.";
}

function horizonPicker(id) {
  return `<div class="segmented horizon-picker" id="${id}" role="group" aria-label="Горизонт прогноза">
    ${Object.values(horizons).map(period=>`<button type="button" data-horizon="${period.days}" title="${period.term}" aria-pressed="${period===horizon}">${period.label}</button>`).join("")}
  </div>`;
}

function chartFrame(title,subtitle,values,kind,price=0) {
  const legend = kind==="history" ? "" : `<div class="legend" aria-label="Серии графика">${series.map((item,index)=>`
    <button type="button" class="legend-btn" data-series="${index}" aria-pressed="true">
      <span class="legend-name"><i class="${item.css}" aria-hidden="true" style="--series:${item.color}"></i>${item.name}</span>
      <strong>${kind==="portfolio"?money(values[index],true):percent(values[index],true)}</strong>
      ${kind==="portfolio"?`<small>${percent(values[index]/price*100,true)}</small>`:""}
    </button>`).join("")}</div>`;
  const options = {kind,values,price,days:kind==="history"?Math.min(horizon.days,values.length-1):horizon.days};
  chart=options;
  return `<section class="card chart-card"><div class="card-title"><div><h2>${title}</h2>${subtitle?`<p class="sub">${subtitle}</p>`:""}</div>
    ${kind==="portfolio"?"":horizonPicker("horizon-chart")}</div>
    <div class="chart-holder"><canvas id="chart" role="img" aria-label="${title}. ${kind==="history"?"Последняя цена "+money(values.at(-1)):horizon.term+". "+series.map((s,i)=>s.name+" "+(kind==="portfolio"?money(values[i],true):percent(values[i],true))).join(", ")}"></canvas><span id="chart-tip" class="chart-tooltip" hidden></span></div>${legend}</section>`;
}

function riskMeter(label,value,limit) {
  return `<div class="risk-meter${value>=limit?" at-limit":""}"><div><span>${label}</span><strong>${percent(value)} <small>лимит ${percent(limit)}</small></strong></div>
    <progress value="${Math.min(value,limit)}" max="${limit}" aria-label="${label}" aria-valuetext="${percent(value)} при лимите ${percent(limit)}"></progress></div>`;
}

function portfolioLimits(result,title){
  return `<section class="fit-limits"><h4>${title}</h4>
    ${riskMeter("Крупнейшая доля",result.share,concentrationLimitPct)}
    ${riskMeter("Доля акций",result.stockShare,stockLimit)}
  </section>`;
}

function positionBase(item,amount) {
  const change=scenarioChange(amount,item,1);
  return `<span class="position-scenarios position-base"><span class="position-scenario"><span class="position-scenario-name">Базовый сценарий</span><strong>${money(sizes(amount+change))}</strong><small class="${change<0?"negative":"positive"}">${money(change,true)} (${percent(scenarioRate(item,1),true)})</small></span></span>`;
}

function portfolioSummary(state,result) {
  const {total,changes}=result;
  const initial=initialModes[mode];
  const changed=state.cash!==initial.cash || Object.entries(initial.amounts).some(([key,amount])=>state.amounts[key]!==amount);
  const baseChange=changes[1];
  const changeTone=baseChange>0?"positive":baseChange<0?"negative":"";
  const positions=Object.entries(state.amounts).filter(([,amount])=>amount>0);
  const stockValue=positions.filter(([key])=>assets[key].kind==="Акция").reduce((sum,[,amount])=>sum+amount,0);
  const groups=[
    {name:"Акции",value:stockValue,color:"#ffdd2d"},
    {name:"Облигации",value:total-state.cash-stockValue,color:"#62a4d9"},
    {name:"Деньги",value:state.cash,color:"#b7bfcd"}
  ];
  let offset=0;
  const arcs=groups.map(group=>{
    const share=group.value/total*100;
    const arc=`<circle cx="70" cy="70" r="56" pathLength="100" fill="none" stroke="${group.color}" stroke-width="13" stroke-dasharray="${share} ${100-share}" stroke-dashoffset="${-offset}"/>`;
    offset+=share;
    return share>0?arc:"";
  }).join("");
  return `<section class="card portfolio-summary" aria-label="Обзор портфеля">
    <div class="summary-allocation">
      <h2>Состав портфеля</h2>
      <dl class="allocation-values">
        <div><dt>Текущая стоимость</dt><dd class="allocation-total">${money(total)}</dd></div>
        <div>
          <dt>Прогноз по базовому сценарию</dt>
          <dd class="allocation-change ${changeTone}"><strong>${money(baseChange,true)}</strong> <span>(${percent(baseChange/total*100,true)})</span></dd>
        </div>
      </dl>
      <div class="allocation-body">
        <div class="allocation-ring">
          <svg viewBox="0 0 140 140" aria-hidden="true" focusable="false"><g transform="rotate(-90 70 70)">${arcs}</g></svg>
          <div class="allocation-center"><strong>${positions.length}</strong><span>бумаги</span></div>
        </div>
        <dl class="allocation-legend">${groups.map(group=>`<div><dt><i style="background:${group.color}" aria-hidden="true"></i>${group.name}<strong>${percent(group.value/total*100)}</strong></dt><dd>${money(group.value)}</dd></div>`).join("")}</dl>
      </div>
      ${link("fit","Подобрать под цель",{arrow:true})}
      ${changed?'<button type="button" class="text-button portfolio-reset" data-reset-portfolio>Вернуть исходный портфель</button>':""}
    </div>
    ${portfolioNewsAndGoals(state)}
  </section>`;
}



function limitChart(value,limit,max,color,label,segments=[]) {
  const limitLabel=percent(limit);
  const fill=segments.map(({key,loss,color})=>{
    const description=`${assets[key].name} · вклад в убыток за выбранный период ${money(loss)}`;
    return `<a href="#asset/${key}" title="${description}" aria-label="${description}" style="flex:${loss} 1 0;background:${color}"></a>`;
  }).join("");
  return `<div class="limit-chart" role="${segments.length?"group":"img"}" aria-label="${label}: ${percent(value)}, лимит ${limitLabel}"><div class="limit-track" style="--threshold:${limit/max*100}%"><span class="limit-fill" style="width:${Math.min(100,Math.max(0,value/max*100))}%;background:${color}">${fill}</span><i></i></div><div class="limit-axis"><span>0%</span><strong style="left:${limit/max*100}%">Лимит ${limitLabel}</strong><span>${percent(max)}</span></div></div>`;
}

function riskMetrics(result,positions,afterAction=false) {
  const lossLimit=sizes(result.total*.1*horizon.days/month.days);
  const lossLimitPercent=lossLimit/result.total*100;
  const headroom=sizes(lossLimit-result.loss);
  const lossPercent=result.loss/result.total*100;
  const lossScaleMax=Math.max(sizes(15*horizon.days/month.days),lossPercent);
  const [largestKey,largestAmount]=positions[0];
  const share=largestAmount/result.total*100;
  const {stockAmount,stockShare}=result;
  const colors=["#c28b18","#62a4d9","#8292ae","#bcc7d7"];
  const losses=positions.map(([key,amount])=>({key,loss:Math.max(0,-scenarioChange(amount,assets[key],2))})).filter(item=>item.loss>0).sort((a,b)=>b.loss-a.loss).map((item,i)=>({...item,color:colors[i%colors.length]}));

  return `<div class="risk-panel-grid">
    <div class="risk-panel-metric"><h3>Возможный убыток <span class="risk-scenario-label">Пессимистичный сценарий</span></h3><div class="risk-panel-value">${money(result.loss)} <small>${percent(lossPercent)}</small></div>
      ${limitChart(lossPercent,lossLimitPercent,lossScaleMax,"transparent","Убыток за "+horizon.term,losses)}<div class="risk-room">${headroom>0?`До лимита <strong>${money(headroom)}</strong>`:`Лимит ${headroom===0?"достигнут":"превышен на <strong>"+money(-headroom)+"</strong>"}`}</div>
    </div>
    <div class="risk-panel-metric"><h3>${afterAction?"Доля крупнейшей бумаги":"Текущая доля крупнейшей бумаги"} <span class="risk-scenario-label">${afterAction?"После действия":"На текущий момент"}</span></h3><div class="risk-panel-value">${percent(share)} <small>${assets[largestKey].name}</small></div>${limitChart(share,concentrationLimitPct,Math.max(60,share),result.concentrationLimit?"var(--red)":"#62a4d9","Крупнейшая доля")}<div class="risk-room">${share<concentrationLimitPct?`До лимита <strong>${sizes(concentrationLimitPct-share).toLocaleString("ru-RU")} п. п.</strong>`:"Лимит концентрации достигнут"}</div></div>
    <div class="risk-panel-metric"><h3>Доля акций в портфеле <span class="risk-scenario-label">Учебный лимит</span></h3>
      <div class="risk-panel-value">${percent(stockShare)} <small>${money(stockAmount)}</small></div>
      ${limitChart(stockShare,stockLimit,100,stockShare>=stockLimit?"var(--red)":"#567cb1","Доля акций")}
      <div class="risk-room">${stockShare<stockLimit?`До лимита <strong>${sizes(stockLimit-stockShare).toLocaleString("ru-RU")} п. п.</strong>`:stockShare===stockLimit?"Лимит достигнут":`Лимит превышен на <strong>${sizes(stockShare-stockLimit).toLocaleString("ru-RU")} п. п.</strong>`}</div></div>
  </div>`;
}

function portfolioRisk(result,positions) {
  return `<section class="card portfolio-risk-panel" aria-labelledby="risk-title"><div class="risk-panel-head"><h2 id="risk-title">Контроль риска</h2>${link(riskComparison(horizon),"Уменьшить риск",{arrow:true})}</div>${riskMetrics(result,positions)}</section>`;
}

function overview() {
  const state=modes[mode];
  const result=calculate(state.amounts,state.cash);
  const positions=Object.entries(state.amounts).filter(([,amount])=>amount>0).sort((a,b)=>b[1]-a[1]);
  return `<div class="page-head portfolio-page-head"><div><h1>Санитар портфеля</h1><p class="sub">Цели позиций и события, которые их меняют</p></div><div class="portfolio-head-actions">${horizonPicker("horizon-overview")}</div></div>
    ${fitNotice?`<p class="audit-notice" role="status">${auditEscape(fitNotice)}</p>`:""}
    ${portfolioSummary(state,result)}
    <div class="columns portfolio-columns">
      ${forecastTimelineView()}
      ${portfolioRisk(result,positions)}
    </div>
    <section class="card table-card" aria-labelledby="positions-title">
      <h2 id="positions-title">Позиции портфеля</h2>
      <div class="asset-head" aria-hidden="true"><span class="asset-name">Бумага</span><span>Сейчас в портфеле</span><span class="position-base">Базовый сценарий</span><span>Оценка</span></div>
      ${positions.map(([key,value])=>{
        const item=assets[key];
        return `<a class="asset-row" href="#asset/${key}${auditGoal(key)?"":"/goal"}">
          <span class="asset-name">${symbol(item)}<span><strong>${item.name}</strong><small>${item.kind} · ${item.ticker}</small></span></span>
          <span class="position-size"><span class="position-size-label">Сейчас в портфеле: </span>${money(value)} <small>${percent(value/result.total*100)}</small></span>
          ${positionBase(item,value)}
          <span class="risk-cell">${instrumentStatus(key)}</span>
        </a>`;
      }).join("")}
    </section>`;
}

function newsPanel(item) {
  const filters=[["all","Все"],["direct","Прямые"],["indirect","Косвенные"]];
  const articles=item.events.map((event,index)=>({event,index,visible:
    newsFilter==="all"||event[1]===(newsFilter==="direct"?"Прямая связь":"Косвенная связь")}));
  return `<section class="card" aria-labelledby="asset-news-title"><h2 id="asset-news-title">Новости</h2>
    <div class="segmented news-filters" aria-label="Связь новости с бумагой">
      ${filters.map(([id,label])=>`<button type="button" data-news-filter="${id}" aria-pressed="${id===newsFilter}">${label}</button>`).join("")}
    </div>
    <div class="news-feed" role="region" aria-label="Лента новостей">
      <div class="news-items">${articles.map(({event:[title,type,impact],index,visible})=>`<article class="news"${visible?"":" inert"}>
        <small>${index===0?"10 ноября":"7 ноября"} · ${type}</small>
        <h3>${title}</h3><p>${impact}</p><button class="text-button" type="button" data-source="${index}">Учебный источник</button>
      </article>`).join("")}</div>
      ${articles.some(article=>article.visible)?"":`<p class="news-empty">Новостей этого типа пока нет.</p>`}
    </div>
  </section>`;
}

function assetPage(key) {
  const item=assets[key];
  const hasArchive=Object.hasOwn(forecastArchive,key);
  return `<a class="back" href="#portfolio"><span aria-hidden="true">‹</span> К портфелю</a>
    <div class="page-head asset-heading"><div class="asset-hero">${symbol(item)}<div><h1>${item.name}</h1><p class="sub">${item.kind} · ${item.ticker}</p></div></div>
      <div class="asset-quote"><span class="metric-name">Учебная цена</span><div class="quote">${money(item.price)}</div></div>
    </div>
    ${auditThesis(key)}
    <div class="columns asset-columns">
      <section class="card asset-data${hasArchive?"":" asset-scenario-data"}" aria-labelledby="asset-data-title">
        <header class="asset-data-header">
          <h2 id="asset-data-title">${hasArchive?"Прогноз и факт":"Учебные сценарии цены"}</h2>
          ${horizonPicker("horizon-archive")}
        </header>
        ${hasArchive?forecastTimelineView(key):`<div class="stats">${series.map(({name},index)=>{
          const rate=scenarioRate(item,index);
          return `<article class="stat-card"><small>${name}</small><strong>${money(item.price*(1+rate/100))}</strong><p>${percent(rate,true)} к учебной цене</p></article>`;
        }).join("")}</div>`}
      </section>
      <aside class="stack asset-sidebar" aria-label="Новости бумаги">
        ${newsPanel(item)}
      </aside>
      <section class="card issuer-metrics"><div class="issuer-heading"><div><h2>${item.kind==="Акция"?"Финансовые показатели компании":"Параметры выпуска"}</h2></div><button type="button" class="button" data-source="report">Открыть учебный отчёт</button></div>
        <div class="stats">${item.stats.map(([label,value])=>`<article class="stat-card"><small>${label}</small><strong>${value}</strong><p>${metricExplanation(label)}</p></article>`).join("")}</div>
        <article class="stat-card issuer-reading"><strong>Итог</strong><p>${issuerTakeaway(item,key)}</p></article>
      </section>
    </div>`;
}

function choices(reduceRisk=false) {
  const state=modes[mode];
  const base={...state.amounts};
  const review=reduceRisk||mode==="review";
  const options=review ? [
    {id:"hold",title:"Держать СеверТех",amounts:base,cash:state.cash},
    {id:"sell",title:"Продать и оставить деньги",amounts:{...base,A:0},cash:state.cash+base.A},
    reduceRisk
      ? {id:"reduce",title:"Сократить СеверТех вдвое",amounts:{...base,A:base.A/2},cash:state.cash+base.A/2}
      : {id:"replace",title:"Заменить на Вектор",amounts:{...base,A:0,B:base.B+base.A},cash:state.cash}
  ] : [
    {id:"hold",title:"Оставить деньги",amounts:base,cash:state.cash},
    {id:"add",title:"Докупить СеверТех",amounts:{...base,A:base.A+state.cash},cash:0},
    {id:"alternative",title:"Купить Вектор",amounts:{...base,B:base.B+state.cash},cash:0}
  ];
  const calculated=options.map(option=>({...option,...calculate(option.amounts,option.cash)}));
  const baseline=calculated[0];
  const eligible=calculated.filter(option=>!option.limit && (option===baseline || (review?
    option.loss<baseline.loss || option.share<baseline.share : option.changes[1]>baseline.changes[1])));
  eligible.sort((a,b)=>review?a.loss-b.loss||a.share-b.share:b.changes[1]-a.changes[1]);
  return {baseline,preferred:eligible[0],sorted:[...eligible,...calculated.filter(option=>!eligible.includes(option))]};
}

function scenarioContributions(amounts,index) {
  return Object.entries(amounts).filter(([,amount])=>amount>0).map(([key,amount])=>{
    const item=assets[key];
    return [item.name,amount,scenarioRate(item,index),scenarioChange(amount,item,index)];
  });
}

function pessimisticBreakdown(selected) {
  const rows=scenarioContributions(selected.amounts,2);
  const [largest,largestAmount]=rows.reduce((a,b)=>a[1]>=b[1]?a:b);
  if(selected.cash>0) rows.push(["Свободные деньги",selected.cash,0,0]);
  return `<details class="calculation-breakdown">
    <summary>Расчёт убытка и доли</summary>
    <p>Умножаем сумму в каждой позиции после действия на её изменение в пессимистичном сценарии и складываем вклады.${horizon===month?"":" В таблице проценты округлены."}</p>
    <ul>${rows.map(([name,amount,rate,impact])=>`<li><span>${name}</span><span>${money(amount)} × ${percent(rate,true)} = <strong>${money(impact,true)}</strong></span></li>`).join("")}</ul>
    <p><strong>Итого ${money(selected.changes[2],true)}</strong> (${percent(selected.changes[2]/selected.total*100,true)} от ${money(selected.total)}). Стоимость портфеля в конце сценария — ${money(selected.total+selected.changes[2])}.</p>
    <p><strong>Крупнейшая доля — ${largest}:</strong> ${money(largestAmount)} ÷ ${money(selected.total)} = ${percent(selected.share)}.</p>
  </details>`;
}

function reportReasoning(item, reduceRisk, focusKeys) {
  const {baseline, preferred, sorted} = choices(reduceRisk);
  const review = reduceRisk || mode === "review";
  const compareIssuers = focusKeys.includes("B");
  const news = assets.A.events[0];
  const financials = key => `<dl class="report-facts">${assets[key].stats.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}</dl>`;
  const firstX = compareIssuers ? 140 : 240;
  const reportX = compareIssuers ? 400 : 560;
  const nodes = [];
  function node(id, x, y, type, label, body, parents = [], color = "") {
    nodes.push({id, x, y, type, label, body, parents, color});
  }
  node("news", firstX, 54, "Новость · СеверТех", "Новые условия долга", `<p><strong>${news[0]}.</strong> ${news[3]}</p>`);
  node("report-a", reportX, 54, "Отчёт · СеверТех", "Выручка, долг и поток", financials("A"));
  if (compareIssuers) node("report-b", 660, 54, "Отчёт · Вектор", "Выручка и поток", financials("B"));

  node("interest", firstX, 164, "Возможный эффект", "Проценты могут вырасти", `<p>Часть долга СеверТеха привязана к плавающей ставке. Если ставка вырастет, обслуживание этой части долга подорожает.</p>`, ["news"]);
  node("cashflow", reportX, 164, "Наблюдение", "Денежный поток снизился", `<p>При росте выручки на 8% свободный денежный поток СеверТеха сократился на 11%. Причину снижения эти показатели сами по себе не устанавливают.</p>`, ["report-a"]);
  if (compareIssuers) node("vector", 660, 164, "Наблюдение", "Поток Вектора вырос", `<p>У Вектора выручка выросла на 5%, свободный денежный поток — на 4%. Оба показателя поддерживают предположение о росте, хотя цена акции зависит и от других факторов.</p>`, ["report-b"]);

  const summaryX = compareIssuers ? 270 : 400;
  node("debt-risk", summaryX, 274, "Вывод · СеверТех", "Риск нагрузки на поток", `<p>На фоне снижения свободного денежного потока рост процентных платежей может усилить давление на оставшиеся средства. Для позиции СеверТеха поэтому важен сценарий снижения цены.</p>`, ["interest", "cashflow"]);
  const exposures = focusKeys.map(key => `${assets[key].name} — ${money(item.amounts[key])}`).join(", ");
  const reason = preferred ? `Первый по правилам — «${preferred.title}».` : "Ни один вариант не прошёл отбор.";
  const ranking = review
    ? "Допустимые варианты сравниваются по возможному убытку, при равенстве — по крупнейшей доле. Для сделки хотя бы один из этих показателей должен улучшиться относительно исходного портфеля."
    : "Для покупки базовый прирост должен превысить результат хранения денег. Первым становится допустимый вариант с наибольшим базовым приростом.";
  const candidates = sorted.map(option => `<li><strong>${option.title}</strong><span>${review ? `Убыток ${money(option.loss)} · доля ${percent(option.share)}` : `Базовый прирост ${money(option.changes[1], true)}`}</span>${option.limit ? `<small>${[option.lossLimit && "Месячный убыток достиг 10%", option.concentrationLimit && "Крупнейшая доля достигла 45%"].filter(Boolean).join(" · ")}</small>` : ""}</li>`).join("");
  node("portfolio", 400, 384, "Вариант портфеля", item.title, `<p>${exposures}. На счёте ${money(item.cash)}. ${item.amounts.A ? "При снижении цены СеверТеха размер потерь зависит от суммы в этой позиции." : "После продажи изменение цены СеверТеха даёт нулевой вклад в результат."}</p>
    <p>${reason} ${ranking}</p><ul class="reason-options">${candidates}</ul>`, compareIssuers ? ["debt-risk", "vector"] : ["debt-risk"]);

  series.forEach(({name, color}, index) => {
    const change = item.changes[index];
    const rows = scenarioContributions(item.amounts, index).map(([label, amount, rate, impact]) =>
      `<li><strong>${label}</strong><span>${money(amount)} × ${percent(rate, true)}</span><b>${money(impact, true)}</b></li>`).join("");
    const difference = sizes(change - baseline.changes[index]);
    node(`scenario-${index}`, 140 + index * 260, 494, `${name} сценарий`, money(change, true),
      `<p>Учебные месячные доходности масштабируются на ${horizon.days}/${month.days}. Снижение цены ограничено 100%. Итог складывается из вкладов позиций, округлённых до копеек. Деньги на счёте дают 0 ₽ прироста.</p>
      <ul class="reason-sum">${rows}</ul><p>Стоимость портфеля в конце срока <strong>${money(item.total + change)}</strong>.${item.id === baseline.id ? "" : ` Разница с исходным вариантом ${money(difference, true)}.`}</p>`, ["portfolio"], color);
  });
  const byId = new Map(nodes.map(n => [n.id, n]));
  const edges = nodes.flatMap(to => to.parents.map((id, index) => {
    const from = byId.get(id);
    const startX = from.x + (id === "portfolio" ? Math.sign(to.x - from.x) * 34 : 0);
    const endX = to.x + (index - (to.parents.length - 1) / 2) * 48;
    const startY = from.y + 34, endY = to.y - 37;
    const bendY = endY - 18, radius = 7;
    const turn = Math.sign(endX - startX) * radius;
    const route = startX === endX ? `M${startX} ${startY} V${endY}` :
      `M${startX} ${startY} V${bendY - radius} q0 ${radius} ${turn} ${radius} H${endX - turn} q${turn} 0 ${turn} ${radius} V${endY}`;
    const active = id === "debt-risk" || to.id === "debt-risk";
    return `<path data-edge-from="${id}" data-edge-to="${to.id}" class="${active ? "is-active" : ""}" d="${route}" marker-end="url(#reason-arrow)"/>`;
  })).join("");
  const buttons = nodes.map(n => `<button type="button" class="reason-vertex" data-vertex="${n.id}" aria-controls="reason-info-${n.id}" aria-pressed="${n.id === "debt-risk"}" style="left:${n.x / 8}%;top:${n.y}px;${n.color ? `--vertex-accent:${n.color}` : ""}"><small>${n.type}</small><strong>${n.label}</strong></button>`).join("");
  const panels = nodes.map(n => `<section id="reason-info-${n.id}" class="reason-info" ${n.id === "debt-risk" ? "" : "hidden"}><h4>${n.label}</h4>
    ${n.parents.length ? `<small>Основание · ${n.parents.map(id => byId.get(id).label).join(" + ")}</small>` : ""}${n.body}</section>`).join("");
  return `<div class="report-detail-body reason-graph">
    <div class="reason-scroll" tabindex="0" aria-label="Граф источников и выводов"><div class="reason-map"><svg viewBox="0 0 800 550" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="reason-arrow" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="context-stroke"/></marker></defs><g>${edges}</g></svg>${buttons}</div></div>
    <div class="reason-inspector" tabindex="0" role="region" aria-label="Пояснение к выбранному узлу" aria-live="polite">${panels}</div></div>`;
}

function scenarioScale(items) {
  return Math.max(1,...items.flatMap(item=>item.changes.map(change=>Math.abs(change))));
}

function portfolioComposition(amounts,cash,total) {
  const composition=[
    ...Object.entries(amounts).map(([key,value])=>[key,assets[key].name,value]),
    ["cash","Деньги",cash]
  ].filter(([, ,value])=>value>0);
  return `<div class="option-composition">
    <h3>Состав после действия</h3>
    <div class="composition-strip" aria-hidden="true">${composition.map(([key,,value])=>`<span class="holding-${key}" style="flex-grow:${value}"></span>`).join("")}</div>
    <ul class="composition-key">${composition.map(([key,name,value])=>`<li><i class="holding-${key}" aria-hidden="true"></i><span>${name}</span><strong>${percent(value/total*100)}</strong></li>`).join("")}</ul>
  </div>`;
}

function portfolioScenarioRow(item,index,maxChange) {
  const change=item.changes[index];
  const tone=change<0?"negative":change>0?"positive":"";
  return `<div class="option-scenario${index===1?" base-scenario":""}"><dt>${series[index].name}</dt><dd>${money(item.total+change)} <small class="${tone}">${money(change,true)} (${percent(change/item.total*100,true)})</small></dd>
    <span class="scenario-track ${tone}" aria-hidden="true"><i style="--change-width:${Math.abs(change)/maxChange*50}%"></i></span></div>`;
}

function comparisonReason(item,baseline,review){
  if(item.limit){
    const limits=[];
    if(item.concentrationLimit) limits.push(`Крупнейшая доля ${percent(item.share)} при лимите ${percent(concentrationLimitPct)}.`);
    if(item.lossLimit) limits.push("Сценарный убыток за месяц достигает лимита 10%.");
    return limits.join(" ");
  }
  if(item===baseline) return "Исходный состав портфеля, с которым сравниваются остальные варианты.";
  if(!review){
    const delta=sizes(item.changes[1]-baseline.changes[1]);
    return delta===0?"Базовый результат совпадает с исходным вариантом.":`Базовый результат ${delta>0?"выше":"ниже"} исходного варианта на ${money(Math.abs(delta))}.`;
  }
  const lossChange=sizes(baseline.loss-item.loss), shareChange=sizes(baseline.share-item.share);
  const reasons=[];
  if(lossChange!==0) reasons.push(`Сценарный убыток ${lossChange>0?"ниже":"выше"} на ${money(Math.abs(lossChange))}.`);
  if(shareChange!==0) reasons.push(`Крупнейшая доля ${shareChange>0?"ниже":"выше"} на ${Math.abs(shareChange).toLocaleString("ru-RU")} п. п.`);
  return reasons.join(" ")||"Расчётный риск и крупнейшая доля совпадают с исходным вариантом.";
}

function comparePage(reduceRisk) {
  const {baseline,preferred,sorted}=choices(reduceRisk);
  const maxChange=scenarioScale(sorted);
  const review=reduceRisk||mode==="review";
  return `<a class="back" href="#portfolio"><span aria-hidden="true">‹</span> К портфелю</a>
    <div class="page-head compare-page-head"><div><h1>Сравнение вариантов</h1></div><div class="compare-period"><span class="metric-name">Горизонт прогноза</span>${horizonPicker("horizon-compare")}</div></div>
    <div class="compare-grid">${sorted.map(item=>{
      const actionAsset=item.id==="alternative"||item.id==="replace"?assets.B:review||item.id==="add"?assets.A:null;
      const differences=Object.entries(item.amounts).map(([key,value])=>value-baseline.amounts[key]);
      const bought=differences.reduce((sum,value)=>sum+Math.max(0,value),0);
      const sold=differences.reduce((sum,value)=>sum+Math.max(0,-value),0);
      const status=item===preferred?pill("warn","Первый вариант"):item.limit?pill("bad",item.concentrationLimit&&item.lossLimit?"Достигнуты оба лимита":item.concentrationLimit?"Лимит концентрации 45%":"Лимит убытка за месяц 10%"):pill("neutral",item===baseline?"Исходный вариант":"В пределах лимитов");
      return `<section class="card fit-result compare-option${item===preferred?" leading":""}" aria-labelledby="option-${item.id}">
      <header class="fit-asset">${actionAsset?symbol(actionAsset):'<span class="symbol" aria-hidden="true">₽</span>'}<div><h2 id="option-${item.id}">${item.title}</h2>${status}</div></header>
      <section class="fit-match"><h4>Почему этот вариант</h4><p>${comparisonReason(item,baseline,review)}</p></section>
      <dl class="fit-scenarios" aria-label="Итоговая стоимость портфеля в базовом сценарии">
        ${portfolioScenarioRow(item,1,maxChange)}
      </dl>
      ${portfolioLimits(item,"Лимиты после действия")}
      <dl class="fit-purchase">
        ${sold>0?`<div><dt>Продажа</dt><dd>${money(sold)}</dd></div>`:""}
        ${bought>0?`<div><dt>Покупка</dt><dd>${money(bought)}</dd></div>`:""}
        ${!bought&&!sold?`<div><dt>В бумагах</dt><dd>${money(item.total-item.cash)}</dd></div>`:""}
        <div><dt>Свободные средства</dt><dd>${money(item.cash)}</dd></div>
      </dl>
      <a class="button option-report-link" href="#report/${mode}/${horizon.days}/${item.id}${reduceRisk?"/risk":""}" aria-label="Подробнее: ${item.title}">Подробнее</a>
    </section>`;}).join("")}</div>
    `;
}

const reportDecisions = new Map();
function reportDecisionKey() { return location.hash; }
function reportDecisionText(value) {
  return value === "confirm" ? "Вариант выбран в этом сеансе. Заявка на покупку не создаётся." : value === "reject" ? "Вариант отклонён в этом сеансе. Можно вернуться к сравнению или изменить выбор." : "";
}

function forecastReport(item,reduceRisk) {
  const initial=modes[mode];
  const positions=Object.entries(item.amounts).sort((a,b)=>b[1]-a[1]);
  const compareRoute=reduceRisk?riskComparison(horizon):"compare";
  const focusKeys=["add","hold","sell","reduce"].includes(item.id)?["A"]:["A","B"];
  const changes=Object.entries(item.amounts).filter(([key,value])=>value!==initial.amounts[key]);
  const selected=reportDecisions.get(reportDecisionKey());
  return `<div class="report-page">
    <a class="back" href="#${compareRoute}"><span aria-hidden="true">‹</span> Все варианты</a>
    <header class="page-head report-heading"><div><h1>${item.title}</h1><p class="sub">Разбор варианта для портфеля ${money(item.total)}</p></div>
      <div class="report-period"><span class="metric-name">Срок сценария</span><strong>${horizon.term}</strong></div>
    </header>
    <section class="card report-overview" aria-labelledby="report-overview-title">
      <div class="report-overview-head"><h2 id="report-overview-title">Что изменится</h2>${item.limit?pill("bad","Достигнут лимит риска"):""}</div>
      <div class="report-trade-list">${changes.length?changes.map(([key,value])=>`<div class="report-trade">
        ${symbol(assets[key])}<div><strong>${assets[key].name}</strong><span>${value>initial.amounts[key]?"Покупка":"Продажа"} на ${money(Math.abs(value-initial.amounts[key]))}</span></div>
        <div class="report-before-after"><span>Стоимость позиции</span><strong>${money(initial.amounts[key])} → ${money(value)}</strong></div>
      </div>`).join(""):"<p>Состав портфеля сохраняется.</p>"}</div>
      <div class="report-cash"><span>Свободные деньги</span><strong>${initial.cash===item.cash?money(item.cash):money(initial.cash)+" → "+money(item.cash)}</strong></div>
      ${portfolioComposition(item.amounts,item.cash,item.total)}
    </section>
    <section class="card report-section" id="report-risk" tabindex="-1">
      <div class="report-section-head"><h2>Лимиты после действия</h2></div>
      ${riskMetrics(item,positions,true)}
    </section>
    <section class="card report-section report-forecast" id="report-forecast" tabindex="-1" aria-label="Сценарии портфеля">
      ${chartFrame("Что может произойти с портфелем","",item.changes,"portfolio",item.total)}
      <details class="report-disclosure"><summary>Расчёт по каждой бумаге</summary>
        <div class="report-detail-body report-calculation-grid">${series.map(({name},index)=>`<section class="report-calculation"><h3>${name} сценарий</h3><ul>${scenarioContributions(item.amounts,index).map(([label,amount,rate,impact])=>`<li><span>${label}<small>${money(amount)} × ${percent(rate,true)}</small></span><strong>${money(impact,true)}</strong></li>`).join("")}</ul><p>Итого изменение <strong>${money(item.changes[index],true)}</strong></p></section>`).join("")}</div>
      </details>
    </section>
    <section class="card report-section" id="report-evidence" tabindex="-1">
      <h2>На чём основана оценка</h2>
      <div class="report-evidence-grid">${focusKeys.map(key=>`<article><h3>${assets[key].name}</h3><p>${issuerTakeaway(assets[key],key)}</p>
        <dl class="report-facts">${assets[key].stats.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}</dl></article>`).join("")}</div>
      <details class="report-disclosure"><summary>Новости и учебные источники</summary><div class="report-detail-body">
        ${focusKeys.flatMap(key=>assets[key].events.map(([title,type,impact,source])=>`<article class="report-news-item"><span class="metric-name">${assets[key].name} · ${type}</span><h3>${title}</h3><p>${impact}</p><p class="report-note"><strong>Учебный источник:</strong> ${source}</p></article>`)).join("")}
      </div></details>
      <details class="report-disclosure"><summary>Рассуждение</summary>${reportReasoning(item,reduceRisk,focusKeys)}</details>
    </section>
    <section class="card report-section report-decision" id="report-decision" tabindex="-1" aria-labelledby="report-decision-title">
      <div><h2 id="report-decision-title">Ваш выбор</h2><p>${item.title}</p><p class="report-note report-decision-status" role="status" data-report-status>${reportDecisionText(selected)}</p></div>
      <div class="report-actions"><button class="button" type="button" data-report-decision="confirm" aria-pressed="${selected==="confirm"}">Выбрать вариант</button><button class="button secondary" type="button" data-report-decision="reject" aria-pressed="${selected==="reject"}">Отклонить вариант</button></div>
    </section>
  </div>`;
}

function currentRoute() {
  const [page,key,view,optionId,purpose,period]=location.hash.slice(1).split("/");
  if(page==="report" && Object.hasOwn(modes,key) && (Object.hasOwn(horizons,view)||view==="7")){
    return {page,mode:key,days:view,optionId,reduceRisk:purpose==="risk"};
  }
  if(page==="fit") return {page,key:Object.hasOwn(assets,key)&&assets[key].kind==="Акция"?key:null};
  if(page==="asset" && Object.hasOwn(assets,key)){
    if(view==="goal" && optionId==="alternatives" && Object.hasOwn(modes,purpose) && Object.hasOwn(horizons,period)){
      return {page:"goal",key,mode:purpose,days:period,focusAlternatives:true};
    }
    return {page:view==="goal"||view==="history"?view:"asset",key};
  }
  if(page==="compare" && key==="risk" && Object.hasOwn(modes,view) && (Object.hasOwn(horizons,optionId)||optionId==="7")){
    return {page,mode:view,days:optionId,reduceRisk:true};
  }
  if(page==="compare") return {page};
  return {page:"portfolio"};
}

function render(resetFocus=false) {
  restoreAuditPortfolio();
  const route=currentRoute();
  let reportItem;
  if(route.days==="7") route.days="5";
  if(route.mode){
    mode=route.mode;
    horizon=horizons[route.days];
  }
  if(route.page==="report"){
    reportItem=choices(route.reduceRisk).sorted.find(item=>item.id===route.optionId);
    if(!reportItem) route.page="compare";
  }
  if(lastRoute!==location.hash){
    newsFilter="all";
  }
  lastRoute=location.hash;
  chart=null;
  chartObserver?.disconnect();
  document.querySelectorAll("[data-nav]").forEach(node=>{
    if(node.dataset.nav===route.page) node.setAttribute("aria-current","page");
    else node.removeAttribute("aria-current");
  });
  const titles={portfolio:"Санитар портфеля",fit:"Подбор по цели",asset:route.key?assets[route.key].name:"Карточка бумаги",compare:"Сравнение вариантов",history:"История проверок"};
  if(route.page==="goal") titles.goal=auditGoal(route.key)?"Изменение цели":"Добавление цели";
  document.title="VIRA — "+(reportItem?.title??titles[route.page]);
  if(route.page==="goal" || route.page==="history"){
    main.innerHTML=auditGoalPage(route.key,titles[route.page],{showHistory:route.page==="history",showAlternatives:route.focusAlternatives});
  }else{
    main.innerHTML=route.page==="fit"?fitPage(route.key):reportItem?forecastReport(reportItem,route.reduceRisk):route.page==="asset"?assetPage(route.key):route.page==="compare"?comparePage(route.reduceRisk):overview();
  }
  bindForecastTimeline(route.page==="asset"?route.key:null);
  if(chart) bindChart(chart);
  if(route.focusAlternatives){
    const heading=main.querySelector("#fit-results-title");
    heading.setAttribute("tabindex","-1");
    heading.focus({preventScroll:true});
    heading.scrollIntoView({block:"start"});
  }else if(resetFocus){
    window.scrollTo(0,0);
    main.querySelector("h1").setAttribute("tabindex","-1");
    main.querySelector("h1").focus({preventScroll:true});
  }
}

function drawChart(canvas,options,hidden=new Set()) {
  const ratio=window.devicePixelRatio||1;
  const width=canvas.clientWidth, height=canvas.clientHeight;
  if(!width||!height) return [];
  canvas.width=Math.round(width*ratio);
  canvas.height=Math.round(height*ratio);
  const context=canvas.getContext("2d");
  context.scale(ratio,ratio);
  const portfolio=options.kind==="portfolio";
  const history=options.kind==="history";
  const lines=history?[options.values]:options.values.map(delta=>{
    const endChange=portfolio?delta:options.price*delta/100;
    return Array.from({length:options.days+1},(_,day)=>options.price+endChange*day/options.days);
  });
  const numbers=lines.flat();
  const min=Math.min(...numbers),max=Math.max(...numbers);
  const targetStep=(max-min)/4||1;
  const unit=10**Math.floor(Math.log10(targetStep));
  const step=history?Math.max(1,Math.ceil(targetStep)):[1,2,5,10].find(scale=>scale>=targetStep/unit)*unit;
  const floorTick=Math.floor((min-step*.2)/step);
  const ceilTick=Math.ceil((max+step*.15)/step);
  const left=portfolio?67:54,right=12,top=12,bottom=25;
  const plotWidth=width-left-right,plotHeight=height-top-bottom;
  const x=(i,count)=>left+i*plotWidth/(count-1);
  const y=value=>top+(ceilTick-value/step)*plotHeight/(ceilTick-floorTick);
  context.font="12px "+getComputedStyle(canvas).fontFamily;
  context.textAlign="right";
  context.textBaseline="middle";
  for(let tick=floorTick;tick<=ceilTick;tick++){
    const value=tick*step;
    const ordinate=y(value);
    context.strokeStyle="#e6eaf0";
    context.lineWidth=1;
    context.beginPath();context.moveTo(left,ordinate);context.lineTo(width-right,ordinate);context.stroke();
    context.fillStyle="#596271";
    const axisLabel=portfolio?(value/1000).toLocaleString("ru-RU")+" тыс.":money(value);
    context.fillText(axisLabel,left-8,ordinate);
  }
  const axisDays={1:[0,1],5:[0,2,5],21:[0,7,14,21],63:[0,21,42,63],126:[0,42,84,126]};
  const historyLabels=options.days===1?[[0,"Вчера"],[1,"Сегодня"]]:[[0,options.days+" дн. назад"],[.5,Math.round(options.days/2)+" дн. назад"],[1,"Сегодня"]];
  const labels=history?historyLabels:axisDays[options.days].map(day=>[
    day/options.days,day===0?"Сегодня":width<380&&day!==options.days?String(day):`${day}-й день`
  ]);
  context.fillStyle="#596271";
  labels.forEach(([fraction,label])=>{
    context.textAlign=fraction===0?"left":fraction===1?"right":"center";
    context.fillText(label,left+fraction*plotWidth,height-9);
  });
  const points=[];
  lines.forEach((values,index)=>{
    if(hidden.has(index)) return;
    const style=history?{color:"#222a37",dash:[]}:series[index];
    const coordinates=values.map((value,i)=>({x:x(i,values.length),y:y(value),value}));
    if(history){
      const fill=context.createLinearGradient(0,top,0,height-bottom);
      fill.addColorStop(0,"#e3eaf8");fill.addColorStop(1,"#f9fbff");
      context.beginPath();
      coordinates.forEach((p,i)=>i?context.lineTo(p.x,p.y):context.moveTo(p.x,p.y));
      context.lineTo(coordinates.at(-1).x,height-bottom);context.lineTo(coordinates[0].x,height-bottom);
      context.closePath();context.fillStyle=fill;context.fill();
    }
    context.beginPath();context.strokeStyle=style.color;context.lineWidth=2.6;
    context.setLineDash(style.dash);context.lineCap="round";context.lineJoin="round";
    coordinates.forEach((p,i)=>i?context.lineTo(p.x,p.y):context.moveTo(p.x,p.y));
    context.stroke();context.setLineDash([]);
    const end=coordinates.at(-1);
    context.beginPath();context.arc(end.x,end.y,3.6,0,Math.PI*2);context.fillStyle=style.color;context.fill();
    points.push(...coordinates.map(p=>({...p,label:history?"Цена":style.name})));
  });
  return points;
}

let chartObserver;
function bindChart(options) {
  chartObserver?.disconnect();
  const canvas=document.querySelector("#chart");
  const tooltip=document.querySelector("#chart-tip");
  const hidden=new Set();
  let points=[];
  const repaint=()=>{points=drawChart(canvas,options,hidden);tooltip.hidden=true;};
  chartObserver=new ResizeObserver(repaint);
  chartObserver.observe(canvas);
  repaint();
  document.querySelectorAll("[data-series]").forEach(button=>button.addEventListener("click",()=>{
    const index=Number(button.dataset.series);
    if(hidden.has(index)) hidden.delete(index);
    else if(hidden.size<2) hidden.add(index);
    button.setAttribute("aria-pressed",String(!hidden.has(index)));
    repaint();
  }));
  canvas.addEventListener("pointermove",event=>{
    const rect=canvas.getBoundingClientRect();
    const px=event.clientX-rect.left,py=event.clientY-rect.top;
    const point=points.reduce((best,item)=>!best||Math.hypot(item.x-px,item.y-py)<Math.hypot(best.x-px,best.y-py)?item:best,null);
    if(!point||Math.hypot(point.x-px,point.y-py)>22){tooltip.hidden=true;return;}
    tooltip.textContent=point.label+" · "+money(point.value);
    tooltip.hidden=false;
    tooltip.style.left=Math.max(0,Math.min(point.x+10,rect.width-tooltip.offsetWidth))+"px";
    tooltip.style.top=Math.max(0,point.y-30)+"px";
  });
  canvas.addEventListener("pointerleave",()=>{tooltip.hidden=true;});
}

main.addEventListener("click",event=>{
  if(event.target.closest("[data-reset-portfolio]")){
    resetAuditPortfolio();
    return;
  }
  const vertex=event.target.closest("[data-vertex]");
  if(vertex){
    const graph=vertex.closest(".reason-graph");
    const id=vertex.dataset.vertex;
    graph.querySelectorAll("[data-vertex]").forEach(button=>button.setAttribute("aria-pressed",String(button===vertex)));
    graph.querySelectorAll(".reason-info").forEach(panel=>{panel.hidden=panel.id!==vertex.getAttribute("aria-controls");});
    graph.querySelector(".reason-inspector").scrollTop=0;
    graph.querySelectorAll("[data-edge-from]").forEach(edge=>edge.classList.toggle("is-active",edge.dataset.edgeFrom===id||edge.dataset.edgeTo===id));
    return;
  }
  const decision=event.target.closest("[data-report-decision]");
  if(decision){
    main.querySelectorAll("[data-report-decision]").forEach(button=>{
      button.setAttribute("aria-pressed",String(button===decision));
    });
    reportDecisions.set(reportDecisionKey(),decision.dataset.reportDecision);
    main.querySelector("[data-report-status]").textContent=reportDecisionText(decision.dataset.reportDecision);
    return;
  }
  const horizonButton=event.target.closest("[data-horizon]");
  if(horizonButton){
    const period=horizons[horizonButton.dataset.horizon];
    if(period===horizon) return;
    const pickerId=horizonButton.closest(".horizon-picker").id;
    horizon=period;
    const route=currentRoute();
    if(route.page==="compare" && route.reduceRisk) history.replaceState(null,"",`#${riskComparison(period)}`);
    render();
    document.querySelector(`#${pickerId} [data-horizon="${period.days}"]`).focus({preventScroll:true});
    return;
  }
  const filterButton=event.target.closest("[data-news-filter]");
  if(filterButton){
    newsFilter=filterButton.dataset.newsFilter;
    render();
    document.querySelector('[data-news-filter="'+newsFilter+'"]').focus({preventScroll:true});
    return;
  }
  const source=event.target.closest("[data-source]");
  if(!source) return;
  const item=assets[currentRoute().key];
  if(!item) return;
  const report=source.dataset.source==="report";
  const news=item.events[Number(source.dataset.source)];
  opener=source;
  dialog.innerHTML=`<h2 id="source-title">${report?"Учебный отчёт · "+item.name:news[0]}</h2>
    <p>${report?item.stats.map(([name,value])=>name+" — "+value).join(". ")+". Данные заданы для проверки макета.":news[3]}</p>
    <form method="dialog"><button class="button secondary" type="submit">Закрыть</button></form>`;
  dialog.showModal();
});
dialog.addEventListener("close",()=>{opener?.focus();opener=null;});
window.addEventListener("hashchange",()=>{if(currentRoute().page!=="portfolio") fitNotice="";fitSelection=null;render(true);});
render();
