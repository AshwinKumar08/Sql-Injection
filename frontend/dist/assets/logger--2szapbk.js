import{d as s}from"./index-DiqphEYI.js";/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y=s("Globe",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20",key:"13o1zl"}],["path",{d:"M2 12h20",key:"9i4pu4"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d=s("Server",[["rect",{width:"20",height:"8",x:"2",y:"2",rx:"2",ry:"2",key:"ngkwjq"}],["rect",{width:"20",height:"8",x:"2",y:"14",rx:"2",ry:"2",key:"iecqi9"}],["line",{x1:"6",x2:"6.01",y1:"6",y2:"6",key:"16zg32"}],["line",{x1:"6",x2:"6.01",y1:"18",y2:"18",key:"nzw8ys"}]]);function x(r,t,a,n=""){try{const e=JSON.parse(localStorage.getItem("sql_sandbox_test_logs")||"[]"),o=new Date,i=o.toTimeString().split(" ")[0],c=[{id:Date.now()+Math.random().toString(36).substring(2,9),timestamp:i,date:o.toLocaleDateString(),category:r,payload:t,status:a,query:n||`SELECT * FROM data WHERE name = '${t}'`},...e].slice(0,100);localStorage.setItem("sql_sandbox_test_logs",JSON.stringify(c))}catch(e){console.error("Error saving test log to localStorage",e)}}export{y as G,d as S,x as s};
