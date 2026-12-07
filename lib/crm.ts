export type Customer={id:string;name:string;phone:string;email:string;address:string;notes:string;tag:string;createdAt:string};
export type Vehicle={id:string;customerId:string;year:number;make:string;model:string;plate:string;vin:string;mileage:number;notes:string;createdAt:string};
export type RepairOrder={completedDate?:string;warrantyMonths?:number;estimateMode?:number;laborHours?:number;laborRate?:number;parts?:string;id:string;number:number;customerId:string;vehicleId:string;service:string;status:string;dueDate:string;estimate:number;notes:string;createdAt:string};
export type FollowUp={id:string;customerId:string;title:string;dueDate:string;done:number;notes:string;createdAt:string};
export type Database={customers:Customer[];vehicles:Vehicle[];orders:RepairOrder[];followups:FollowUp[]};
export type Entity="customers"|"vehicles"|"orders"|"followups";
export type View="overview"|Entity;
export const STATUSES=["Scheduled","Awaiting approval","In progress","Ready for pickup","Completed"];
export const EMPTY_DB:Database={customers:[],vehicles:[],orders:[],followups:[]};
export function day(offset=0){const d=new Date();d.setDate(d.getDate()+offset);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
export function money(cents:number){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:2}).format(cents/100);}
export function dateLabel(date:string){return date?new Date(date+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"}):"No date";}
export function vehicleName(v?:Vehicle){return v?`${v.year} ${v.make} ${v.model}`:"Vehicle";}
export function initials(name:string){return name.split(/\s+/).filter(Boolean).slice(0,2).map(s=>s[0]).join("").toUpperCase();}
export function demoDatabase():Database{
 const now=new Date().toISOString();
 const customers:Customer[]=[
 ["c1","Michael Rivera","(718) 555-0142","michael.rivera@example.com","VIP"],
 ["c2","Sarah Thompson","(718) 555-0167","sarah.thompson@example.com","Regular"],
 ["c3","James Wilson","(917) 555-0118","james.wilson@example.com","Regular"],
 ["c4","David Chen","(347) 555-0139","david.chen@example.com","New"],
 ["c5","Emily Johnson","(718) 555-0194","emily.johnson@example.com","VIP"],
 ["c6","Daniel Brooks","(917) 555-0186","daniel.brooks@example.com","Regular"]
 ].map(([id,name,phone,email,tag])=>({id,name,phone,email,tag,address:"",notes:"Sample customer. Replace with your own customer records.",createdAt:now}));
 const vehicles:Vehicle[]=[
 {id:"v1",customerId:"c1",year:2021,make:"Toyota",model:"Camry",plate:"KTR-4821",mileage:48210},
 {id:"v2",customerId:"c2",year:2022,make:"Honda",model:"CR-V",plate:"JNX-7394",mileage:32140},
 {id:"v3",customerId:"c3",year:2020,make:"BMW",model:"330i",plate:"HPL-2106",mileage:55750},
 {id:"v4",customerId:"c4",year:2023,make:"Mercedes-Benz",model:"C300",plate:"LBC-9083",mileage:19800},
 {id:"v5",customerId:"c5",year:2022,make:"GMC",model:"Yukon",plate:"KDY-6528",mileage:41300},
 {id:"v6",customerId:"c6",year:2019,make:"Ford",model:"Explorer",plate:"JRW-2846",mileage:78500}
 ].map(v=>({...v,vin:"",notes:"",createdAt:now}));
 const orders:RepairOrder[]=[
 {id:"o1",number:1048,customerId:"c1",vehicleId:"v1",service:"Front brakes & rotors",status:"In progress",estimate:48500,dueDate:day()},
 {id:"o2",number:1047,customerId:"c2",vehicleId:"v2",service:"Oil change & inspection",status:"Ready for pickup",estimate:14500,dueDate:day()},
 {id:"o3",number:1046,customerId:"c3",vehicleId:"v3",service:"Check engine diagnostic",status:"Awaiting approval",estimate:19500,dueDate:day()},
 {id:"o4",number:1045,customerId:"c4",vehicleId:"v4",service:"Ceramic window tint",status:"In progress",estimate:35000,dueDate:day()},
 {id:"o5",number:1044,customerId:"c5",vehicleId:"v5",service:"Suspension inspection",status:"Scheduled",estimate:12500,dueDate:day(1)},
 {id:"o6",number:1043,customerId:"c6",vehicleId:"v6",service:"Alternator replacement",status:"Completed",estimate:62500,dueDate:day(-1)}
 ].map(o=>({...o,notes:"Sample repair order for a preview of your shop workflow.",createdAt:now}));
 const followups:FollowUp[]=[
 {id:"f1",customerId:"c3",title:"Confirm diagnostic approval",dueDate:day(),notes:"Discuss the diagnostic estimate before starting work."},
 {id:"f2",customerId:"c2",title:"Ready for pickup",dueDate:day(),notes:"Let Sarah know her vehicle is ready."},
 {id:"f3",customerId:"c6",title:"Check in after repair",dueDate:day(1),notes:"Ask how the Explorer is running."}
 ].map(f=>({...f,done:0,createdAt:now}));
 return {customers,vehicles,orders,followups};
}

export function warrantyExpiry(start:string,months:number){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(start)||!Number.isInteger(months)||months<=0)return "";
 const d=new Date(start+"T00:00:00Z");if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==start)return "";
 const original=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+months);
 const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(original,last));return d.toISOString().slice(0,10);
}
export function warrantyStatus(o:RepairOrder,today=day()){
 if(o.status!=="Completed")return "Pending completion";
 if(!o.completedDate)return "Not documented";
 if(!o.warrantyMonths)return "No warranty recorded";
 const expiry=warrantyExpiry(o.completedDate,o.warrantyMonths);return !expiry?"Not documented":today<o.completedDate?"Not started":today<=expiry?"Active":"Expired";
}
export function searchMatches(query:string,...values:unknown[]){
 const q=query.trim().toLowerCase();if(!q)return true;
 const compact=(s:string)=>s.replace(/[^a-z0-9]/g,"");
 return values.some(v=>{const s=String(v??"").toLowerCase();return s.includes(q)||(compact(q).length>=3&&compact(s).includes(compact(q)));})||values.join(" ").toLowerCase().includes(q);
}
