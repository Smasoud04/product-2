import {getChatGPTUser} from "@/app/chatgpt-auth";
import EstimateLibrary from "./estimate-library";
export const dynamic="force-dynamic";
export default async function Page(){return <EstimateLibrary signedIn={!!await getChatGPTUser()}/>;}
