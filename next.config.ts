import type {NextConfig} from "next";

const nextConfig:NextConfig={
  trailingSlash:false,
  experimental:{
    webpackBuildWorker:false,
    optimizePackageImports:["lucide-react"],
  },
  images:{
    formats:["image/avif","image/webp"],
    remotePatterns:[
      {protocol:"https",hostname:"images.unsplash.com"},
      {protocol:"https",hostname:"i.ytimg.com"},
      {protocol:"https",hostname:"**.uol.com.br"},
      {protocol:"https",hostname:"f.i.uol.com.br"},
      {protocol:"https",hostname:"**.trrsf.com"},
      {protocol:"https",hostname:"p2.trrsf.com"},
      {protocol:"https",hostname:"**.terra.com"},
      {protocol:"https",hostname:"images.terra.com"},
      {protocol:"https",hostname:"**.ebc.com.br"},
      {protocol:"https",hostname:"**.globo.com"},
      {protocol:"https",hostname:"**.glbimg.com"},
      {protocol:"https",hostname:"**.estadao.com.br"},
      {protocol:"https",hostname:"www.estadao.com.br"},
      {protocol:"https",hostname:"api.esportenoritmo.com"},
      {protocol:"https",hostname:"media.api-sports.io"},
      {protocol:"https",hostname:"account.superpartners.com"},
      {protocol:"https",hostname:"refbanners.com"},
    ],
  },

  async redirects(){
    return [
      {
        source:"/artigos/:slug",
        destination:"/artigo/:slug",
        permanent:true,
      },
      {
        source:"/articles/:slug",
        destination:"/artigo/:slug",
        permanent:true,
      },
      {
        source:"/sports",
        destination:"/esportes",
        permanent:true,
      },
      {
        source:"/sports/matches/:id",
        destination:"/esportes/partidas/:id",
        permanent:true,
      },
      {
        source:"/sports/teams/:id",
        destination:"/esportes/times/:id",
        permanent:true,
      },
      {
        source:"/sports/players/:id",
        destination:"/esportes/jogadores/:id",
        permanent:true,
      },
      {
        source:"/brand",
        destination:"/sobre",
        permanent:true,
      },
      {
        source:"/search",
        destination:"/busca",
        permanent:true,
      },
    ];
  },
};

export default nextConfig;
