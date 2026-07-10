export const isCooldownReady=(cooldowns:Record<string,string>,key:string,now=Date.now()):boolean=>{const until=cooldowns[key];return !until||Date.parse(until)<=now;};
export const setCooldown=(cooldowns:Record<string,string>,key:string,durationMs:number,now=Date.now()):Record<string,string>=>({...cooldowns,[key]:new Date(now+durationMs).toISOString()});
