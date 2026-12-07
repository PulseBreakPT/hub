import assert from 'node:assert/strict';
import { claimResultFocus, dossierHistoryDistance, dossierNavigationState, followDossierState, requestResultFocus, takeResultScroll, validDossierReturn } from '../src/lib/dossierReturn.mjs';

const pages={'/vehicles':{type:'catalogue'},'/weapons':{type:'catalogue'},'/garage/compare':{type:'compare'}};
const catalogue={pathname:'/vehicles',search:'?q=banshee&group=Sports',key:'origin'};
const initial=dossierNavigationState(catalogue,pages['/vehicles'],'/vehicles/banshee','banshee',4,538);
const dossier={pathname:'/vehicles/banshee',state:initial,key:'first'};
const next=followDossierState(dossier,pages,'/vehicles/related-car');
const linked={pathname:'/vehicles/related-car',state:next,key:'second'};
assert.deepEqual(next.dossierReturn,{...initial.dossierReturn,target:'/vehicles/related-car'});
assert.notEqual(initial.dossierReturn,next.dossierReturn);
assert.equal(dossierHistoryDistance(validDossierReturn(linked,pages),6),2);
const third=followDossierState(linked,pages,'/vehicles/another-car/');
assert.deepEqual(third.dossierReturn,{...initial.dossierReturn,target:'/vehicles/another-car'});
assert.equal(dossierHistoryDistance(third.dossierReturn,21),null);
for(const invalid of ['/vehicles','/weapons','/garage/compare','/vehicles/banshee','//elsewhere.example','https://elsewhere.example/']) {
 assert.equal(followDossierState(dossier,pages,invalid),undefined);
}
assert.equal(followDossierState({pathname:'/vehicles/banshee'},pages,'/vehicles/related-car'),undefined);
assert.equal(followDossierState({...dossier,pathname:'/unrelated'},pages,'/vehicles/related-car'),undefined);
requestResultFocus(third.dossierReturn);
assert.equal(claimResultFocus(catalogue,'another-car'),false);
assert.equal(claimResultFocus(catalogue,'banshee'),true);
assert.equal(claimResultFocus(catalogue,'banshee'),false);
assert.equal(takeResultScroll('other','/vehicles'),undefined);
assert.equal(takeResultScroll('origin','/weapons'),undefined);
assert.equal(takeResultScroll('origin','/vehicles'),538);
assert.equal(takeResultScroll('origin','/vehicles'),undefined);
console.log('Related dossiers retain one valid catalogue origin and restore the original result.');
