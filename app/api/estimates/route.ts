import {getChatGPTUser} from "@/app/chatgpt-auth";
import {database} from "@/db/connection";
import {templateSchema,costSchema,estimateTotals} from "@/lib/estimates";
export const dynamic="force-dynamic";
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store, private"}});
export async function GET(){try{
 if(!await getChatGPTUser())return reply({error:"Sign in to access your estimate library."},401);
 const db=database();const [templates,settings]=await db.batch([db.prepare("SELECT * FROM repairTemplates ORDER BY updatedAt DESC"),db.prepare("SELECT laborRate FROM shopSettings WHERE id = 'shop'")]);
 return reply({templates:(templates.results as Record<string,unknown>[]).map(r=>({...r,parts:JSON.parse(String(r.parts))})),laborRate:(settings.results[0] as {laborRate:number}|undefined)?.laborRate??null});
}catch(e){console.error("Estimate load failed",e);return reply({error:"Could not load estimates. Please try again."},503);}}
async function mutate(request:Request){try{
 if(!await getChatGPTUser())return reply({error:"Sign in to save estimates."},401);
 if(request.headers.get("sec-fetch-site")==="cross-site")return reply({error:"Request not allowed."},403);
 if(!(request.headers.get("content-type")||"").startsWith("application/json"))return reply({error:"JSON required."},415);
 const raw=await request.text();if(raw.length>40000)return reply({error:"Estimate is too large."},413);
 let body;try{body=JSON.parse(raw);}catch{return reply({error:"Invalid request."},400);}
 if(!body||typeof body!=="object")return reply({error:"Invalid request."},400);
 const db=database();
 if(body.action==="settings"){
  if(request.method!=="PATCH")return reply({error:"Use PATCH for shop settings."},405);
  const parsed=costSchema.shape.laborRate.safeParse(body.laborRate);if(!parsed.success)return reply({error:"Enter an hourly rate between $0 and $10,000."},400);
  await db.prepare("INSERT INTO shopSettings (id,laborRate) VALUES ('shop',?) ON CONFLICT(id) DO UPDATE SET laborRate=excluded.laborRate").bind(parsed.data).run();return reply({laborRate:parsed.data});
 }
 const id=request.method==="POST"?crypto.randomUUID():body.id;
 if(typeof id!=="string"||!id||id.length>100)return reply({error:"Choose an estimate."},400);
 if(request.method!=="POST"&&!await db.prepare("SELECT id FROM repairTemplates WHERE id=?").bind(id).first())return reply({error:"Estimate no longer exists."},404);
 if(request.method==="DELETE"){await db.prepare("DELETE FROM repairTemplates WHERE id=?").bind(id).run();return reply({ok:true});}
 const parsed=templateSchema.safeParse(body.data);if(!parsed.success)return reply({error:parsed.error.issues.map(i=>`${i.path.join(" ")}: ${i.message}`).join(". ")},400);
 if(estimateTotals(parsed.data).total>100000000)return reply({error:"Estimate exceeds $1,000,000."},400);
 const data={...parsed.data,parts:JSON.stringify(parsed.data.parts),updatedAt:new Date().toISOString()};const keys=Object.keys(data) as (keyof typeof data)[];
 if(request.method==="POST")await db.prepare(`INSERT INTO repairTemplates (id,createdAt,${keys.map(k=>`"${k}"`).join(",")}) VALUES (?,?,${keys.map(()=>"?").join(",")})`).bind(id,data.updatedAt,...keys.map(k=>data[k])).run();
 else await db.prepare(`UPDATE repairTemplates SET ${keys.map(k=>`"${k}"=?`).join(",")} WHERE id=?`).bind(...keys.map(k=>data[k]),id).run();
 return reply({record:{...parsed.data,id,updatedAt:data.updatedAt}},request.method==="POST"?201:200);
}catch(e){console.error("Estimate save failed",e);return reply({error:"Could not save. Your input is still here. Please try again."},503);}}
export const POST=mutate;export const PATCH=mutate;export const DELETE=mutate;
