const crypto = require("crypto");
const QRCode = require("qrcode");
const { getStore } = require("@netlify/blobs");

const store = getStore("upi-orders");
const UPI = process.env.MERCHANT_UPI || "prashanthcs11-1@oksbi";
const NAME = process.env.MERCHANT_NAME || "Prashanth CS";
const EXPIRY = Number(process.env.ORDER_EXPIRY_MINUTES || 20);

function response(statusCode, data) {
  return { statusCode, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }, body: JSON.stringify(data) };
}
function uriFor(o) {
  const q = new URLSearchParams({pa:o.upi_id,pn:NAME,am:o.amount.toFixed(2),cu:"INR",tn:`Order ${o.id}`});
  return `upi://pay?${q.toString()}`;
}
exports.handler = async (event) => {
  try {
    if (event.httpMethod === "POST") {
      let body; try { body = JSON.parse(event.body || "{}"); } catch { return response(400,{error:"Invalid JSON"}); }
      const amount = Number(body.amount);
      if (!Number.isFinite(amount) || amount < 1 || amount > 1000000) return response(400,{error:"Amount must be between ₹1 and ₹10,00,000"});
      const now = new Date(), expires = new Date(now.getTime()+EXPIRY*60000);
      const order = {id:"PCS-"+Date.now().toString(36).toUpperCase()+"-"+crypto.randomBytes(3).toString("hex").toUpperCase(),
        amount:Math.round(amount*100)/100,status:"PENDING",upi_id:UPI,created_at:now.toISOString(),expires_at:expires.toISOString()};
      const uri=uriFor(order); order.upi_uri=uri;
      order.qr_data_url=await QRCode.toDataURL(uri,{width:300,margin:2,errorCorrectionLevel:"M"});
      await store.set(order.id,JSON.stringify(order));
      return response(200,order);
    }
    if (event.httpMethod === "GET") {
      const id=event.queryStringParameters?.id;
      if(!id)return response(400,{error:"Order ID is required"});
      const raw=await store.get(id);if(!raw)return response(404,{error:"Order not found"});
      const order=JSON.parse(raw);
      if(order.status==="PENDING" && new Date(order.expires_at)<new Date()){order.status="EXPIRED";await store.set(id,JSON.stringify(order));}
      delete order.upi_uri;delete order.qr_data_url;
      return response(200,order);
    }
    return response(405,{error:"Method not allowed"});
  } catch(e) { console.error(e); return response(500,{error:"Server error. Check Netlify function logs."}); }
};