import {AnchorSync,HeroTunnel,NewsSections} from "@/components/home-rebuild";
import {Footer} from "@/components/footer-rebuild";
import AffiliateBanner from "@/components/AffiliateBanner";
import AdPlacement from "@/components/AdPlacement";
import {getHomeFeed} from "@/services/news";

export default async function Home(){
  const {articles,hero}=await getHomeFeed();
  return (
    <main>
      <AnchorSync/>
      <HeroTunnel articles={hero}/>
      <AdPlacement>
        <div className="affiliate-slot affiliate-slot--wide">
          <AffiliateBanner preset="strip"/>
        </div>
      </AdPlacement>
      <div id="latest"><NewsSections articles={articles}/></div>
      <div id="footer"><Footer/></div>
    </main>
  );
}
