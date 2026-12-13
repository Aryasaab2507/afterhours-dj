export type SavedVideo={videoId:string;title:string;artist:string;thumbnail:string;addedAt:string};
export type SavedSet={id:string;name:string;trackIds:string[];createdAt:string};
const FAV="afterhours:favorites";const SETS="afterhours:sets";const HISTORY="afterhours:history";
function read<T>(key:string,fallback:T):T{if(typeof window==="undefined")return fallback;try{return JSON.parse(localStorage.getItem(key)||"null")??fallback}catch{return fallback}}
function write<T>(key:string,value:T){if(typeof window!=="undefined"){localStorage.setItem(key,JSON.stringify(value));window.dispatchEvent(new CustomEvent("afterhours:library-change"))}}
export const getFavorites=()=>read<SavedVideo[]>(FAV,[]);
export const toggleFavorite=(video:SavedVideo)=>{const list=getFavorites();const exists=list.some(x=>x.videoId===video.videoId);write(FAV,exists?list.filter(x=>x.videoId!==video.videoId):[{...video,addedAt:new Date().toISOString()},...list]);return !exists};
export const getSavedSets=()=>read<SavedSet[]>(SETS,[]);
export const saveSet=(name:string,trackIds:string[])=>{const set={id:crypto.randomUUID(),name,trackIds,createdAt:new Date().toISOString()};write(SETS,[set,...getSavedSets()]);return set};
export const removeSet=(id:string)=>write(SETS,getSavedSets().filter(s=>s.id!==id));
export const getHistory=()=>read<SavedVideo[]>(HISTORY,[]);
export const addHistory=(video:SavedVideo)=>write(HISTORY,[{...video,addedAt:new Date().toISOString()},...getHistory().filter(x=>x.videoId!==video.videoId)].slice(0,50));
