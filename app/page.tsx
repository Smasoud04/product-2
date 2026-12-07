import BaileyCRM from "./crm-app";
import {getChatGPTUser} from "./chatgpt-auth";
export const dynamic="force-dynamic";
export default async function Home(){const user=await getChatGPTUser();return <BaileyCRM signedIn={!!user} ownerName={user?.fullName||"Sharaf Masoud"}/>;}
