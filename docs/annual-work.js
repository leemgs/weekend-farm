/* Annual plan only: counts source-calendar events, not crop yield or field observations. */
(function () {
  'use strict';
  const kinds = ['sow', 'plant', 'harvest'];
  function annualCounts(cropRows) {
    return Array.from({ length: 12 }, (_, i) => {
      const month = i + 1;
      const row = { month };
      for (const kind of kinds) row[kind] = cropRows.filter(crop => crop[kind] === month).length;
      row.total = kinds.reduce((sum, kind) => sum + row[kind], 0);
      return row;
    });
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { annualCounts };
    return;
  }
  const section = document.getElementById('annualWork');
  if (!section || typeof crops === 'undefined') return;
  const en = typeof isEnglish === 'function' && isEnglish();
  const labels = en ? ['Sow', 'Transplant', 'Harvest'] : ['파종', '정식', '수확'];
  const rows = annualCounts(crops);
  const max = Math.max(1, ...rows.map(row => row.total));
  const currentMonth = new Date().getMonth() + 1;
  const title = en ? 'Annual farm work plan' : '12개월 농작업 일정 분포';
  document.getElementById('annualWorkTitle').textContent = title;
  document.getElementById('annualWorkNote').textContent = en
    ? 'Bars compare planned calendar entries on a common scale. A crop may appear in more than one task; these are not measured yields or completed work. The outlined row marks the current month.'
    : '막대는 캘린더에 기록된 예정 작업 항목 수를 같은 척도로 비교합니다. 한 작물이 여러 작업에 포함될 수 있으며, 실제 수확량이나 완료 실적이 아닙니다. 테두리는 이번 달입니다.';
  const legend = document.getElementById('annualWorkLegend');
  for (const [index, kind] of kinds.entries()) {
    const item = document.createElement('span');
    const swatch = document.createElement('i');
    swatch.className = 'annual-work-' + kind;
    swatch.setAttribute('aria-hidden', 'true');
    item.append(swatch, labels[index]);
    legend.append(item);
  }
  const list = document.getElementById('annualWorkRows');
  list.setAttribute('aria-label', title);
  for (const row of rows) {
    const item = document.createElement('li');
    if (row.month === currentMonth) item.setAttribute('aria-current', 'date');
    const month = document.createElement('span');
    month.className = 'annual-work-month';
    month.textContent = en
      ? new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2027, row.month - 1, 1)))
      : row.month + '월';
    const track = document.createElement('span');
    track.className = 'annual-work-track';
    track.setAttribute('aria-hidden', 'true');
    for (const kind of kinds) {
      const segment = document.createElement('span');
      segment.className = 'annual-work-' + kind;
      segment.style.flexBasis = (row[kind] / max * 100) + '%';
      track.append(segment);
    }
    const values = document.createElement('span');
    values.className = 'annual-work-values';
    values.textContent = kinds.map((kind, index) => labels[index] + ' ' + row[kind]).join(' · ');
    item.append(month, track, values);
    list.append(item);
  }
  if (en) {
    const source = document.getElementById('annualWorkSource');
    source.childNodes[0].textContent = 'Source: ';
    const links = source.querySelectorAll('a');
    links[0].textContent = 'farm calendar';
    links[1].textContent = 'app.js crop schedule';
  }
})();
