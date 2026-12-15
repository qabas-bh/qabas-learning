// Arabic mathematical notation: the first operand is at the right, and each
// numeral retains its digit order. Never reverse a numeral's characters.
const number='[٠-٩۰-۹0-9]+(?:[.٫٬,][٠-٩۰-۹0-9]+)*';
const operator='[+×÷−=≈<>≤≥]';
export const mathRuns=text=>text.matchAll(new RegExp(number+'(?:\\s*'+operator+'\\s*'+number+')*','gu'));
const numeric=new RegExp('^'+number+'$','u');
const sign=new RegExp('^'+operator+'$','u');
export function mathTokens(expression){
 const parts=expression.trim().split(/\s*([+×÷−=≈<>≤≥])\s*/u);
 return parts.length%2===1&&parts.every((part,i)=>(i%2?sign:numeric).test(part))?parts:[];
}
// An inequality must keep its mathematical meaning when its physical order flips.
export const rtlSign=(sign)=>({'<':'>','>':'<','≤':'≥','≥':'≤'}[sign]||sign);
export function mathVisualOrder(expression){
 const parts=mathTokens(expression);
 return parts.length>1?parts.reverse().map(rtlSign).join(' '):expression;
}
