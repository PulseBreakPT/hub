export const initialScrollChrome=Object.freeze({top:true,dock:true,anchor:0});
export function scrollChrome(previous,rawY){
 const y=Math.max(0,Number.isFinite(rawY)?rawY:0);
 if(y<=2)return {top:true,dock:true,anchor:y};
 if(previous.top)return {top:false,dock:y<24,anchor:y};
 const delta=y-previous.anchor;
 if(Math.abs(delta)<12)return previous;
 return {top:false,dock:delta<0,anchor:y};
}
