import{c as M,p as O,a as c,l as z,b as D,x as m,t as I,d as J,e as q,s as l,A as B,F as A,f as H,g as r,i as u}from"./iframe-CTwyR7fs.js";import"./legacy-Dj_-I7jX.js";import{e as K,i as Q}from"./each-X2K24d16.js";import{P as U}from"./ProductCard-Bptp24lM.js";import{n as V,c as e,t as W}from"./products-WMIafcUz.js";import"./preload-helper-Dp1pzeXC.js";import"./attributes-DaSlMUvw.js";t[A]="src/components/pdp/ProductGrid.svelte";var X=D(H('<div class="bg-white"><div class="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24 lg:max-w-7xl lg:px-8"><div class="md:flex md:items-center md:justify-between"><h2 class="text-2xl font-bold tracking-tight text-gray-900"> </h2> <p class="mt-2 text-sm text-gray-500 md:mt-0"> </p></div> <div class="mt-6 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 xl:gap-x-8"></div></div></div>'),t[A],[[10,0,[[11,2,[[12,4,[[13,6],[14,6]]],[17,4]]]]]]);function t(G,a){M(new.target),O(a,!1,t);let w=c(a,"products",24,()=>[]),j=c(a,"title",8,"All Products"),E=c(a,"description",8,"Explore our latest collection.");var b={...z()},i=X(),T=r(i),n=r(T),p=r(n),k=r(p),L=l(p,2),N=r(L),F=l(n,2);return m(()=>K(F,5,w,Q,(R,C)=>{m(()=>U(R,{get product(){return B(C)}}),"component",t,19,8,{componentTag:"ProductCard"})}),"each",t,18,6),I(()=>{u(k,j()),u(N,E())}),J(G,i),q(b)}const de={title:"Components/PDP/ProductGrid",component:t},Y=[V,e({name:"Tonkotsu Ramen",price:1550,featuredAsset:"ramen-tonkotsu.jpg"}),e({name:"Shoyu Ramen",price:1350,featuredAsset:"ramen-shoyu.jpg"}),e({name:"Gyoza",price:800,facets:["Side","Spicy"],featuredAsset:"gyoza.jpg"})],Z=[W,e({name:"Jasmine Green",price:1800,facets:["Green Tea"],featuredAsset:"tea-jasmine.jpg"}),e({name:"Oolong",price:2100,facets:["Oolong"],featuredAsset:"tea-oolong.jpg"}),e({name:"Matcha Set",price:4500,facets:["Accessories"],featuredAsset:"matcha-set.jpg"})],s={args:{title:"Ramen Selection",description:"Freshly made noodles and handcrafted broths.",products:Y}},o={args:{title:"Premium Teas",description:"Sourced from the finest gardens in the world.",products:Z}},d={args:{title:"New Arrivals",products:[]}};var g,f,h;s.parameters={...s.parameters,docs:{...(g=s.parameters)==null?void 0:g.docs,source:{originalSource:`{
  args: {
    title: "Ramen Selection",
    description: "Freshly made noodles and handcrafted broths.",
    products: noodleList
  }
}`,...(h=(f=s.parameters)==null?void 0:f.docs)==null?void 0:h.source}}};var v,x,y;o.parameters={...o.parameters,docs:{...(v=o.parameters)==null?void 0:v.docs,source:{originalSource:`{
  args: {
    title: "Premium Teas",
    description: "Sourced from the finest gardens in the world.",
    products: teaList
  }
}`,...(y=(x=o.parameters)==null?void 0:x.docs)==null?void 0:y.source}}};var S,P,_;d.parameters={...d.parameters,docs:{...(S=d.parameters)==null?void 0:S.docs,source:{originalSource:`{
  args: {
    title: "New Arrivals",
    products: []
  }
}`,...(_=(P=d.parameters)==null?void 0:P.docs)==null?void 0:_.source}}};const ce=["NoodleShopGrid","TeaEmporiumGrid","EmptyState"];export{d as EmptyState,s as NoodleShopGrid,o as TeaEmporiumGrid,ce as __namedExportsOrder,de as default};
