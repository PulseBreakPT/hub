export const initialScrollChrome=Object.freeze({top:true,dock:true,anchor:0,y:0,t:0,velocity:0});
export function scrollChrome(previous,rawY,now=previous.t+16){
 const y=Math.max(0,Number.isFinite(rawY)?rawY:0);
 if(y<=2)return {...initialScrollChrome,anchor:y,y,t:now};
 const elapsed=Math.max(8,now-previous.t);
 const velocity=elapsed>150?0:.65*(y-previous.y)/elapsed+.35*previous.velocity;
 if(previous.top)return {top:false,dock:y<24,anchor:y,y,t:now,velocity};
 const delta=y-previous.anchor;
 // An intentional gesture wins quickly; small reversals do not make the dock flicker.
 const faster=Math.abs(velocity)>.45&&Math.sign(velocity)===Math.sign(delta);
 const threshold=delta<0?(faster?8:16):(faster?10:22);
 if(Math.abs(delta)<threshold)return {...previous,y,t:now,velocity};
 return {top:false,dock:delta<0,anchor:y,y,t:now,velocity};
}
