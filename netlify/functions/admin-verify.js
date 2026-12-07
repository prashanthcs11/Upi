const { getStore } = require("@netlify/blobs");
const store = getStore("upi-orders");
exports.handler = async (event) => {
  const json=(code,data)=>({statusCode:code,headers:{"Content-Type":"application/json","Cache-Control":"no-store"},body:JSON.stringify(data)});
  if(event.httpMethod!=="POST")return json(405,{error:"Method not allowed"});
  if(!process.env.ADMIN_TOKEN || event.headers["x-admin-token"]!==process.env.ADMIN_TOKEN)return json(401,{error:"Unauthorized"});
  let body;try{body=JSON.parse(event.body||"{}")}catch{return json(400,{error:"Invalid JSON"})}
  const id=event.queryStringParameters?.id, reference=String(body.reference||"").trim();
  if(!id)return json(400,{error:"Order ID required"});
  if(reference.length<4)return json(400,{error:"Bank UTR/reference required"});
  const raw=await store.get(id);if(!raw)return json(404,{error:"Order not found"});
  const order=JSON.parse(raw);
  if(order.status==="EXPIRED")return json(409,{error:"Order expired"});
  order.status="PAID";order.verified_at=new Date().toISOString();order.reference=reference;
  await store.set(id,JSON.stringify(order));
  return json(200,{ok:true,id,status:order.status});
};