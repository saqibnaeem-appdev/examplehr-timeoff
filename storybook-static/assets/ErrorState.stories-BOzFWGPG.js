import{E as t}from"./ErrorState-BG2bdTVq.js";import"./iframe-GOu-6h2q.js";import"./preload-helper-PPVm8Dsz.js";const s={title:"Shared/ErrorState",component:t},r={name:"16. Error State",args:{title:"Something went wrong",description:"HCM returned a 500. Retry?",onRetry:()=>{}}},e={name:"17. Network Failure",args:{title:"Network failure",description:"Could not reach HCM. Check your connection.",onRetry:()=>{}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  name: "16. Error State",
  args: {
    title: "Something went wrong",
    description: "HCM returned a 500. Retry?",
    onRetry: () => {}
  }
}`,...r.parameters?.docs?.source}}};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  name: "17. Network Failure",
  args: {
    title: "Network failure",
    description: "Could not reach HCM. Check your connection.",
    onRetry: () => {}
  }
}`,...e.parameters?.docs?.source}}};const i=["Default","NetworkFailure"];export{r as Default,e as NetworkFailure,i as __namedExportsOrder,s as default};
