import{S as o}from"./StaleBadge-D0tZnKpb.js";import{B as n}from"./constants-nniO7dkm.js";import"./iframe-GOu-6h2q.js";import"./preload-helper-PPVm8Dsz.js";const i={title:"Shared/StaleBadge",component:o},e={name:"4. Fresh Balance",args:{freshness:n.FRESH}},r={name:"Refreshing",args:{freshness:n.REFRESHING}},s={name:"5. Stale Balance",args:{freshness:n.STALE}},a={name:"6. Pending Confirmation",args:{freshness:n.PENDING_CONFIRMATION}};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  name: "4. Fresh Balance",
  args: {
    freshness: BALANCE_FRESHNESS.FRESH
  }
}`,...e.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  name: "Refreshing",
  args: {
    freshness: BALANCE_FRESHNESS.REFRESHING
  }
}`,...r.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  name: "5. Stale Balance",
  args: {
    freshness: BALANCE_FRESHNESS.STALE
  }
}`,...s.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  name: "6. Pending Confirmation",
  args: {
    freshness: BALANCE_FRESHNESS.PENDING_CONFIRMATION
  }
}`,...a.parameters?.docs?.source}}};const E=["Fresh","Refreshing","Stale","PendingConfirmation"];export{e as Fresh,a as PendingConfirmation,r as Refreshing,s as Stale,E as __namedExportsOrder,i as default};
