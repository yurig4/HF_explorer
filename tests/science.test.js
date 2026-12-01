
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { boys, orbitalAt } from '../src/core/gaussian.js';
import { ERI_KEYS, ONE_KEYS } from '../src/core/integrals.js';
import { mat, maxDiff } from '../src/core/matrix.js';
import { calculate } from '../src/core/scf.js';
import { scan } from '../src/core/scan.js';

const workbookPath = new URL('./fixtures/workbook-h2.json',import.meta.url);
const workbook = existsSync(workbookPath) ? JSON.parse(readFileSync(workbookPath,'utf8')) : null;
const workbookTest = { skip: workbook === null && 'Optional workbook data is not distributed' };
const result = calculate(1.4);
const final = result.history.at(-1);
const identity = mat((i,j)=>Number(i===j));
function close(a,b,tolerance,label = '') {
  assert.ok(Math.abs(a-b)<=tolerance, label + ' ' + a + ' ≠ ' + b + ' (tolerância ' + tolerance + ')');
}
function compare(actual, expected, tolerance, label = '') {
  if (Array.isArray(expected)) {
    assert.equal(actual.length,expected.length);
    expected.forEach((value,i)=>compare(actual[i],value,tolerance,label + '[' + i + ']'));
  } else close(actual,expected,tolerance,label);
}

test('Boys agrees with an independent composite Simpson quadrature',()=>{
  const N = 4096;
  for (const x of [0,1e-12,.1,1,3,15,31.999,32,50,500]) {
    let sum=1+Math.exp(-x);
    for(let i=1;i<N;i++) sum+=(i%2?4:2)*Math.exp(-x*(i/N)**2);
    close(boys(x),sum/(3*N),4e-14,'t='+x);
  }
  assert.throws(()=>boys(-1),RangeError);
});

test('workbook: all 180 one-electron contributions and 20 contracteds',workbookTest,()=>{
  const { oneTerms, one } = result;
  workbook.one.forEach((row,n)=>compare(ONE_KEYS.flatMap(k=>oneTerms.flat().map(t=>t[n][k])),row,6e-11,'1e row '+(n+10)));
  compare(ONE_KEYS.flatMap(k=>one[k].flat()),workbook.oneTotal,6e-10,'1e totals');
});

test('workbook: 1,296 ERI contributions, intermediates, and 16 tensor elements',workbookTest,()=>{
  const { two, twoTerms } = result;
  workbook.two.forEach((row,n)=>compare(ERI_KEYS.map(k=>{
    const t=twoTerms[k][n];
    return [t.P.p,t.Q.p,t.P.K,t.Q.K,t.argument,t.F0,t.value];
  }),row,6e-10,'2e row '+(n+10)));
  compare(ERI_KEYS.map(k=>two[k]),workbook.twoTotal,6e-11,'2e totals');
});

test('workbook: Löwdin, and the corresponding SCF history including orbital phases',workbookTest,()=>{
  compare(result.orthogonalization.X,workbook.X,4e-9);
  result.history.forEach((h,i)=>{
    const expected=workbook.scf[i];
    for (const key of ['G','F','FX','transformed','eps','Cp','C','Pout']) {
      let actual=h[key];
      if (key==='eps') actual=[[actual[0],0],[0,actual[1]]];
      if (key==='C'||key==='Cp') {
        const phases=actual[0].map((value,j)=>Math.sign(value*expected[key][0][j]));
        actual=actual.map(row=>row.map((value,j)=>value*phases[j]));
      }
      compare(actual,expected[key],8e-9,key+' iteration '+h.iteration);
    }
    compare([h.electronic,h.nuclear,h.total],expected.energy,3e-9);
    close(h.densityFrobenius,expected.error,3e-9);
  });
});

test('workbook: Cartesian grid with corrected row alignment and equivalent orbital phase',workbookTest,()=>{
  assert.equal(workbook.orb.length,1681);
  for (const [displayed,evaluated,expected] of workbook.orb) {
    assert.notDeepEqual(displayed,evaluated);
    const p=orbitalAt(result,...evaluated);
    compare([...p.atomic.flatMap(a=>a.terms),...p.atomic.map(a=>a.value),
      p.molecular[0].value,-p.molecular[1].value],expected,3e-9);
  }
});

test('lecture pages 29, 33, 35, 39–43 and independent PySCF example',()=>{
  close(result.one.S[0][1],.6593,5e-5);
  close(result.one.VA[0][0],-1.2266,5e-5);
  close(result.one.H[0][0],-1.1204,5e-5);
  close(result.orthogonalization.X[0][1],-.4685,5e-5);
  close(result.history[0].eps[0],-1.2528,5e-5);
  close(final.G[0][0],.7549,5e-5);
  close(final.F[0][1],-.5939,5e-5);
  close(final.electronic,-1.8310,5e-5);
  close(final.nuclear,.7143,5e-5);
  close(final.total,-1.1167,5e-5);
  // The independent example uses 3.42525091 for the first primitive.
  close(final.total,-1.11671432506,2e-9);
  compare(final.eps,[-.57820298,.67026777],2e-8);
});

test('RHF invariants across compressed, equilibrium and stretched geometries',()=>{
  assert.ok(result.oneTerms.flat().every(t=>t.length===9));
  assert.ok(ERI_KEYS.every(k=>result.twoTerms[k].length===81));
  const mid=orbitalAt(result,0,.37,.23);
  close(mid.molecular[1].value,0,1e-15);
  close(mid.density,2*mid.molecular[0].probability,1e-15);
  for (const R of [.25,.9,1.4,2.7,6,12,16,20]) {
    const r=calculate(R,{trace:false});
    const h=r.history.at(-1);
    assert.ok(r.converged, 'R = ' + R);
    const { S }=r.one;
    close(S[0][1],S[1][0],1e-14);
    close(h.F[0][1],h.F[1][0],1e-14);
    close(maxDiff(r.orthogonalization.check,identity),0,2e-14);
    close(maxDiff(h.orthogonality,identity),0,2e-14);
    close(maxDiff(h.aoResidual,mat(()=>0)),0,2e-13);
    close(h.electronCount,2,2e-14);
    close(h.residual,0,2e-14);
    for (const key of ERI_KEYS) {
      const [a,b,c,d]=key;
      close(r.two[key],r.two[b+a+c+d],1e-14);
      close(r.two[key],r.two[c+d+a+b],1e-14);
    }
  }
});

test('scan refines an interior minimum and reports edge minima without refining',()=>{
  const s=scan(.6,4,45);
  assert.equal(s.points.length,45);
  assert.equal(s.points[0].R,.6);
  assert.equal(s.points.at(-1).R,4);
  assert.ok(s.points.every(p=>p.converged));
  assert.ok(s.refined.total<s.sampled.total);
  close(s.refined.R,1.34592,2e-5);
  close(s.refined.total,-1.1175058858,1e-9);
  assert.equal(scan(2,4,5).refined,null);
  assert.throws(()=>scan(4,2,5),RangeError);
  assert.throws(()=>scan(.6,4,201),RangeError);
  assert.throws(()=>calculate(NaN),RangeError);
  assert.throws(()=>orbitalAt(result,0,Infinity,0),RangeError);
  assert.equal(calculate(1.4,{maxIterations:1}).converged,false);
});
