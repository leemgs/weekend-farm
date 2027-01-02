const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');
const { annualCounts } = require('../docs/annual-work.js');
test('all 12 months include exact task counts, including zero events and multiple tasks for a crop', () => {
  const rows = annualCounts([{sow:1, plant:1, harvest:12}, {sow:1, harvest:12}, {plant:6}, {bloom:4}]);
  assert.equal(rows.length, 12);
  assert.deepEqual(rows[0], {month:1,sow:2,plant:1,harvest:0,total:3});
  assert.deepEqual(rows[3], {month:4,sow:0,plant:0,harvest:0,total:0});
  assert.equal(rows.reduce((total,row) => total + row.total, 0), 6);
});
test('annual plan corresponds to every exact source-calendar task', () => {
  const source = fs.readFileSync(require.resolve('../docs/app.js'), 'utf8');
  const cropArray = source.slice(source.indexOf('const crops = ['), source.indexOf('];') + 2);
  const actual = vm.runInNewContext(cropArray + '\n;crops');
  const rows = annualCounts(actual);
  for (const kind of ['sow','plant','harvest']) {
    assert.equal(rows.reduce((sum,row)=>sum+row[kind],0),actual.filter(crop=>Number.isInteger(crop[kind])&&crop[kind]>=1&&crop[kind]<=12).length);
  }
  const html = fs.readFileSync(require.resolve('../docs/dashboard.html'), 'utf8');
  for (const id of ['annualWork','annualWorkTitle','annualWorkNote','annualWorkLegend','annualWorkRows','annualWorkSource']) assert.ok(html.includes('id="'+id+'"'));
  assert.ok(html.indexOf('app.js?v=') < html.indexOf('annual-work.js?v='));
});

test('browser render keeps bar lengths proportional and exact visible counts in both languages',()=>{
  const js=fs.readFileSync(require.resolve('../docs/annual-work.js'),'utf8');
  for (const en of [false,true]) {
    const map=new Map();
    const node=(name)=>({name,children:[],attrs:{},style:{},textContent:'',childNodes:[{textContent:''}],querySelectorAll:()=>[{textContent:''},{textContent:''}],append(...args){this.children.push(...args)},setAttribute(k,v){this.attrs[k]=v}});
    const document={getElementById(id){if(!map.has(id))map.set(id,node(id));return map.get(id)},createElement:node};
    vm.runInNewContext(js,{document,crops:[{sow:1,plant:1,harvest:12},{sow:1,harvest:12}],isEnglish:()=>en,Intl,Date});
    const rows=map.get('annualWorkRows').children;
    assert.equal(rows.length,12);
    assert.equal(rows[0].children[2].textContent, en?'Sow 2 · Transplant 1 · Harvest 0':'파종 2 · 정식 1 · 수확 0');
    assert.equal(rows[0].children[1].children[0].style.flexBasis,(2/3*100)+'%');
    assert.equal(rows[1].children[1].children[0].style.flexBasis,'0%');
    assert.equal(rows.filter(r=>r.attrs['aria-current']==='date').length,1);
  }
});
