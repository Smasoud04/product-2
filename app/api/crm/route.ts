import {getChatGPTUser} from "@/app/chatgpt-auth";
import {database} from "@/db/connection";
import {z} from "zod";
import {vehicleYear} from "@/lib/vehicle-year";

import {costSchema,estimateTotals} from "@/lib/estimates";

export const dynamic="force-dynamic";
const short=z.string().trim().max(200);
const note=z.string().trim().max(10000);
const date=z.string().refine(s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s,"Enter a valid date");
const schemas={
 customers:z.object({name:short.min(1,"Customer name is required"),phone:short.default(""),email:z.union([z.literal(""),z.string().trim().email().max(254)]).default(""),address:z.string().trim().max(600).default(""),notes:note.default(""),tag:z.enum(["Regular","New","VIP"]).default("Regular")}),
 vehicles:z.object({customerId:z.string().min(1).max(100),year:vehicleYear,make:short.min(1),model:short.min(1),plate:short.default(""),vin:z.string().trim().toUpperCase().refine(s=>s===""||/^[A-HJ-NPR-Z0-9]{17}$/.test(s),"VIN must be 17 valid letters and numbers").default(""),mileage:z.number().int().min(0).max(2000000).default(0),notes:note.default("")}),
 orders:z.object({completedDate:z.union([z.literal(""),date]).default(""),warrantyMonths:z.number().int().min(0).max(120).default(0),estimateMode:z.union([z.literal(0),z.literal(1)]).default(0),laborHours:costSchema.shape.laborHours.default(0),laborRate:costSchema.shape.laborRate.default(0),parts:z.string().max(30000).default("[]"),customerId:z.string().min(1).max(100),vehicleId:z.string().min(1).max(100),service:short.min(1),status:z.enum(["Scheduled","Awaiting approval","In progress","Ready for pickup","Completed"]).default("Scheduled"),dueDate:z.union([z.literal(""),date]).default(""),estimate:z.number().int().min(0).max(100000000).default(0),notes:note.default("")}),
 followups:z.object({customerId:z.string().min(1).max(100),title:short.min(1),dueDate:date,done:z.union([z.literal(0),z.literal(1)]).default(0),notes:note.default("")})
};
type Entity=keyof typeof schemas;
const reply=(value:unknown,status=200)=>Response.json(value,{status,headers:{"Cache-Control":"no-store, private"}});
async function auth(){return !!(await getChatGPTUser());}

export async function GET(){
 try{
  if(!await auth())return reply({error:"Sign in to access your customer database.",code:"SIGN_IN"},401);
  const db=database();
  const rows=await db.batch([
   db.prepare("SELECT * FROM customers ORDER BY createdAt DESC, name COLLATE NOCASE"),
   db.prepare("SELECT * FROM vehicles ORDER BY createdAt DESC"),
   db.prepare("SELECT * FROM orders ORDER BY number DESC"),
   db.prepare("SELECT * FROM followups ORDER BY done ASC, dueDate ASC")
  ]);
  return reply({data:{customers:rows[0].results,vehicles:rows[1].results,orders:rows[2].results,followups:rows[3].results}});
 }catch(error){console.error("CRM load failed",error);return reply({error:"Your database is temporarily unavailable. Please try again."},503);}
}

async function mutate(request:Request){
 try{
  if(!await auth())return reply({error:"Sign in to save changes.",code:"SIGN_IN"},401);
  if(request.headers.get("sec-fetch-site")==="cross-site")return reply({error:"This request is not allowed."},403);
  if(!(request.headers.get("content-type")||"").startsWith("application/json"))return reply({error:"JSON is required."},415);
  const raw=await request.text();if(raw.length>40000)return reply({error:"This record is too large."},413);
  let body;try{body=JSON.parse(raw);}catch{return reply({error:"Invalid request."},400);}
  if(!body||typeof body!=="object"||!Object.prototype.hasOwnProperty.call(schemas,body.entity))return reply({error:"Unknown record type."},400);
  const entity=body.entity as Entity;
  const db=database();
  const id=request.method==="POST"?crypto.randomUUID():body.id;
  if(typeof id!=="string"||id.length>100||!id)return reply({error:"A valid record ID is required."},400);
  const existing=request.method==="POST"?null:await db.prepare(`SELECT * FROM ${entity} WHERE id = ?`).bind(id).first();
  if(request.method!=="POST"&&!existing)return reply({error:"This record no longer exists. Refresh your view."},404);
  if(request.method==="DELETE"){
   await db.prepare(`DELETE FROM ${entity} WHERE id = ?`).bind(id).run();
   return reply({ok:true,id});
  }
  if(!body.data||typeof body.data!=="object"||Array.isArray(body.data))return reply({error:"Record details are required."},400);
  const result=schemas[entity].safeParse({...existing,...body.data});
  if(!result.success)return reply({error:result.error.issues.map(i=>`${i.path.join(" ")}: ${i.message}`).join(". ")},400);
  const data=result.data as Record<string,string|number>;
  if(entity!=="customers"){
   const c=await db.prepare("SELECT id FROM customers WHERE id = ?").bind(data.customerId).first();
   if(!c)return reply({error:"Choose an existing customer."},400);
  }
  if(entity==="orders"){
   if(data.status==="Completed" && !data.completedDate && (data.warrantyMonths || !existing || existing.status!=="Completed"))return reply({error:"Enter the actual completion date for this repair."},400);
   if(data.status!=="Completed" && data.completedDate)return reply({error:"Completion date is only for completed repairs."},400);
   let parts;try{parts=JSON.parse(String(data.parts));}catch{return reply({error:"Invalid parts list."},400);}
   const costs=costSchema.safeParse({laborHours:data.laborHours,laborRate:data.laborRate,parts});
   if(!costs.success)return reply({error:"Check part names, quantities, prices, and labor hours."},400);
   data.parts=JSON.stringify(costs.data.parts);
   if(data.estimateMode===1){data.estimate=estimateTotals(costs.data).total;if(Number(data.estimate)>100000000)return reply({error:"Estimate exceeds the maximum of $1,000,000."},400);}

   const v=await db.prepare("SELECT id FROM vehicles WHERE id = ? AND customerId = ?").bind(data.vehicleId,data.customerId).first();
   if(!v)return reply({error:"Choose a vehicle belonging to this customer."},400);
  }
  if(entity==="vehicles"&&existing&&existing.customerId!==data.customerId){
   const history=await db.prepare("SELECT id FROM orders WHERE vehicleId = ? LIMIT 1").bind(id).first();
   if(history)return reply({error:"A vehicle with repair history cannot be moved to another customer."},409);
  }
  const keys=Object.keys(data);
  if(request.method==="POST"){
   const fields=["id",...keys,"createdAt"];
   await db.prepare(`INSERT INTO ${entity} (${fields.map(k=>`"${k}"`).join(",")}) VALUES (${fields.map(()=>"?").join(",")})`).bind(id,...keys.map(k=>data[k]),new Date().toISOString()).run();
  }else{
   await db.prepare(`UPDATE ${entity} SET ${keys.map(k=>`"${k}" = ?`).join(",")} WHERE id = ?`).bind(...keys.map(k=>data[k]),id).run();
  }
  const record=await db.prepare(`SELECT * FROM ${entity} WHERE id = ?`).bind(id).first();
  return reply({ok:true,record},request.method==="POST"?201:200);
 }catch(error){console.error("CRM save failed",error);return reply({error:"We couldn't save that change. Your input is still here. Please try again."},503);}
}
export const POST=mutate;
export const PATCH=mutate;
export const DELETE=mutate;
