const MAX_CENTS = 100_000_000_000_000;
function parseAmount(value) {
 const text = String(value ?? '').trim();
 if (!text) return null;
 if (!/^\d{1,13}(?:\.\d{1,2})?$/.test(text)) return NaN;
 const [whole, fraction=''] = text.split('.');
 const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
 return cents <= MAX_CENTS ? cents : NaN;
}
export function vehicleBudget(values, balance) {
 const {purchase, fees, sale} = Object.fromEntries(['purchase','fees','sale'].map(key=>[key,parseAmount(values[key])]));
 if ([purchase, fees, sale].some(Number.isNaN)) return {state:'invalid'};
 if (purchase === null) return {state:'empty'};
 const outlay = purchase + (fees ?? 0);
 const proceeds = sale ?? 0;
 const net = outlay - proceeds;
 const rawBalance = parseAmount(balance);
 const available = Number.isFinite(rawBalance) ? rawBalance : 0;
 return {
  state:'ready', outlay:outlay/100, proceeds:proceeds/100, net:net/100,
  balance:available/100, shortfall:Math.max(0, net-available)/100,
 };
}
