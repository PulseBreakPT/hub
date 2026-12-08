const album='https://www.rockstargames.com/newswire/article/k4a8955a93o747/grand-theft-auto-vi-the-album-now-available';
const score='https://www.rockstargames.com/newswire/article/39ak8a12395591/grand-theft-auto-vi-original-score-by-justice';
const rows=[
 ['album-partner','mcq','Medium','Which record company partnered with Rockstar on the GTA VI soundtrack album?',
  ['Atlantic Records','Blue Note Records','Deutsche Grammophon','RCA Records'],0,'Rockstar’s November 20 Newswire article names Atlantic Records as its partner for the soundtrack album.',album],
 ['album-count','mcq','Hard','How many original songs did Rockstar announce for GTA VI: The Album?',
  ['30','34','32','40'],1,'The November 20 announcement puts GTA VI: The Album at 34 original songs, distinct from the separate score release.',album],
 ['album-physical','tf','Easy','Rockstar announced physical copies of GTA VI: The Album on both vinyl and CD.',
  ['True','False'],0,'The November 20 release article lists a limited vinyl edition and a CD alongside streaming.',album],
 ['festival-location','mcq','Expert','Which venue did Rockstar name for the GTA VI launch music festival?',
  ['Mana Wynwood','Red Rocks Amphitheatre','Brixton Academy','Madison Square Garden'],0,'The November 20 article names Mana Wynwood in Miami as the festival venue.',album],
 ['festival-date','tf','Hard','The Newswire advertised the launch music festival for November 20, the same date as the soundtrack announcement.',
  ['True','False'],1,'The article is dated November 20 but advertises the festival for Saturday, November 21.',album],
 ['score-composer','mcq','Easy','Who composed the original score for GTA VI?',
  ['Justice','Daft Punk','Air','The Chemical Brothers'],0,'Rockstar credits Justice in its October 29 score announcement.',score],
 ['score-duo','mcq','Expert','Which pair does the official score announcement identify as Justice?',
  ['Gaspard Augé and Xavier de Rosnay','Thomas Bangalter and Guy-Manuel de Homem-Christo','Nicolas Godin and Jean-Benoît Dunckel','Tom Rowlands and Ed Simons'],0,'The October 29 announcement identifies the duo as Gaspard Augé and Xavier de Rosnay.',score],
 ['score-adaptive','tf','Medium','Rockstar describes the original score as a fixed playlist that does not respond to player activity.',
  ['True','False'],1,'The October 29 article describes an adaptive score that responds to how players engage with Leonida.',score],
 ['score-date','tf','Hard','Rockstar’s October announcement originally scheduled the separate Original Score album for December 11.',
  ['True','False'],0,'The dated announcement gives December 11 as the planned release date for the Original Score album.',score],
 ['score-bonus','tf','Expert','Rockstar’s initial score announcement limited digital bonus tracks to streaming subscriptions.',
  ['True','False'],1,'The October 29 announcement describes digital bonus tracks across all formats, not a streaming-only allocation.',score],
 ['score-trailer-song','mcq','Expert','Which track did Rockstar identify as appearing in the GTA VI Launch Trailer?',
  ['Flower in a Hurricane','Pusher','Genesis','Stress'],0,'The Original Score announcement singles out Flower in a Hurricane as heard in the Launch Trailer.',score],
 ['score-single','mcq','Legendary','Who is featured on the Original Score single Pusher?',
  ['Gesaffelstein','Tame Impala','SZA','King Gizzard & The Lizard Wizard'],0,'Rockstar names Gesaffelstein as the featured artist on Pusher in the October 29 announcement.',score],
];
export const newswireQuestions=rows.map(([id,type,difficulty,prompt,options,answer,explanation,url])=>({
 id:'newswire-'+id,type,difficulty,prompt,options,answer,explanation,
 source:{url,evidence:explanation,checked:'2026-12-08'},
 category:'Soundtrack & Releases',spoiler:false,
}));
