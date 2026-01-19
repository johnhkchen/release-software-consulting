import{c as $,p as k,a as A,l as L,b as M,d as N,e as O,F as D,f as T,ag as U}from"./iframe-CTwyR7fs.js";import{b as j}from"./attributes-DaSlMUvw.js";import{b as q}from"./input-yIOxuMVM.js";import{c as z}from"./utils-DdoMF_sD.js";import"./preload-helper-Dp1pzeXC.js";n[D]="src/components/ui/input/input.svelte";var B=M(T("<input/>"),n[D],[[12,0]]);function n(I,e){$(new.target),k(e,!0,n);let p=A(e,"value",15,""),P=U(e,["$$slots","$$events","$$legacy","class","value"],"restProps");var C={...L()},l=B();return j(l,c=>({class:c,...P}),[()=>z("flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",e.class)],void 0,void 0,void 0,!0),q(l,function(){return p()},function(F){p(F)}),N(I,l),O(C)}const R={title:"UI/Input",component:n,tags:["autodocs"],argTypes:{type:{control:"select",options:["text","email","password","number","search","tel","url"]},placeholder:{control:"text"},disabled:{control:"boolean"}}},r={args:{placeholder:"Enter text..."}},a={args:{type:"email",placeholder:"email@example.com"}},s={args:{type:"password",placeholder:"Enter password..."}},t={args:{type:"search",placeholder:"Search..."}},o={args:{disabled:!0,placeholder:"Disabled input",value:"Cannot edit this"}};var d,i,u;r.parameters={...r.parameters,docs:{...(d=r.parameters)==null?void 0:d.docs,source:{originalSource:`{
  args: {
    placeholder: 'Enter text...'
  }
}`,...(u=(i=r.parameters)==null?void 0:i.docs)==null?void 0:u.source}}};var m,g,f;a.parameters={...a.parameters,docs:{...(m=a.parameters)==null?void 0:m.docs,source:{originalSource:`{
  args: {
    type: 'email',
    placeholder: 'email@example.com'
  }
}`,...(f=(g=a.parameters)==null?void 0:g.docs)==null?void 0:f.source}}};var h,b,v;s.parameters={...s.parameters,docs:{...(h=s.parameters)==null?void 0:h.docs,source:{originalSource:`{
  args: {
    type: 'password',
    placeholder: 'Enter password...'
  }
}`,...(v=(b=s.parameters)==null?void 0:b.docs)==null?void 0:v.source}}};var x,y,w;t.parameters={...t.parameters,docs:{...(x=t.parameters)==null?void 0:x.docs,source:{originalSource:`{
  args: {
    type: 'search',
    placeholder: 'Search...'
  }
}`,...(w=(y=t.parameters)==null?void 0:y.docs)==null?void 0:w.source}}};var E,S,_;o.parameters={...o.parameters,docs:{...(E=o.parameters)==null?void 0:E.docs,source:{originalSource:`{
  args: {
    disabled: true,
    placeholder: 'Disabled input',
    value: 'Cannot edit this'
  }
}`,...(_=(S=o.parameters)==null?void 0:S.docs)==null?void 0:_.source}}};const V=["Default","Email","Password","Search","Disabled"];export{r as Default,o as Disabled,a as Email,s as Password,t as Search,V as __namedExportsOrder,R as default};
