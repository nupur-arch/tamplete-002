import {redirect} from "next/navigation";
import {ARTICLE_PATH} from "@/lib/api/constants";

export default async function ArticlesRedirect({
  params,
}:{
  params:Promise<{slug:string}>;
}){
  const {slug}=await params;
  redirect(`${ARTICLE_PATH}/${slug}`);
}
