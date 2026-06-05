import{j as e,c as y}from"./iframe-GOu-6h2q.js";import{B as x}from"./BalanceCard-FRgIR4Ur.js";import{E as L}from"./EmptyState-DbuJJaIX.js";import{E as B}from"./ErrorState-BG2bdTVq.js";import{B as g}from"./constants-nniO7dkm.js";import"./preload-helper-PPVm8Dsz.js";import"./StaleBadge-D0tZnKpb.js";import"./OptimisticIndicator-Dyhwu431.js";import"./format-D6aa3b5R.js";function t({className:a,...n}){return e.jsx("div",{"aria-hidden":"true",className:y("animate-pulse rounded-md bg-accent/70",a),...n})}function u(){return e.jsxs("div",{className:"flex flex-col gap-4 rounded-lg border border-border bg-card p-4 shadow-sm",children:[e.jsxs("div",{className:"flex items-start justify-between gap-2",children:[e.jsxs("div",{className:"flex flex-col gap-1.5",children:[e.jsx(t,{className:"h-3 w-24"}),e.jsx(t,{className:"h-2.5 w-16"})]}),e.jsx(t,{className:"h-4 w-14 rounded-full"})]}),e.jsx(t,{className:"h-7 w-20"})]})}function f({count:a=3}){return e.jsx("div",{"data-testid":"balance-list-skeleton",className:"grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3",children:Array.from({length:a}).map((n,p)=>e.jsx(u,{},p))})}t.__docgenInfo={description:"",methods:[],displayName:"Skeleton"};u.__docgenInfo={description:"",methods:[],displayName:"BalanceCardSkeleton"};f.__docgenInfo={description:"",methods:[],displayName:"BalanceListSkeleton",props:{count:{defaultValue:{value:"3",computed:!1},required:!1}}};function S({status:a,balances:n=[],fetchedAt:p,freshness:N,onRetry:h,errorMessage:E}){return a==="loading"?e.jsx(f,{count:3}):a==="error"?e.jsx(B,{title:"Could not read balances",description:E,onRetry:h}):a==="empty"||n.length===0?e.jsx(L,{title:"No balances yet",description:"HCM has not returned any balances for this employee."}):e.jsx("div",{"data-testid":"balance-list",className:"grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3",children:n.map(s=>e.jsx(x,{locationName:s.locationName,balance:s.balance,pendingDays:s.pendingDays??0,isOptimistic:!!s.isOptimistic,freshness:s.freshness??N,fetchedAt:p},s.locationId))})}S.__docgenInfo={description:"Renders a grid of BalanceCards for a single employee.\n\n`balances`: array of { locationId, locationName, balance, pendingDays, isOptimistic, freshness }",methods:[],displayName:"BalanceList",props:{balances:{defaultValue:{value:"[]",computed:!1},required:!1}}};const r=[{locationId:"nyc",locationName:"New York",balance:10},{locationId:"tx",locationName:"Texas",balance:5},{locationId:"ca",locationName:"California",balance:15}],R={title:"Employee/BalanceList",component:S},o={name:"1. Loading",args:{status:"loading"}},i={name:"2. Empty",args:{status:"empty",balances:[]}},c={name:"3. Loaded",args:{status:"loaded",balances:r,fetchedAt:new Date().toISOString(),freshness:g.FRESH}},l={name:"5. Stale Balance (list)",args:{status:"loaded",balances:r,fetchedAt:new Date(Date.now()-5*6e4).toISOString(),freshness:g.STALE}},d={name:"6. Optimistic Pending (list)",args:{status:"loaded",balances:[{...r[0],pendingDays:3,isOptimistic:!0},r[1],r[2]],fetchedAt:new Date().toISOString(),freshness:g.PENDING_CONFIRMATION}},m={name:"16. Error State",args:{status:"error",errorMessage:"HCM returned 500.",onRetry:()=>{}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  name: "1. Loading",
  args: {
    status: "loading"
  }
}`,...o.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  name: "2. Empty",
  args: {
    status: "empty",
    balances: []
  }
}`,...i.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  name: "3. Loaded",
  args: {
    status: "loaded",
    balances: sampleBalances,
    fetchedAt: new Date().toISOString(),
    freshness: BALANCE_FRESHNESS.FRESH
  }
}`,...c.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  name: "5. Stale Balance (list)",
  args: {
    status: "loaded",
    balances: sampleBalances,
    fetchedAt: new Date(Date.now() - 5 * 60_000).toISOString(),
    freshness: BALANCE_FRESHNESS.STALE
  }
}`,...l.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  name: "6. Optimistic Pending (list)",
  args: {
    status: "loaded",
    balances: [{
      ...sampleBalances[0],
      pendingDays: 3,
      isOptimistic: true
    }, sampleBalances[1], sampleBalances[2]],
    fetchedAt: new Date().toISOString(),
    freshness: BALANCE_FRESHNESS.PENDING_CONFIRMATION
  }
}`,...d.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  name: "16. Error State",
  args: {
    status: "error",
    errorMessage: "HCM returned 500.",
    onRetry: () => {}
  }
}`,...m.parameters?.docs?.source}}};const H=["Loading","Empty","Loaded","StaleAcrossList","OptimisticInList","ErrorLoading"];export{i as Empty,m as ErrorLoading,c as Loaded,o as Loading,d as OptimisticInList,l as StaleAcrossList,H as __namedExportsOrder,R as default};
