import type {Metadata} from "next";
import {Syne, Newsreader, DM_Sans} from "next/font/google";
import Script from "next/script";
import "./globals.css";
import {Providers} from "@/components/providers";
import {Header} from "@/components/header";
import {SiteJsonLd} from "@/components/site-json-ld";
import {WebVitals} from "@/components/web-vitals";
import {siteConfig} from "@/content/site.config";
import {SITE_URL} from "@/lib/seo";

const GTM_ID="GTM-KCF9NVG9";

const display=Syne({
  subsets:["latin"],
  variable:"--font-display",
  display:"swap",
  weight:["600","700","800"],
});
const body=Newsreader({
  subsets:["latin"],
  variable:"--font-body",
  display:"swap",
  weight:["400","500","600"],
});
const sans=DM_Sans({
  subsets:["latin"],
  variable:"--font-sans",
  display:"swap",
});

export const metadata:Metadata={
  metadataBase:new URL(SITE_URL),
  title:{
    default:`${siteConfig.niche}: notícias e guias | ${siteConfig.name}`,
    template:`%s | ${siteConfig.name}`,
  },
  description:siteConfig.tagline,
  robots:{
    index:true,
    follow:true,
    googleBot:{
      index:true,
      follow:true,
      "max-snippet":-1,
      "max-image-preview":"large",
      "max-video-preview":-1,
    },
  },
  verification:{
    google:process.env.NEXT_PUBLIC_GSC_VERIFICATION||undefined,
    other:process.env.NEXT_PUBLIC_BING_VERIFICATION
      ?{"msvalidate.01":process.env.NEXT_PUBLIC_BING_VERIFICATION}
      :undefined,
  },
  alternates:{
    types:{"application/rss+xml":`${SITE_URL}/rss.xml`},
  },
  icons:{
    icon:[
      {url:"/favicon.svg",type:"image/svg+xml"},
      {url:"/icon",type:"image/png"},
    ],
    shortcut:"/favicon.svg",
    apple:"/apple-icon",
  },
  openGraph:{
    type:"website",
    locale:"pt_BR",
    siteName:siteConfig.name,
    title:`${siteConfig.niche}: notícias e guias | ${siteConfig.name}`,
    description:siteConfig.tagline,
    images:[{url:"/og-image.svg",width:1200,height:630,alt:siteConfig.name}],
  },
  twitter:{card:"summary_large_image"},
};

export default function RootLayout({children}:{children:React.ReactNode}){
  return (
    <html lang="pt-BR" id="top" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href={process.env.API_BASE_URL?.replace(/\/api\/?$/,"") || "https://api.esportenoritmo.com"}/>
        <link rel="dns-prefetch" href={process.env.API_BASE_URL?.replace(/\/api\/?$/,"") || "https://api.esportenoritmo.com"}/>
        <link rel="preconnect" href="https://media.api-sports.io"/>
        <link rel="preconnect" href="https://www.googletagmanager.com"/>
      </head>
      <body className={`${display.variable} ${body.variable} ${sans.variable}`}>
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{display:"none",visibility:"hidden"}}
            title="Google Tag Manager"
          />
        </noscript>
        <Script id="gtm-datalayer" strategy="beforeInteractive">{`
          window.dataLayer=window.dataLayer||[];
          function gtag(){dataLayer.push(arguments);}
          gtag('js',new Date());
        `}</Script>
        <Script
          id="gtm"
          src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
          strategy="afterInteractive"
        />
        <Providers>
          <SiteJsonLd/>
          <WebVitals/>
          <Header/>
          {children}
        </Providers>
      </body>
    </html>
  );
}
