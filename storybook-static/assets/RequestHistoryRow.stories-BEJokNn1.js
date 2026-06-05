import{j as e,c as o}from"./iframe-GOu-6h2q.js";import{a as c,f as i}from"./format-D6aa3b5R.js";import"./preload-helper-PPVm8Dsz.js";const l={pending:{label:"Awaiting manager",tone:"blue"},approved:{label:"Approved",tone:"emerald"},denied:{label:"Denied",tone:"red"}},u={blue:"border-blue-200 bg-blue-50 text-blue-800",emerald:"border-emerald-200 bg-emerald-50 text-emerald-800",red:"border-red-200 bg-red-50 text-red-800",purple:"border-purple-200 bg-purple-50 text-purple-800",rose:"border-rose-200 bg-rose-50 text-rose-800",amber:"border-amber-200 bg-amber-50 text-amber-900"};function m({request:t,locationName:p}){const a=l[t.status]??l.pending;return e.jsxs("article",{"data-testid":"history-row","data-status":t.status,className:"flex flex-col gap-2 rounded-lg border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-start sm:justify-between",children:[e.jsxs("div",{className:"flex flex-col gap-1",children:[e.jsxs("div",{className:"flex flex-wrap items-baseline gap-2",children:[e.jsx("p",{className:"text-sm font-semibold text-foreground",children:c(t.days)}),e.jsx("p",{className:"text-xs text-muted",children:"·"}),e.jsx("p",{className:"text-xs text-muted",children:p??t.locationId})]}),e.jsxs("p",{className:"text-[11px] text-muted",children:["Submitted ",i(t.submittedAt),t.decidedAt?e.jsxs(e.Fragment,{children:[" · ","Decided ",i(t.decidedAt)]}):null]}),t.reason?e.jsxs("p",{className:"rounded-md bg-accent/40 px-2 py-1 text-[11px] text-foreground/80",children:[e.jsx("span",{className:"text-muted",children:"Reason: "}),t.reason]}):null,t.status==="denied"&&t.denyReason?e.jsxs("p",{className:"rounded-md border border-red-200 bg-red-50 px-2 py-1 text-[11px] text-red-900",children:[e.jsx("span",{className:"font-medium",children:"Manager note: "}),t.denyReason]}):null]}),e.jsxs("span",{className:o("inline-flex h-fit shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",u[a.tone]),children:[e.jsx("span",{className:o("h-1.5 w-1.5 rounded-full",a.tone==="blue"&&"bg-blue-500 animate-pulse",a.tone==="emerald"&&"bg-emerald-500",a.tone==="red"&&"bg-red-500")}),a.label]})]})}m.__docgenInfo={description:`Single row of an employee's request history. The history is sourced
authoritatively from HCM; the optimistic Zustand layer only drives
in-flight pre-confirmation entries (which render separately).`,methods:[],displayName:"RequestHistoryRow"};const h={title:"Employee/RequestHistoryRow",component:m,args:{locationName:"New York"}},d={id:"req-1",employeeId:"emp-1",locationId:"nyc",days:3,reason:"Family wedding",submittedAt:new Date(Date.now()-5*6e4).toISOString()},s={name:"Pending (awaiting manager)",args:{request:{...d,status:"pending"}}},r={name:"Approved",args:{request:{...d,status:"approved",decidedAt:new Date(Date.now()-6e4).toISOString()}}},n={name:"Denied with reason",args:{request:{...d,status:"denied",decidedAt:new Date(Date.now()-6e4).toISOString(),denyReason:"Overlaps with release week — please reschedule."}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  name: "Pending (awaiting manager)",
  args: {
    request: {
      ...base,
      status: "pending"
    }
  }
}`,...s.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  name: "Approved",
  args: {
    request: {
      ...base,
      status: "approved",
      decidedAt: new Date(Date.now() - 60_000).toISOString()
    }
  }
}`,...r.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  name: "Denied with reason",
  args: {
    request: {
      ...base,
      status: "denied",
      decidedAt: new Date(Date.now() - 60_000).toISOString(),
      denyReason: "Overlaps with release week — please reschedule."
    }
  }
}`,...n.parameters?.docs?.source}}};const w=["Pending","Approved","Denied"];export{r as Approved,n as Denied,s as Pending,w as __namedExportsOrder,h as default};
