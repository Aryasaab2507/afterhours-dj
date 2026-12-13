import {NextRequest,NextResponse} from "next/server";
export const runtime="nodejs";
export async function GET(req:NextRequest){
 const q=req.nextUrl.searchParams.get("q")?.trim();
 if(!q||q.length<2)return NextResponse.json({items:[]});
 const key=process.env.YOUTUBE_API_KEY;
 if(!key)return NextResponse.json({error:"YouTube search is not configured yet."},{status:503});
 const url=new URL("https://www.googleapis.com/youtube/v3/search");
 url.searchParams.set("part","snippet");url.searchParams.set("type","video");url.searchParams.set("maxResults","18");url.searchParams.set("q",q);url.searchParams.set("safeSearch","moderate");url.searchParams.set("videoEmbeddable","true");url.searchParams.set("key",key);
 try{const response=await fetch(url,{next:{revalidate:300}});const data=await response.json();if(!response.ok)return NextResponse.json({error:data.error?.message||"YouTube search failed."},{status:502});return NextResponse.json({items:(data.items||[]).map((v:any)=>({videoId:v.id?.videoId,title:v.snippet?.title,channel:v.snippet?.channelTitle,thumbnail:v.snippet?.thumbnails?.high?.url||v.snippet?.thumbnails?.medium?.url,publishedAt:v.snippet?.publishedAt}))});}
 catch{return NextResponse.json({error:"Unable to reach YouTube right now."},{status:502});}
}
