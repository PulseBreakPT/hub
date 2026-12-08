import {vehicleBudget} from './vehicleBudget.mjs';

it('separates the cost, sale and amount still needed',()=>{
 expect(vehicleBudget({purchase:'18000',fees:'1000',sale:'8000'},7000)).toEqual({
  state:'ready',outlay:19000,proceeds:8000,net:11000,balance:7000,shortfall:4000,
 });
});

it('treats a blank price as unknown and zero as a valid price',()=>{
 expect(vehicleBudget({purchase:''},1000)).toEqual({state:'empty'});
 expect(vehicleBudget({purchase:'0'},1000)).toMatchObject({state:'ready',net:0,shortfall:0});
});

it('can report cash left after a swap, without a negative shortfall',()=>{
 expect(vehicleBudget({purchase:'10.01',fees:'0.29',sale:'20.50'},0))
  .toMatchObject({state:'ready',outlay:10.30,net:-10.20,shortfall:0});
});

it.each(['-1','1e3','1.019','1000000000000.01','NaN'])('rejects invalid amounts: %s',purchase=>{
 expect(vehicleBudget({purchase},0)).toEqual({state:'invalid'});
});
