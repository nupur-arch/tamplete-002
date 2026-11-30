import {NextResponse} from "next/server";
import {searchArticles} from "@/services/news";

export async function GET(request:Request){
  const q=new URL(request.url).searchParams.get("q")?.trim()??"";
  if(q.length<2){
    return NextResponse.json({items:[]});
  }
  try{
    const articles=await searchArticles(q,8);
    return NextResponse.json({
      items:articles.map((a)=>({
        id:a.id,
        slug:a.slug,
        title:a.title.replace(/\n/g," "),
        image:a.image,
        category:a.category,
      })),
    });
  }catch{
    return NextResponse.json({items:[]},{status:502});
  }
}
