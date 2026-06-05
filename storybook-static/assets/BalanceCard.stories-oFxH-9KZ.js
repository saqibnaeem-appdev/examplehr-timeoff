import{B as o}from"./BalanceCard-FRgIR4Ur.js";import{B as t}from"./constants-nniO7dkm.js";import"./iframe-GOu-6h2q.js";import"./preload-helper-PPVm8Dsz.js";import"./StaleBadge-D0tZnKpb.js";import"./OptimisticIndicator-Dyhwu431.js";import"./format-D6aa3b5R.js";const g={title:"Employee/BalanceCard",component:o,args:{locationName:"New York",balance:10,pendingDays:0,isOptimistic:!1,isError:!1,fetchedAt:new Date().toISOString(),freshness:t.FRESH}},e={name:"4. Fresh Balance"},a={name:"5. Stale Balance",args:{freshness:t.STALE,fetchedAt:new Date(Date.now()-5*6e4).toISOString()}},s={name:"6. Optimistic Pending",args:{isOptimistic:!0,pendingDays:3,freshness:t.PENDING_CONFIRMATION}},r={name:"Refreshing",args:{freshness:t.REFRESHING}},n={name:"Empty (0 days)",args:{balance:0}};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  name: "4. Fresh Balance"
}`,...e.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  name: "5. Stale Balance",
  args: {
    freshness: BALANCE_FRESHNESS.STALE,
    fetchedAt: new Date(Date.now() - 5 * 60_000).toISOString()
  }
}`,...a.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  name: "6. Optimistic Pending",
  args: {
    isOptimistic: true,
    pendingDays: 3,
    freshness: BALANCE_FRESHNESS.PENDING_CONFIRMATION
  }
}`,...s.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  name: "Refreshing",
  args: {
    freshness: BALANCE_FRESHNESS.REFRESHING
  }
}`,...r.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  name: "Empty (0 days)",
  args: {
    balance: 0
  }
}`,...n.parameters?.docs?.source}}};const E=["FreshBalance","StaleBalance","OptimisticPending","Refreshing","EmptyBalance"];export{n as EmptyBalance,e as FreshBalance,s as OptimisticPending,r as Refreshing,a as StaleBalance,E as __namedExportsOrder,g as default};
