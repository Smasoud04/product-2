import {z} from "zod";
import {vehicleYear} from "./vehicle-year";
export const partSchema=z.object({name:z.string().trim().min(1,"Enter a part name").max(200),quantity:z.number().finite().positive().max(1000),unitCost:z.number().int().min(0).max(10000000)});
export const costSchema=z.object({laborHours:z.number().finite().min(0).max(1000),laborRate:z.number().int().min(0).max(1000000),parts:z.array(partSchema).max(100)});
export const templateSchema=costSchema.extend({year:vehicleYear,make:z.string().trim().min(1).max(100),model:z.string().trim().min(1).max(100),engine:z.string().trim().max(100).default(""),service:z.string().trim().min(1).max(200),notes:z.string().trim().max(10000).default("")});
export type Part=z.infer<typeof partSchema>;
export type Costs=z.infer<typeof costSchema>;
export type RepairTemplate=z.infer<typeof templateSchema>&{id:string;createdAt:string;updatedAt:string};
export function estimateTotals(costs:Costs){const parts=costs.parts.reduce((sum,p)=>sum+Math.round(p.quantity*p.unitCost),0);const labor=Math.round(costs.laborHours*costs.laborRate);return {parts,labor,total:parts+labor};}
export function readParts(value:string|undefined):Part[]{try{return z.array(partSchema).parse(JSON.parse(value||"[]"));}catch{return [];}}
