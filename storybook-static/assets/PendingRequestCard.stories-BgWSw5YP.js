import{j as t,c as C}from"./iframe-GOu-6h2q.js";import{O as e}from"./constants-nniO7dkm.js";import{O as R}from"./OptimisticIndicator-Dyhwu431.js";import{a as g,f as I}from"./format-D6aa3b5R.js";import"./preload-helper-PPVm8Dsz.js";const u={[e.PENDING]:{label:"Pending HCM",tone:"purple"},[e.CONFIRMED]:{label:"Awaiting manager",tone:"blue"},[e.APPROVED_BY_MANAGER]:{label:"Approved",tone:"emerald"},[e.DENIED_BY_MANAGER]:{label:"Denied by manager",tone:"red"},[e.REJECTED]:{label:"Rejected by HCM",tone:"red"},[e.SILENT_FAILURE]:{label:"Silent failure",tone:"rose"},[e.CONFLICT]:{label:"Conflict",tone:"amber"},[e.NETWORK_ERROR]:{label:"Network error",tone:"red"},[e.ROLLED_BACK]:{label:"Rolled back",tone:"red"}},T={purple:"border-purple-200 bg-purple-50 text-purple-800",blue:"border-blue-200 bg-blue-50 text-blue-800",emerald:"border-emerald-200 bg-emerald-50 text-emerald-800",red:"border-red-200 bg-red-50 text-red-800",rose:"border-rose-200 bg-rose-50 text-rose-800",amber:"border-amber-200 bg-amber-50 text-amber-900"};function b({entry:a,locationName:E,onDismiss:m}){const p=u[a.status]??u[e.PENDING];return t.jsxs("article",{"data-testid":"pending-request-card","data-status":a.status,className:C("flex items-start justify-between gap-3 rounded-md border p-3 text-xs",T[p.tone]),children:[t.jsxs("div",{className:"flex flex-col gap-1",children:[t.jsxs("p",{className:"font-semibold",children:[g(a.days)," — ",E??a.locationId]}),t.jsxs("p",{className:"text-[11px] opacity-80",children:["Submitted ",I(a.createdAt)," ",a.reason?`· "${a.reason}"`:""]}),a.rollbackReason?t.jsx("p",{className:"text-[11px] opacity-90",children:a.rollbackReason}):null]}),t.jsxs("div",{className:"flex flex-col items-end gap-1",children:[t.jsx(R,{label:p.label}),m?t.jsx("button",{type:"button",onClick:()=>m(a.clientId),className:"text-[11px] underline-offset-2 hover:underline",children:"Dismiss"}):null]})]})}b.__docgenInfo={description:"",methods:[],displayName:"PendingRequestCard"};const r={clientId:"cli-1",employeeId:"emp-1",locationId:"nyc",days:3,reason:"Vacation",createdAt:new Date(Date.now()-8e3).toISOString()},M={title:"Employee/PendingRequestCard",component:b,args:{locationName:"New York",onDismiss:()=>{}}},n={name:"6. Optimistic Pending",args:{entry:{...r,status:e.PENDING}}},s={name:"7. Optimistic Confirmed",args:{entry:{...r,status:e.CONFIRMED}}},o={name:"8. Optimistic Rolled Back",args:{entry:{...r,status:e.ROLLED_BACK,rollbackReason:"Could not confirm with HCM."}}},c={name:"9. HCM Rejected",args:{entry:{...r,status:e.REJECTED,rollbackReason:"Insufficient balance."}}},l={name:"10. HCM Silent Failure",args:{entry:{...r,status:e.SILENT_FAILURE,rollbackReason:"HCM said success but no balance change applied."}}},i={name:"11. Conflict Detected",args:{entry:{...r,status:e.CONFLICT,rollbackReason:"Balance changed in HCM. Expected 7, got 12."}}},d={name:"17. Network Failure",args:{entry:{...r,status:e.NETWORK_ERROR,rollbackReason:"Could not reach HCM."}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  name: "6. Optimistic Pending",
  args: {
    entry: {
      ...baseEntry,
      status: OPTIMISTIC_STATE.PENDING
    }
  }
}`,...n.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  name: "7. Optimistic Confirmed",
  args: {
    entry: {
      ...baseEntry,
      status: OPTIMISTIC_STATE.CONFIRMED
    }
  }
}`,...s.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  name: "8. Optimistic Rolled Back",
  args: {
    entry: {
      ...baseEntry,
      status: OPTIMISTIC_STATE.ROLLED_BACK,
      rollbackReason: "Could not confirm with HCM."
    }
  }
}`,...o.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  name: "9. HCM Rejected",
  args: {
    entry: {
      ...baseEntry,
      status: OPTIMISTIC_STATE.REJECTED,
      rollbackReason: "Insufficient balance."
    }
  }
}`,...c.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  name: "10. HCM Silent Failure",
  args: {
    entry: {
      ...baseEntry,
      status: OPTIMISTIC_STATE.SILENT_FAILURE,
      rollbackReason: "HCM said success but no balance change applied."
    }
  }
}`,...l.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  name: "11. Conflict Detected",
  args: {
    entry: {
      ...baseEntry,
      status: OPTIMISTIC_STATE.CONFLICT,
      rollbackReason: "Balance changed in HCM. Expected 7, got 12."
    }
  }
}`,...i.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  name: "17. Network Failure",
  args: {
    entry: {
      ...baseEntry,
      status: OPTIMISTIC_STATE.NETWORK_ERROR,
      rollbackReason: "Could not reach HCM."
    }
  }
}`,...d.parameters?.docs?.source}}};const _=["OptimisticPending","OptimisticConfirmed","RolledBack","HcmRejected","SilentFailure","Conflict","NetworkFailure"];export{i as Conflict,c as HcmRejected,d as NetworkFailure,s as OptimisticConfirmed,n as OptimisticPending,o as RolledBack,l as SilentFailure,_ as __namedExportsOrder,M as default};
