import{T as p,j as e,r as u,u as d,t as m}from"./iframe-GOu-6h2q.js";import"./preload-helper-PPVm8Dsz.js";const S={title:"Shared/Toaster",component:p};function n({type:a,title:c,description:i}){return u.useEffect(()=>(d.getState().reset(),m[a](c,i,{durationMs:0}),()=>d.getState().reset()),[a,c,i]),e.jsx(p,{})}const r={name:"Success",render:()=>e.jsx(n,{type:"success",title:"Request confirmed",description:"Your 3-day hold is recorded by HCM."})},t={name:"Warning",render:()=>e.jsx(n,{type:"warning",title:"Balance conflict",description:"HCM reports a different balance — cache reconciled."})},s={name:"Error",render:()=>e.jsx(n,{type:"error",title:"Network failure",description:"Could not reach HCM."})},o={name:"Info",render:()=>e.jsx(n,{type:"info",title:"Submitting…",description:"Holding 2 days. Waiting for HCM."})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  name: "Success",
  render: () => <Seed type="success" title="Request confirmed" description="Your 3-day hold is recorded by HCM." />
}`,...r.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  name: "Warning",
  render: () => <Seed type="warning" title="Balance conflict" description="HCM reports a different balance — cache reconciled." />
}`,...t.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  name: "Error",
  render: () => <Seed type="error" title="Network failure" description="Could not reach HCM." />
}`,...s.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  name: "Info",
  render: () => <Seed type="info" title="Submitting…" description="Holding 2 days. Waiting for HCM." />
}`,...o.parameters?.docs?.source}}};const g=["Success","Warning","Error","Info"];export{s as Error,o as Info,r as Success,t as Warning,g as __namedExportsOrder,S as default};
