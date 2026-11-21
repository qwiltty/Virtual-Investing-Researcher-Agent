"use strict";

// Facts and snapshots belong to the fictional portfolio dated 21 November.
const auditGoals = {
  dividend:"Дивиденды", preserve:"Сохранение капитала", growth:"Рост бизнеса", trade:"Краткосрочная идея"
};
const auditTerms = ["1 неделя","1 месяц","3 месяца","6 месяцев","1 год"];
const auditGoalTitleLimit = 150;
const auditGoalDescriptionLimit = 500;
const auditSources = {
  A:{
    dividend:["Выплаты за 2025 год отменены","Решение собрания акционеров, п. 3","20.11.2026","Дивиденды за 2025 год не выплачивать."],
    balance:["Долг под плавающую ставку","Примечание 14 к отчётности","18.11.2026","Чистый долг / EBITDA — 3,1×. Доля долга под плавающую ставку — 68%."],
    operations:["Выручка выросла, денежный поток снизился","Отчёт о денежных потоках","18.11.2026","Выручка выросла на 8%, свободный денежный поток снизился на 11% год к году."]},
  B:{
    dividend:["Дивиденд утверждён","Решение собрания акционеров, п. 4","19.11.2026","Утвердить дивиденд 12 ₽ на акцию. Дата закрытия реестра — 18 декабря 2026 года."],
    balance:["Умеренная долговая нагрузка","Примечание 7 к отчётности","18.11.2026","Чистый долг / EBITDA — 1,2×, свободный денежный поток вырос на 4%."],
    operations:["Выручка выросла на 5%","Отчёт о финансовых результатах","18.11.2026","Выручка выросла на 5% год к году."]},
  C:{
    dividend:["Дивиденд 8 ₽ утверждён","Решение собрания акционеров","19.11.2026","Утвердить дивиденд 8 ₽ на акцию. Дата закрытия реестра — 14 декабря 2026 года."],
    balance:["Низкая долговая нагрузка","Примечание к учебной отчётности","18.11.2026","Чистый долг / EBITDA — 0,9×."],
    operations:["Денежный поток вырос на 6%","Учебный отчёт о денежных потоках","18.11.2026","Выручка и свободный денежный поток выросли на 6%."]},
  D:{
    dividend:["Дивиденд 10 ₽ утверждён","Решение собрания акционеров","20.11.2026","Утвердить дивиденд 10 ₽ на акцию. Дата закрытия реестра — 22 декабря 2026 года."],
    balance:["Повышенная долговая нагрузка","Примечание к учебной отчётности","18.11.2026","Чистый долг / EBITDA — 3,2×."],
    operations:["Выручка выросла на 14%","Учебный отчёт о финансовых результатах","18.11.2026","Выручка выросла на 14%, свободный денежный поток вырос на 9%."]},
  O1:{bond:["Условия купона действуют","Параметры выпуска 01","19.11.2026","Купон фиксированный. Изменений в графике выплат нет."]},
  O2:{bond:["Нет свежего снимка заявок","Журнал рыночных данных","20.11.2026","Снимок стакана для выпуска 02 отсутствует. Оценка цены исполнения недоступна."]}
};
const auditDefaults = {
  A:{type:"dividend",text:"Получить ближайшие дивиденды СеверТеха",description:"Ожидаю ближайшую выплату по итогам 2025 года. Пересмотрю позицию, если компания отменит дивиденды или существенно изменит условия выплат.",term:"1 месяц",budget:30000},
  B:null,
  C:null,
  D:null,
  O1:{type:"preserve",text:"Сохранить капитал и получать купон",description:"Планирую держать выпуск до погашения и получать купон по утверждённому графику.",term:"6 месяцев",budget:25000},
  O2:{type:"preserve",text:"Сохранить капитал до погашения",description:"Планирую держать выпуск до погашения. Перед действиями важно учитывать ликвидность и доступность торгов.",term:"1 год",budget:23000}
};
const auditLabels = {unset:"Добавить цель",broken:"Цель нарушена",watch:"Требует проверки",ok:"Цель сохраняется",missing:"Мало данных"};
const auditStorage="vira.sanitar.goals.v1";
let auditHistory={};
function validAuditGoal(value){return value && Object.hasOwn(auditGoals,value.type) && typeof value.text==="string" && auditTerms.includes(value.term) && typeof value.date==="string" && (value.budget==null || (Number.isFinite(value.budget)&&value.budget>0)) && (value.description==null || typeof value.description==="string");}
function normalizeAuditGoals(values){return values.filter(validAuditGoal).map(value=>({...value,budget:Number.isFinite(value.budget)&&value.budget>0?value.budget:null,description:typeof value.description==="string"?value.description:""}));}
try{
  const loaded=JSON.parse(localStorage.getItem(auditStorage)||"{}");
  for(const key of Object.keys(auditDefaults)){
    if(Array.isArray(loaded?.[key])) auditHistory[key]=normalizeAuditGoals(loaded[key]);
  }
}catch{}
function auditEscape(value){
  return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function auditGoal(key){return auditHistory[key]?.at(-1) || (auditDefaults[key]?{...auditDefaults[key],date:"01.10.2026"}:null);}
const stockGoalChecks = {
  A:{
    dividend:["broken","dividend","Ближайшая выплата, ради которой рассматривается акция, отменена."],
    preserve:["watch","balance","Плавающая ставка и долг выше учебного порога 3× требуют проверки."],
    growth:["watch","operations","При растущей выручке денежный поток сокращается. Проверьте устойчивость роста."]},
  B:{
    dividend:["ok","dividend","Акционеры утвердили выплату 12 ₽ на акцию. Реестр закрывается 18 декабря 2026 года."],
    preserve:["ok","balance","Чистый долг составляет 1,2× EBITDA, ниже учебного порога 3×. Сохранение покупательной способности зависит и от инфляции."],
    growth:["ok","operations","По учебному отчёту выручка выросла на 5%."]},
  C:{
    dividend:["ok","dividend","Акционеры утвердили выплату 8 ₽ на акцию. Реестр закрывается 14 декабря 2026 года."],
    preserve:["ok","balance","Чистый долг ниже годовой EBITDA по учебной отчётности."],
    growth:["ok","operations","Выручка и свободный денежный поток выросли на 6%."]},
  D:{
    dividend:["ok","dividend","Акционеры утвердили выплату 10 ₽ на акцию. Реестр закрывается 22 декабря 2026 года."],
    preserve:["watch","balance","Долговая нагрузка 3,2× превышает учебный порог 3×."],
    growth:["ok","operations","Выручка выросла на 14%, свободный денежный поток — на 9%."]}
};
function auditResult(key,type=auditGoal(key)?.type){
  if(!type) return ["unset",null,"Цель пока не задана."];
  if(key==="O2") return ["missing","bond","Для проверки ликвидности нужен свежий стакан."];
  if(key==="O1") return ["ok","bond","График выплат соответствует сохранённой цели."];
  if(type==="trade") return ["missing","operations","Для короткой идеи нужен актуальный внутридневной сигнал."];
  return stockGoalChecks[key][type];
}
function auditBadge(status){return '<span class="audit-badge '+status+'">'+auditLabels[status]+'</span>';}
const auditInfoSymbol='<span class="audit-info-symbol" aria-hidden="true">i</span>';

function auditSourcesText(title,subtitle,items){
  const sources=items.map(({key,facts})=>{
    const asset=assets[key];
    const entries=facts.map(fact=>{
      const [heading,source,date,quote]=auditSources[key][fact];
      return [heading,`${source} · ${date}`,quote].join("\r\n");
    });
    return [`${asset.name} (${asset.ticker})`,...entries].join("\r\n\r\n");
  });
  return "\uFEFF"+[title,subtitle,...sources].join("\r\n\r\n");
}

function auditSourceDownload(contents,filename,label){
  return `<button type="button" class="audit-info-control audit-source-download" data-file-text="${encodeURIComponent(contents)}" data-file-name="${auditEscape(filename)}" aria-label="${label}" title="${label}">${auditInfoSymbol}</button>`;
}

function auditSourceMeta(source,date){
  return `<small class="audit-source-meta"><span>${source}</span><time datetime="${date.split(".").reverse().join("-")}">${date}</time></small>`;
}

document.addEventListener("click",event=>{
  const button=event.target.closest("[data-file-text]");
  if(!button) return;
  const file=new Blob([decodeURIComponent(button.dataset.fileText)],{type:"text/plain;charset=utf-8"});
  const url=URL.createObjectURL(file);
  const link=document.createElement("a");
  link.href=url;
  link.download=button.dataset.fileName;
  link.hidden=true;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});
function portfolioNewsAndGoals(state){
  const keys=Object.keys(state.amounts).filter(k=>state.amounts[k]>0);
  const alerts=keys.map(key=>{
    const [status,fact,why]=auditResult(key);
    if(!["broken","watch","missing"].includes(status)) return null;
    const record=auditSources[key][fact];
    const title=status==="missing"?`${assets[key].name}: данных недостаточно`:`${assets[key].name}: ${record[0].toLowerCase()}`;
    const summary=status==="missing"?"Не хватает данных для надёжной оценки позиции.":why;
    const followUp=status==="missing"?"Получить свежие рыночные данные и повторить проверку.":`Сопоставить новость с целью «${auditEscape(auditGoal(key)?.text||"")}» и проверить, сохраняется ли основание держать бумагу.`;
    return `<article class="attention-item ${status}"><div class="attention-icon" aria-hidden="true">${status==="missing"?"?":"!"}</div><div class="attention-copy"><h3>${title}</h3><p>${summary}</p><details><summary class="audit-info-control" aria-label="Что проверить" title="Что проверить">${auditInfoSymbol}</summary><p>${followUp}</p><small>${record[1]} · ${record[2]} · учебный документ</small></details></div></article>`;
  }).filter(Boolean);
  return `<aside class="portfolio-brief" aria-labelledby="attention-title"><div class="attention-head"><h2 id="attention-title">Требует внимания</h2><span class="attention-count">${alerts.length}</span></div><div class="attention-list">${alerts.length?alerts.join(""):`<p class="attention-empty">Сейчас нет позиций, которым нужна дополнительная проверка.</p>`}</div></aside>`;
}
function auditGoalChoices(type,term){
  const typeOptions=Object.entries(auditGoals).map(([value,label])=>`<option value="${value}" ${value===type?"selected":""}>${label}</option>`).join("");
  const termOptions=auditTerms.map(value=>`<option value="${value}" ${value===term?"selected":""}>${value}</option>`).join("");
  return `<label>Что отслеживать<select name="type">${typeOptions}</select></label>
    <label>Срок<select name="term">${termOptions}</select></label>`;
}

function auditGoalForm(key,goal){
  return `<form class="goal-form" data-goal-form="${key}">
    <label class="goal-text-label">Название цели<input name="text" maxlength="${auditGoalTitleLimit}" required placeholder="Например, получить дивиденды" value="${auditEscape(goal?.text || "")}"></label>
    <label class="goal-description-label">Подробное описание цели<textarea name="description" maxlength="${auditGoalDescriptionLimit}" rows="3" required placeholder="Какого результата вы ждёте и при каких условиях пересмотрите цель?">${auditEscape(goal?.description||"")}</textarea></label>
    ${auditGoalChoices(goal?.type||"dividend",goal?.term||"1 месяц")}
    <label>Бюджет позиции, ₽<input type="number" name="budget" min="1" step="1" required placeholder="Например, 30 000" value="${goal?.budget??""}"></label>
    <div class="goal-form-actions"><button class="button">Сохранить цель</button><a class="button secondary" href="#asset/${key}">Отмена</a></div>
  </form>`;
}

function auditGoalPage(key,title,{showHistory,showAlternatives}){
  const item=assets[key];
  const goal=showHistory?null:auditGoal(key);
  const hasPosition=modes[mode].amounts[key]>0;
  const showFit=!showHistory&&(showAlternatives||goal!==null||!hasPosition);
  const pageClass=showHistory?" goal-history-page":showFit?"":" goal-form-page";
  return `<div class="goal-page${pageClass}">
    <a class="back" href="#asset/${key}"><span aria-hidden="true">‹</span> К карточке бумаги</a>
    <h1 id="goal-page-title">${title}</h1>
    <section class="card${showHistory?"":" goal-setup"}" aria-labelledby="goal-instrument-title">
      <header class="goal-page-heading">${symbol(item)}
        <h2 id="goal-instrument-title" class="goal-instrument-title">${item.name} <small>· ${item.ticker}</small></h2>
      </header>
      ${showHistory?auditHistoryList(key):auditGoalForm(key,goal)}
    </section>
    ${showFit?`<div data-goal-fit-preview>${goalFitResults(key,goal?.type||"dividend",goal?.budget)}</div>`:""}
  </div>`;
}

function auditHistoryList(key){
  const history=[...(auditHistory[key]||[])].reverse();
  if(auditDefaults[key]) history.push({...auditDefaults[key],date:"01.10.2026"});
  if(!history.length) return `<p class="goal-history-note">Сохранённых целей пока нет.</p>${link("asset/"+key+"/goal","Добавить цель")}`;

  return `<ul class="goal-history-list">${history.map(entry=>auditHistoryEntry(key,entry)).join("")}</ul>`;
}

function auditHistoryEntry(key,entry){
  const [status,fact,why]=auditResult(key,entry.type);
  const [title,source,date]=auditSources[key][fact];
  return `<li class="goal-history-entry">
    <div>
      <header>
        <small class="goal-history-date">Сохранена ${auditEscape(entry.date)}</small>
        <h3>${auditEscape(entry.text)}</h3>
      </header>
      ${entry.description?`<p class="goal-description">${auditEscape(entry.description)}</p>`:""}
      ${auditGoalMeta(entry)}
    </div>
    <div class="goal-history-result">
      <header>${auditBadge(status)}<h4>${title}</h4></header>
      <p class="goal-description">${why}</p>
      ${auditSourceMeta(source,date)}
    </div>
  </li>`;
}

function auditGoalMeta(goal){
  return `<dl class="goal-meta">
    <div><dt>Тип цели</dt><dd>${auditGoals[goal.type]}</dd></div>
    <div><dt>Срок</dt><dd>${goal.term}</dd></div>
    <div><dt>Бюджет позиции</dt><dd>${goal.budget?money(goal.budget):"Не указан"}</dd></div>
  </dl>`;
}

function auditThesis(key){
  const goal=auditGoal(key);
  if(!goal) return `<section class="card audit-thesis goal-empty" aria-labelledby="goal-title">
    <div class="audit-goal-panel">
      <h2 id="goal-title">Цель покупки</h2>
      <p class="goal-description">Укажите, зачем вы держите бумагу и при каких условиях пересмотрите позицию.</p>
      <div class="goal-actions">${link("asset/"+key+"/goal","Добавить цель")}</div>
    </div>
  </section>`;

  return `<section class="card audit-thesis" aria-label="Цель покупки и её проверка">
    <div class="audit-goal-panel">
      <div class="goal-panel-heading"><h2>Цель покупки</h2><small>Сохранена ${auditEscape(goal.date)}</small></div>
      <h3 class="goal-title">${auditEscape(goal.text)}</h3>
      ${goal.description?`<p class="goal-description">${auditEscape(goal.description)}</p>`:""}
      ${auditGoalMeta(goal)}
      <div class="goal-actions">
        ${link("asset/"+key+"/goal","Изменить цель")}
        ${link("asset/"+key+"/history","История проверок",{variant:"goal-history-link"})}
      </div>
    </div>
    ${auditFindingPanel(key)}
  </section>`;
}

function auditFindingPanel(key){
  const [status,fact,why]=auditResult(key);
  const [title,source,date]=auditSources[key][fact];
  const asset=assets[key];
  const facts=[fact,...Object.keys(auditSources[key]).filter(sourceFact=>sourceFact!==fact)];
  const sources=auditSourcesText("VIRA. Источники по бумаге","Учебные документы",[{key,facts}]);
  return `<section class="audit-finding" aria-labelledby="goal-check-title">
    <div class="goal-panel-heading"><h2 id="goal-check-title">Проверка цели</h2>${auditBadge(status)}</div>
    <div class="audit-finding-record">
      <div><h3>${title}</h3><p>${why}</p></div>
      <div class="audit-finding-source">
        ${auditSourceMeta(source,date)}
        ${auditSourceDownload(sources,`VIRA-${asset.ticker}-источники.txt`,"Скачать все источники бумаги")}
      </div>
    </div>
    ${asset.kind==="Акция"&&status!=="ok"?link(`asset/${key}/goal/alternatives/${mode}/${horizon.days}`,"Сравнить с альтернативами"):""}
  </section>`;
}
const ledgerKey="vira.sanitar.portfolio.v1";
let fitSelection=null, fitPreview=null, fitNotice="";
let loadedLedger;
function restoreAuditPortfolio(){
  try{
    const ledger=localStorage.getItem(ledgerKey);
    if(ledger===loadedLedger) return;
    loadedLedger=ledger;
    const saved=JSON.parse(ledger||"null");
    if(!saved) return;
    for(const [id,original] of Object.entries(modes)){
      const copy=saved.modes?.[id];
      const zeroPositions=Object.fromEntries(Object.entries(original.amounts).filter(([,amount])=>amount===0));
      const amounts={...zeroPositions,...copy?.amounts};
      if(copy && Number.isFinite(copy.cash) && copy.cash>=0 && Object.keys(original.amounts).every(k=>Number.isFinite(amounts[k]) && amounts[k]>=0)){
        original.cash=copy.cash;
        original.amounts=Object.fromEntries(Object.keys(original.amounts).map(k=>[k,amounts[k]]));
      }
    }
    if(saved.history && typeof saved.history==="object"){
      for(const k of Object.keys(auditDefaults)) if(Array.isArray(saved.history[k])) auditHistory[k]=normalizeAuditGoals(saved.history[k]);
    }
  }catch{}
}
function saveAuditPortfolio(){
  try{
    const ledger=JSON.stringify({modes,history:auditHistory});
    localStorage.setItem(ledgerKey,ledger);
    loadedLedger=ledger;
    return true;
  }catch{return false;}
}

function resetAuditPortfolio(){
  restoreAuditPortfolio();
  modes[mode]=structuredClone(initialModes[mode]);
  fitSelection=null;
  fitPreview=null;
  fitNotice=saveAuditPortfolio()?"Исходный учебный портфель восстановлен.":"Исходный учебный портфель восстановлен на время сеанса.";
  render(true);
}

function fitCandidate(item,sourceKey,maxChange,sources){
  const asset=assets[item.key];
  const afterLabel=sourceKey?"После замены":"После покупки";
  return `<article class="card fit-result">
    <header class="fit-asset">${symbol(asset)}<div><h3>${asset.name}</h3><small>${asset.ticker}</small></div></header>
    <section class="fit-match">
      <h4>Почему подходит</h4>
      <p>${item.why}</p>
      ${auditSourceDownload(sources,"VIRA-источники-подбора.txt","Скачать все источники подбора")}
    </section>
    <dl class="fit-scenarios" aria-label="Итоговая стоимость портфеля в базовом сценарии">
      ${portfolioScenarioRow(item.after,1,maxChange)}
    </dl>
    ${portfolioLimits(item.after,`Лимиты ${afterLabel.toLowerCase()}`)}
    <dl class="fit-purchase">
      <div><dt>Покупка</dt><dd>${money(item.bought)}</dd></div>
      <div><dt>Количество</dt><dd>${item.units.toLocaleString("ru-RU")} шт.</dd></div>
    </dl>
    <button type="button" class="button" data-fit-apply="${item.key}">Применить в учебном портфеле</button>
  </article>`;
}

function fitCandidates(sourceKey,type,budget){
  const state=modes[mode];
  const sellAmount=sourceKey?Math.floor(budget/assets[sourceKey].price)*assets[sourceKey].price:0;
  const verdicts=Object.keys(assets).filter(k=>assets[k].kind==="Акция" && k!==sourceKey).map(key=>{
    const [status,fact,why]=auditResult(key,type);
    const feeRate=.0005, buyBudget=sourceKey?sellAmount*(1-feeRate):budget, units=Math.floor(buyBudget/(assets[key].price*(1+feeRate)));
    const bought=units*assets[key].price,fees=sizes((bought+sellAmount)*feeRate);
    const amounts={...state.amounts}; if(sourceKey) amounts[sourceKey]-=sellAmount;
    amounts[key]+=bought;
    const cash=sizes(state.cash+sellAmount-bought-fees);
    const after=calculate(amounts,cash);
    const eligible=status==="ok" && units>0 && !after.limit;
    return {key,fact,after,bought,eligible,units,why,cash,amounts};
  });
  return verdicts.filter(item=>item.eligible);
}

function fitResults({sourceKey,type,budget,term,goalText}){
  const eligible=fitCandidates(sourceKey,type,budget);
  fitPreview={sourceKey,type,term,goalText,eligible,mode,startingState:JSON.stringify(modes[mode])};
  const maxChange=Math.max(1,...eligible.map(item=>Math.abs(item.after.changes[1])));
  const sources=auditSourcesText("VIRA. Источники подбора",`Учебные документы · ${auditGoals[type]}`,eligible.map(({key,fact})=>({key,facts:[fact]})));
  return `<section class="fit-results" aria-labelledby="fit-results-title">
    <h2 id="fit-results-title">Подходят портфелю</h2>
    ${eligible.length?`<div class="fit-grid">${eligible.map(item=>fitCandidate(item,sourceKey,maxChange,sources)).join("")}</div>`:`<p class="card fit-empty">В этом учебном наборе подходящих вариантов нет.</p>`}
  </section>`;
}

function goalFitResults(key,type,budget){
  const state=modes[mode];
  const sourceKey=state.amounts[key]>0?key:null;
  const available=sourceKey?state.amounts[sourceKey]:state.cash;
  const amount=Math.floor(Math.min(available,budget??available));
  return fitResults({sourceKey,type,budget:amount});
}

function refreshGoalFitResults(form){
  const results=form.closest(".goal-page").querySelector("[data-goal-fit-preview]");
  if(!results) return;
  const {type,budget}=form.elements;
  results.innerHTML=goalFitResults(form.dataset.goalForm,type.value,budget.value?Number(budget.value):undefined);
}

function fitPage(sourceKey){
  const state=modes[mode], available=sourceKey?state.amounts[sourceKey]:state.cash;
  const previous=sourceKey?auditGoal(sourceKey):null;
  const selection=fitSelection?.sourceKey===sourceKey?fitSelection:{sourceKey,type:previous?.type||"dividend",budget:sourceKey?Math.round(available/2):available};
  const {type}=selection;
  const budget=Math.min(selection.budget,Math.floor(available));
  const goalText=selection.text || (previous?.type===type?(previous.description||previous.text):auditGoals[type]);
  const term=selection.term || previous?.term || "1 месяц";
  return `<a class="back" href="#${sourceKey?"asset/"+sourceKey:"portfolio"}"><span aria-hidden="true">‹</span> ${sourceKey?"К карточке бумаги":"К портфелю"}</a>
    <section class="card fit-setup goal-setup" aria-labelledby="fit-title">
      <header class="goal-page-heading fit-heading">
        <div><h1 id="fit-title">${sourceKey?"Замена под цель":"Подбор по цели"}</h1>
          ${sourceKey?`<p>Сравнение с удержанием позиции «${assets[sourceKey].name}»</p>`:""}
        </div>
        <dl class="fit-available"><dt>${sourceKey?"Стоимость позиции":"Свободные средства"}</dt><dd>${money(available)}</dd></dl>
      </header>
      <form class="goal-form fit-form" data-fit-form="${sourceKey||""}">
        <label class="goal-description-label">Моя цель<textarea name="goalText" rows="4" maxlength="${auditGoalDescriptionLimit}" data-suggested-goal="${auditGoals[type]}" placeholder="Какого результата вы ждёте и при каких условиях пересмотрите цель?" required>${auditEscape(goalText)}</textarea></label>
        ${auditGoalChoices(type,term)}
        <label>${sourceKey?"Сумма сокращения":"Бюджет покупки"}, ₽<input type="number" name="budget" min="1" max="${available}" step="1" required value="${budget}"></label>
        <div class="goal-form-actions"><button class="button" ${available<1?"disabled":""}>Пересчитать</button></div>
      </form>
    </section>
    ${fitResults({sourceKey,type,budget,term,goalText})}`;
}
document.addEventListener("submit",event=>{
  const form=event.target;
  if(!form.matches("[data-goal-form],[data-fit-form]")) return;
  event.preventDefault();
  const values=new FormData(form);
  if(form.hasAttribute("data-fit-form")){
    fitSelection={sourceKey:form.dataset.fitForm||null,type:values.get("type"),term:values.get("term"),text:values.get("goalText").trim(),budget:Number(values.get("budget"))};
  }else{
    const key=form.dataset.goalForm, text=values.get("text").trim();
    if(!text){form.elements.text.setCustomValidity("Введите цель покупки");form.elements.text.reportValidity();form.elements.text.oninput=()=>form.elements.text.setCustomValidity("");return;}
    const budget=Number(values.get("budget"));
    if(!Number.isFinite(budget)||budget<1){form.elements.budget.setCustomValidity("Укажите бюджет позиции");form.elements.budget.reportValidity();form.elements.budget.oninput=()=>form.elements.budget.setCustomValidity("");return;}
    const goal={type:values.get("type"),text,description:values.get("description").trim(),term:values.get("term"),budget,date:new Date().toLocaleDateString("ru-RU")};
    restoreAuditPortfolio();
    (auditHistory[key]??=[]).push(goal);
    saveAuditPortfolio();
    location.replace("#asset/"+key);
    return;
  }
  render();
  document.querySelector(".fit-form .button")?.focus({preventScroll:true});
});

document.addEventListener("change",event=>{
  const form=event.target.closest("[data-fit-form]");
  if(!form || event.target.name!=="type") return;
  const goal=form.elements.goalText, suggested=auditGoals[event.target.value];
  if(!goal.value.trim() || goal.value===goal.dataset.suggestedGoal) goal.value=suggested;
  goal.dataset.suggestedGoal=suggested;
});
document.addEventListener("click",event=>{
  const apply=event.target.closest("[data-fit-apply]");
  if(!apply || apply.disabled || !fitPreview) return;
  const route=currentRoute();
  if(route.page!=="fit" && route.page!=="goal") return;
  const goalForm=route.page==="goal"?document.querySelector("[data-goal-form]"):null;
  const preview=fitPreview, state=modes[mode];
  const item=preview.eligible.find(v=>v.key===apply.dataset.fitApply);
  if(!item || preview.mode!==mode || (route.page==="goal" && goalForm?.dataset.goalForm!==route.key)) return;
  restoreAuditPortfolio();
  if(preview.startingState!==JSON.stringify(state)){
    if(goalForm) refreshGoalFitResults(goalForm);
    else render();
    main.querySelector(".fit-results h2").insertAdjacentHTML("afterend",'<p class="audit-notice" role="status">Портфель изменился. Проверьте обновлённые варианты.</p>');
    return;
  }
  const goalText=goalForm?(goalForm.elements.text.value.trim()||auditGoals[preview.type]):preview.goalText;
  const detailed=goalText.length>auditGoalTitleLimit || goalText.includes("\n");
  fitPreview=null;
  state.amounts=item.amounts;
  state.cash=item.cash;
  (auditHistory[item.key]??=[]).push({
    type:preview.type,
    text:detailed?auditGoals[preview.type]:goalText,
    description:goalForm?goalForm.elements.description.value.trim():detailed?goalText:"",
    term:goalForm?goalForm.elements.term.value:preview.term,
    date:new Date().toLocaleDateString("ru-RU")
  });
  const saved=saveAuditPortfolio();
  fitSelection=null;
  const applied=preview.sourceKey?"Применена замена позиции «"+assets[preview.sourceKey].name+"». Добавлено: ":"Добавлено в учебный портфель: ";
  fitNotice=applied+assets[item.key].name+", "+item.units+" шт. Цель покупки сохранена"+(saved?".":" на время сеанса.");
  location.hash="portfolio";
});
document.addEventListener("input",event=>{
  const goalForm=event.target.closest("[data-goal-form]");
  if(goalForm && (event.target.name==="type" || event.target.name==="budget")){
    refreshGoalFitResults(goalForm);
    return;
  }
  if(!event.target.closest("[data-fit-form]")) return;
  document.querySelectorAll("[data-fit-apply]").forEach(button=>{button.disabled=true;button.textContent="Пересчитайте после изменений";});
});
