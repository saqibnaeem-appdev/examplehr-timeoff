import{C as r}from"./ConflictBanner-D0pTWaRM.js";import"./iframe-GOu-6h2q.js";import"./preload-helper-PPVm8Dsz.js";const s={title:"Shared/ConflictBanner",component:r,args:{title:"Banner title",description:"Description text."}},e={name:"12. Balance Updated Externally",args:{tone:"external",title:"Balance changed in HCM",description:"An anniversary bonus added +5 days while you were here."}},t={name:"11. Conflict Detected",args:{tone:"conflict",title:"Conflict detected",description:"Authoritative balance disagrees with our cached value."}},n={name:"10. HCM Silent Failure",args:{tone:"silent",title:"Could not confirm with HCM",description:"We have rolled back the optimistic state."}},a={name:"9. HCM Rejected",args:{tone:"rejected",title:"HCM rejected the request",description:"Insufficient balance."}};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  name: "12. Balance Updated Externally",
  args: {
    tone: "external",
    title: "Balance changed in HCM",
    description: "An anniversary bonus added +5 days while you were here."
  }
}`,...e.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  name: "11. Conflict Detected",
  args: {
    tone: "conflict",
    title: "Conflict detected",
    description: "Authoritative balance disagrees with our cached value."
  }
}`,...t.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  name: "10. HCM Silent Failure",
  args: {
    tone: "silent",
    title: "Could not confirm with HCM",
    description: "We have rolled back the optimistic state."
  }
}`,...n.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  name: "9. HCM Rejected",
  args: {
    tone: "rejected",
    title: "HCM rejected the request",
    description: "Insufficient balance."
  }
}`,...a.parameters?.docs?.source}}};const d=["ExternalUpdate","Conflict","Silent","Rejected"];export{t as Conflict,e as ExternalUpdate,a as Rejected,n as Silent,d as __namedExportsOrder,s as default};
