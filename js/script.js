const $ = (id) => document.getElementById(id);
function num(id) {
  const v = Number($(id).value);
  return Number.isFinite(v) ? v : 0;
}
function fmt(v) {
  return new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: 2,
  }).format(v);
}
function showTab(which) {
  $("monthPanel").classList.toggle("hidden", which !== "month");
  $("quarterPanel").classList.toggle("hidden", which !== "quarter");
  $("monthTab").classList.toggle("active", which === "month");
  $("quarterTab").classList.toggle("active", which === "quarter");
}
$("mystery").addEventListener("change", () => {
  const v = $("mystery").value;
  $("m1Wrap").classList.toggle("hidden", v === "none");
  $("m2Wrap").classList.toggle("hidden", v !== "two");
});
function contribution(plan, fact, weight) {
  return plan > 0 ? (weight * fact) / plan : 0;
}
function calculateMonth() {
  const hours = num("hours"),
    mystery = $("mystery").value;
  const turn = contribution(num("turnPlan"), num("turnFact"), 70),
    acc = contribution(num("accPlan"), num("accFact"), 15),
    serv = contribution(num("servPlan"), num("servFact"), 15);
  const base = Math.min(120, turn + acc + serv);
  let mysteryAdj = 0,
    avgMystery = null;
  if (mystery === "one") avgMystery = num("m1");
  if (mystery === "two") avgMystery = (num("m1") + num("m2")) / 2;
  if (avgMystery !== null) mysteryAdj = avgMystery < 85 ? -5 : 5;
  const npsAdj = $("nps").value === "yes" ? -5 : 0;
  const total = base + mysteryAdj + npsAdj,
    eligible = hours >= 88;
  const category = total >= 105 ? "A" : total >= 90 ? "B" : "C";
  $("monthResult").innerHTML =
    `<div class="card"><div class="row"><div><div class="muted">Баллы за месяц</div><div class="result">${fmt(total)} б.</div></div><span class="pill">${eligible ? "Месяц идёт в зачёт" : "Месяц не идёт в зачёт"}</span></div>
 <table><tr><td>Оборот</td><td>${fmt(turn)} б.</td></tr><tr><td>Аксессуары</td><td>${fmt(acc)} б.</td></tr><tr><td>Сервисы</td><td>${fmt(serv)} б.</td></tr><tr><td>Сумма с ограничением 120</td><td>${fmt(base)} б.</td></tr><tr><td>Тайный покупатель ${avgMystery === null ? "(нет результата)" : "(среднее " + fmt(avgMystery) + "%)"}</td><td>${mysteryAdj > 0 ? "+" : ""}${mysteryAdj} б.</td></tr><tr><td>Негативный NPS</td><td>${npsAdj} б.</td></tr></table>
 <p style="margin:14px 0 0">Предварительная категория по месячному баллу: <strong>${category}</strong> <span class="muted">(категория по правилам присваивается за квартал)</span></p>
 <p class="muted">Для квартального расчёта перенесите итоговые баллы и часы в раздел «Квартал».</p></div>`;
}
function calculateQuarter() {
  const months = [1, 2, 3].map((i) => ({
      score: num("q" + i + "score"),
      hours: num("q" + i + "hours"),
    })),
    valid = months.filter((m) => m.hours >= 88);
  if (!valid.length) {
    $("quarterResult").innerHTML =
      '<div class="card">Нет зачтённых месяцев — категория не определяется.</div>';
    return;
  }
  const avg = valid.reduce((s, m) => s + m.score, 0) / valid.length;
  const cat = avg >= 105 ? "A" : avg >= 90 ? "B" : "C";
  $("quarterResult").innerHTML =
    `<div class="card"><div class="muted">Средний балл за квартал</div><div class="result">${fmt(avg)}</div><p>Категория: <span class="pill">${cat}</span></p><p class="muted">Зачтено месяцев: ${valid.length} из 3. Не зачтено: ${3 - valid.length}.</p></div>`;
}
