import { rankGear,tierFor,compareRanks,rankPosition } from './tierRanking.mjs';
const car=(stats,slug='car')=>({slug,title:slug,kind:'vehicles',sub_group:'Sports Cars',vehicle_source:'https://gtatown.com/garage/vehicles/'+slug,verified:'community',stats});
const ratings=(speed,acceleration,handling,strength)=>({'Speed rating / 10':speed,'Acceleration rating / 10':acceleration,'Handling rating / 10':handling,'Strength rating / 10':strength});
test('tier boundaries and unknown',()=>{expect([100,90,80,70,60,50,40,0,null].map(tierFor)).toEqual(['SSS','SS','S','A','B','C','D','F','Unranked']);});
test('no missing value becomes zero; zero is retained',()=>{expect(rankGear(car(ratings(8,8,8,undefined))).score).toBe(80);expect(rankGear(car(ratings(0,0,0,0))).score).toBe(0);expect(rankGear(car(ratings(9,undefined,undefined,undefined))).score).toBeNull();});
test('context, deterministic sorting and class rank',()=>{const a=car(ratings(9,9,9,2),'a'),b=car(ratings(6,6,6,9),'b');expect(compareRanks(a,b)).toBeLessThan(0);expect(rankGear(a,'Protection').score).toBeLessThan(rankGear(b,'Protection').score);expect(rankPosition(a,[b,a])).toEqual({position:1,total:2});});
test('no source or missing defining metric is unranked',()=>{expect(rankGear({...car(ratings(9,9,9,9)),vehicle_source:null}).score).toBeNull();expect(rankGear(car(ratings(9,9,9,undefined)),'Protection').score).toBeNull();});
