import{j as e,c as x}from"./iframe-GOu-6h2q.js";import{a as i,f as h}from"./format-D6aa3b5R.js";import{L as w}from"./LoadingState-BkESwJrx.js";import{C as m}from"./ConflictBanner-D0pTWaRM.js";import"./preload-helper-PPVm8Dsz.js";function v({request:s,employeeName:f,locationName:b,liveBalance:p,liveFetchedAt:j,isFetchingLive:u,approvalState:a,onApprove:y,onDeny:A,className:g}){if(!s)return e.jsx("aside",{"data-testid":"manager-approval-panel",className:x("flex h-full min-h-[260px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-card p-6 text-center text-sm text-muted",g),children:e.jsx("p",{children:"Select a request to review."})});const N=a?.status==="conflict"?e.jsx(m,{tone:"conflict",title:"Balance changed since you started reviewing",description:a.error?.body?.code==="BALANCE_CONFLICT"?`HCM reports the current balance is ${a.error.body.currentBalance} — please review and try again.`:a.error?.message}):a?.status==="error"?e.jsx(m,{tone:"rejected",title:"HCM rejected the approval",description:a.error?.message??"An unknown error occurred."}):a?.status==="success"?e.jsx(m,{tone:"external",title:"Approval succeeded",description:`Request for ${i(s.days)} approved.`}):null;return e.jsxs("aside",{"data-testid":"manager-approval-panel",className:x("flex h-full flex-col gap-4 rounded-lg border border-border bg-card p-5 shadow-sm",g),children:[e.jsxs("header",{children:[e.jsx("h3",{className:"text-sm font-semibold",children:"Review request"}),e.jsxs("p",{className:"mt-0.5 text-xs text-muted",children:["Submitted ",h(s.submittedAt)]})]}),e.jsxs("dl",{className:"grid grid-cols-2 gap-2 text-xs",children:[e.jsx("dt",{className:"text-muted",children:"Employee"}),e.jsx("dd",{className:"font-medium",children:f}),e.jsx("dt",{className:"text-muted",children:"Location"}),e.jsx("dd",{className:"font-medium",children:b}),e.jsx("dt",{className:"text-muted",children:"Days requested"}),e.jsx("dd",{className:"font-medium",children:i(s.days)}),e.jsx("dt",{className:"text-muted",children:"Reason"}),e.jsx("dd",{className:"font-medium",children:s.reason||"—"})]}),e.jsxs("div",{className:"rounded-md border border-border bg-accent/40 p-3 text-xs",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-muted",children:"Authoritative balance"}),u?e.jsx("span",{className:"animate-pulse text-muted",children:"refreshing…"}):e.jsxs("span",{className:"text-muted",children:["read ",h(j)]})]}),e.jsx("p",{className:"mt-1 text-lg font-semibold text-foreground",children:u&&p==null?"—":i(p)}),e.jsx("p",{className:"text-[11px] text-muted",children:"HCM is re-read for every approval — we never approve on cached data."})]}),N,a?.status==="pending"?e.jsx(w,{label:"Confirming with HCM…"}):null,e.jsxs("div",{className:"mt-auto flex flex-wrap gap-2",children:[e.jsx("button",{type:"button",onClick:y,disabled:a?.status==="pending",className:"inline-flex items-center justify-center rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60",children:"Approve"}),e.jsx("button",{type:"button",onClick:A,disabled:a?.status==="pending",className:"inline-flex items-center justify-center rounded-md border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-700 shadow-sm transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60",children:"Deny"})]})]})}v.__docgenInfo={description:'The right-hand side panel for the Manager dashboard. Always shows the\nauthoritative balance — the parent passes `liveBalance` and `isFetchingLive`\nso the panel can display "reading authoritative balance…" before approval.',methods:[],displayName:"ManagerApprovalPanel"};const C={id:"req-1",employeeId:"emp-1",locationId:"nyc",days:3,reason:"Vacation",submittedAt:new Date(Date.now()-6e4).toISOString()},E={title:"Manager/ManagerApprovalPanel",component:v,args:{request:C,employeeName:"Ada Lovelace",locationName:"New York",liveBalance:7,liveFetchedAt:new Date().toISOString(),isFetchingLive:!1,approvalState:{status:"idle"},onApprove:()=>{},onDeny:()=>{}}},r={name:"3. Loaded (idle)",args:{}},n={name:"4. Fresh Balance (reading)",args:{isFetchingLive:!0,liveBalance:null,liveFetchedAt:null}},t={name:"13. Manager Approval Pending",args:{approvalState:{status:"pending"}}},o={name:"14. Manager Approval Success",args:{approvalState:{status:"success"}}},d={name:"15. Manager Approval Conflict",args:{approvalState:{status:"conflict",error:{message:"Balance changed since approval started.",body:{code:"BALANCE_CONFLICT",currentBalance:4}}},liveBalance:4}},c={name:"18. Slow HCM Response",args:{isFetchingLive:!0,liveBalance:null}},l={name:"2. Empty (no selection)",args:{request:null}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  name: "3. Loaded (idle)",
  args: {}
}`,...r.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  name: "4. Fresh Balance (reading)",
  args: {
    isFetchingLive: true,
    liveBalance: null,
    liveFetchedAt: null
  }
}`,...n.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  name: "13. Manager Approval Pending",
  args: {
    approvalState: {
      status: "pending"
    }
  }
}`,...t.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  name: "14. Manager Approval Success",
  args: {
    approvalState: {
      status: "success"
    }
  }
}`,...o.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  name: "15. Manager Approval Conflict",
  args: {
    approvalState: {
      status: "conflict",
      error: {
        message: "Balance changed since approval started.",
        body: {
          code: "BALANCE_CONFLICT",
          currentBalance: 4
        }
      }
    },
    liveBalance: 4
  }
}`,...d.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  name: "18. Slow HCM Response",
  args: {
    isFetchingLive: true,
    liveBalance: null
  }
}`,...c.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  name: "2. Empty (no selection)",
  args: {
    request: null
  }
}`,...l.parameters?.docs?.source}}};const I=["Idle","ReadingAuthoritative","ApprovalPending","ApprovalSuccess","ApprovalConflict","SlowHcm","Empty"];export{d as ApprovalConflict,t as ApprovalPending,o as ApprovalSuccess,l as Empty,r as Idle,n as ReadingAuthoritative,c as SlowHcm,I as __namedExportsOrder,E as default};
