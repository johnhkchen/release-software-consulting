import{P as S}from"./ProductCard-Bptp24lM.js";import{n as v,c as T,t as k}from"./products-WMIafcUz.js";import"./iframe-CTwyR7fs.js";import"./preload-helper-Dp1pzeXC.js";import"./attributes-DaSlMUvw.js";const N={title:"Components/Card/ProductCard",component:S,argTypes:{allowGeneration:{control:"boolean",description:"Enable hover-to-generate overlay for products without images"},onGenerateClick:{action:"generateClick",description:"Callback when generate button is clicked"}}},y=T({name:"Mysterious Tea Blend",slug:"mysterious-tea-blend",description:"A rare blend waiting to be visualized",price:2800,facets:["Tea","Premium","Limited"],featuredAsset:"placeholder.jpg"}),E=T({name:"Dragon Well Green Tea",slug:"dragon-well-green-tea",description:"Premium Chinese green tea",price:3200,facets:["Tea","Green","Premium"],featuredAsset:"https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400&h=400&fit=crop"}),e={args:{product:v,allowGeneration:!1}},r={args:{product:E,allowGeneration:!0}},o={args:{product:y,allowGeneration:!1}},a={args:{product:y,allowGeneration:!0},parameters:{docs:{description:{story:'Hover over the card to see the "Generate Image" button appear.'}}}},t={args:{product:k,allowGeneration:!1}},s={args:{product:v,allowGeneration:!1}};var n,c,d;e.parameters={...e.parameters,docs:{...(n=e.parameters)==null?void 0:n.docs,source:{originalSource:`{
  args: {
    product: noodleProduct,
    allowGeneration: false
  }
}`,...(d=(c=e.parameters)==null?void 0:c.docs)==null?void 0:d.source}}};var i,u,l;r.parameters={...r.parameters,docs:{...(i=r.parameters)==null?void 0:i.docs,source:{originalSource:`{
  args: {
    product: productWithImage,
    allowGeneration: true
  }
}`,...(l=(u=r.parameters)==null?void 0:u.docs)==null?void 0:l.source}}};var p,m,g;o.parameters={...o.parameters,docs:{...(p=o.parameters)==null?void 0:p.docs,source:{originalSource:`{
  args: {
    product: productWithoutImage,
    allowGeneration: false
  }
}`,...(g=(m=o.parameters)==null?void 0:m.docs)==null?void 0:g.source}}};var h,f,G;a.parameters={...a.parameters,docs:{...(h=a.parameters)==null?void 0:h.docs,source:{originalSource:`{
  args: {
    product: productWithoutImage,
    allowGeneration: true
  },
  parameters: {
    docs: {
      description: {
        story: 'Hover over the card to see the "Generate Image" button appear.'
      }
    }
  }
}`,...(G=(f=a.parameters)==null?void 0:f.docs)==null?void 0:G.source}}};var w,P,b;t.parameters={...t.parameters,docs:{...(w=t.parameters)==null?void 0:w.docs,source:{originalSource:`{
  args: {
    product: teaProduct,
    allowGeneration: false
  }
}`,...(b=(P=t.parameters)==null?void 0:P.docs)==null?void 0:b.source}}};var W,I,C;s.parameters={...s.parameters,docs:{...(W=s.parameters)==null?void 0:W.docs,source:{originalSource:`{
  args: {
    product: noodleProduct,
    allowGeneration: false
  }
}`,...(C=(I=s.parameters)==null?void 0:I.docs)==null?void 0:C.source}}};const _=["Default","WithImage","WithoutImage","WithGenerationEnabled","TeaProduct","NoodleProduct"];export{e as Default,s as NoodleProduct,t as TeaProduct,a as WithGenerationEnabled,r as WithImage,o as WithoutImage,_ as __namedExportsOrder,N as default};
