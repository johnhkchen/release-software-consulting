import{I}from"./ImageGenerationModal-CD-LdTnb.js";import{c as k}from"./products-WMIafcUz.js";import"./iframe-CTwyR7fs.js";import"./preload-helper-Dp1pzeXC.js";import"./each-X2K24d16.js";import"./attributes-DaSlMUvw.js";import"./button-0SgqDdw7.js";import"./utils-DdoMF_sD.js";const z={title:"Components/Generation/ImageGenerationModal",component:I,argTypes:{open:{control:"boolean",description:"Whether the modal is open"},onOpenChange:{action:"openChange",description:"Callback when modal open state changes"},onGenerated:{action:"generated",description:"Callback when image is generated and approved"},apiBaseUrl:{control:"text",description:"Base URL for API calls"}},parameters:{layout:"centered"}},n=k({name:"Imperial Dragon Well",slug:"imperial-dragon-well",description:"Premium Chinese green tea with smooth chestnut notes and a delicate sweetness. Hand-picked from the hills of Hangzhou.",price:4200,facets:["Tea","Green Tea","Premium"],featuredAsset:"placeholder.jpg"}),S=k({name:"Spicy Szechuan Ramen",slug:"spicy-szechuan-ramen",description:"Rich pork bone broth with hand-pulled noodles, topped with braised pork belly, soft-boiled egg, and chili oil.",price:1650,facets:["Noodles","Spicy","Ramen"],featuredAsset:"placeholder.jpg"}),e={args:{product:n,open:!0}},o={args:{product:S,open:!0}},r={args:{product:n,open:!1},parameters:{docs:{description:{story:"Modal in closed state. Click a ProductCard with `allowGeneration` to open."}}}},t={args:{product:null,open:!0},parameters:{docs:{description:{story:"Modal without a product selected."}}}},a={args:{product:n,open:!0},parameters:{docs:{description:{story:'Click "Generate Preview" to test the loading and error states. In production, this connects to the AI image generation service.'}}}};var s,c,d;e.parameters={...e.parameters,docs:{...(s=e.parameters)==null?void 0:s.docs,source:{originalSource:`{
  args: {
    product: teaProduct,
    open: true
  }
}`,...(d=(c=e.parameters)==null?void 0:c.docs)==null?void 0:d.source}}};var i,p,l;o.parameters={...o.parameters,docs:{...(i=o.parameters)==null?void 0:i.docs,source:{originalSource:`{
  args: {
    product: noodleProduct,
    open: true
  }
}`,...(l=(p=o.parameters)==null?void 0:p.docs)==null?void 0:l.source}}};var u,m,g;r.parameters={...r.parameters,docs:{...(u=r.parameters)==null?void 0:u.docs,source:{originalSource:`{
  args: {
    product: teaProduct,
    open: false
  },
  parameters: {
    docs: {
      description: {
        story: 'Modal in closed state. Click a ProductCard with \`allowGeneration\` to open.'
      }
    }
  }
}`,...(g=(m=r.parameters)==null?void 0:m.docs)==null?void 0:g.source}}};var h,w,P;t.parameters={...t.parameters,docs:{...(h=t.parameters)==null?void 0:h.docs,source:{originalSource:`{
  args: {
    product: null,
    open: true
  },
  parameters: {
    docs: {
      description: {
        story: 'Modal without a product selected.'
      }
    }
  }
}`,...(P=(w=t.parameters)==null?void 0:w.docs)==null?void 0:P.source}}};var f,y,C;a.parameters={...a.parameters,docs:{...(f=a.parameters)==null?void 0:f.docs,source:{originalSource:`{
  args: {
    product: teaProduct,
    open: true
    // In real usage, this would connect to the AI service
    // For Storybook, the API calls will fail gracefully with error state
  },
  parameters: {
    docs: {
      description: {
        story: 'Click "Generate Preview" to test the loading and error states. In production, this connects to the AI image generation service.'
      }
    }
  }
}`,...(C=(y=a.parameters)==null?void 0:y.docs)==null?void 0:C.source}}};const D=["Default","NoodleShop","Closed","NoProduct","MockPreview"];export{r as Closed,e as Default,a as MockPreview,t as NoProduct,o as NoodleShop,D as __namedExportsOrder,z as default};
