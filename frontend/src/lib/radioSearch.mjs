const fold=value=>String(value??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();
export const radioWords=value=>fold(value).replace(/['’‘]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export const radioMatch=(query,...values)=>{
 const terms=radioWords(query).split(' ').filter(Boolean);
 const haystack=radioWords(values.join(' '));
 return terms.every(term=>haystack.includes(term));
};

export function radioTrackTarget(path,title,artist,mix){
 const params=new URLSearchParams({song:title});
 if(artist)params.set('artist',artist);
 if(mix)params.set('mix',mix);
 return path+'?'+params+'#dossier-tracklist';
}

export function radioExactTrack(track,song,artist,mix){
 const title=radioWords(song);
 return !!title&&radioWords(track.title)===title&&(!artist||radioWords(track.artist)===radioWords(artist))&&(!mix||radioWords(track.mix)===radioWords(mix));
}
