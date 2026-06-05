import{j as a}from"./iframe-GOu-6h2q.js";import{O as t}from"./constants-nniO7dkm.js";import{C as r}from"./ConflictBanner-D0pTWaRM.js";import"./preload-helper-PPVm8Dsz.js";function I({entry:e,onDismiss:o,onAcknowledge:R}){if(!e)return null;const{status:n,days:s}=e;return n===t.PENDING?a.jsx(r,{tone:"external",title:"Request submitted — awaiting HCM confirmation",description:`We have provisionally held ${s} day(s). The UI will confirm once HCM reports back.`}):n===t.CONFIRMED?a.jsx(r,{tone:"external",title:"Request confirmed by HCM",description:`HCM applied your ${s}-day hold. It is now waiting for a manager.`,primaryAction:{label:"Dismiss",onClick:()=>o?.(e.clientId)}}):n===t.APPROVED_BY_MANAGER?a.jsx(r,{tone:"external",title:"Approved by your manager",description:`Your ${s}-day request is approved.`,primaryAction:{label:"Dismiss",onClick:()=>o?.(e.clientId)}}):n===t.DENIED_BY_MANAGER?a.jsx(r,{tone:"rejected",title:"Denied by your manager",description:e.denyReason?`Reason: ${e.denyReason}. The held ${s} day${s===1?"":"s"} have been refunded.`:`The held ${s} day${s===1?"":"s"} have been refunded.`,primaryAction:{label:"Got it",onClick:()=>o?.(e.clientId)}}):n===t.REJECTED?a.jsx(r,{tone:"rejected",title:"HCM rejected the request",description:e.rollbackReason??"The request was not accepted.",primaryAction:{label:"Got it",onClick:()=>o?.(e.clientId)}}):n===t.SILENT_FAILURE?a.jsx(r,{tone:"silent",title:"Request could not be confirmed by HCM",description:e.rollbackReason??"HCM said success but the balance change was never applied. We rolled back.",primaryAction:{label:"Got it",onClick:()=>o?.(e.clientId)},secondaryAction:R?{label:"Retry",onClick:R}:void 0}):n===t.CONFLICT?a.jsx(r,{tone:"conflict",title:"Balance conflict detected",description:e.rollbackReason??"HCM reported a different balance than expected.",primaryAction:{label:"Acknowledge",onClick:()=>o?.(e.clientId)}}):n===t.NETWORK_ERROR?a.jsx(r,{tone:"rejected",title:"Network failure",description:e.rollbackReason??"Could not reach HCM.",primaryAction:{label:"Dismiss",onClick:()=>o?.(e.clientId)}}):n===t.ROLLED_BACK?a.jsx(r,{tone:"rejected",title:"Request rolled back",description:e.rollbackReason??"We had to roll back the optimistic state.",primaryAction:{label:"Got it",onClick:()=>o?.(e.clientId)}}):null}I.__docgenInfo={description:`Maps a Zustand pending entry to a human-friendly banner. Each entry
lives until the user dismisses it; this is the single place that
decides what copy to surface per outcome.`,methods:[],displayName:"RequestStatusBanner"};const i={clientId:"cli-1",days:3,employeeId:"emp-1",locationId:"nyc",reason:"Vacation",createdAt:new Date().toISOString()},g={title:"Employee/RequestStatusBanner",component:I,args:{onDismiss:()=>{}}},c={name:"6. Optimistic Pending",args:{entry:{...i,status:t.PENDING}}},l={name:"7. Optimistic Confirmed",args:{entry:{...i,status:t.CONFIRMED}}},d={name:"8. Optimistic Rolled Back",args:{entry:{...i,status:t.ROLLED_BACK,rollbackReason:"Could not confirm with HCM."}}},m={name:"9. HCM Rejected",args:{entry:{...i,status:t.REJECTED,rollbackReason:"Insufficient balance."}}},u={name:"10. HCM Silent Failure",args:{entry:{...i,status:t.SILENT_FAILURE,rollbackReason:"HCM acknowledged but did not apply the change."}}},p={name:"11. Conflict Detected",args:{entry:{...i,status:t.CONFLICT,rollbackReason:"Balance changed in HCM mid-flight."}}},C={name:"17. Network Failure",args:{entry:{...i,status:t.NETWORK_ERROR,rollbackReason:"Network error talking to HCM."}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  name: "6. Optimistic Pending",
  args: {
    entry: {
      ...base,
      status: OPTIMISTIC_STATE.PENDING
    }
  }
}`,...c.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  name: "7. Optimistic Confirmed",
  args: {
    entry: {
      ...base,
      status: OPTIMISTIC_STATE.CONFIRMED
    }
  }
}`,...l.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  name: "8. Optimistic Rolled Back",
  args: {
    entry: {
      ...base,
      status: OPTIMISTIC_STATE.ROLLED_BACK,
      rollbackReason: "Could not confirm with HCM."
    }
  }
}`,...d.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  name: "9. HCM Rejected",
  args: {
    entry: {
      ...base,
      status: OPTIMISTIC_STATE.REJECTED,
      rollbackReason: "Insufficient balance."
    }
  }
}`,...m.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  name: "10. HCM Silent Failure",
  args: {
    entry: {
      ...base,
      status: OPTIMISTIC_STATE.SILENT_FAILURE,
      rollbackReason: "HCM acknowledged but did not apply the change."
    }
  }
}`,...u.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  name: "11. Conflict Detected",
  args: {
    entry: {
      ...base,
      status: OPTIMISTIC_STATE.CONFLICT,
      rollbackReason: "Balance changed in HCM mid-flight."
    }
  }
}`,...p.parameters?.docs?.source}}};C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  name: "17. Network Failure",
  args: {
    entry: {
      ...base,
      status: OPTIMISTIC_STATE.NETWORK_ERROR,
      rollbackReason: "Network error talking to HCM."
    }
  }
}`,...C.parameters?.docs?.source}}};const k=["OptimisticPending","OptimisticConfirmed","RolledBack","HcmRejected","SilentFailure","Conflict","NetworkError"];export{p as Conflict,m as HcmRejected,C as NetworkError,l as OptimisticConfirmed,c as OptimisticPending,d as RolledBack,u as SilentFailure,k as __namedExportsOrder,g as default};
