import { ImageResponse } from "next/og";

export const alt = "Handheld Atlas — Guides, News and Devices";
export const size = {width:1200,height:630};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{width:"100%",height:"100%",display:"flex",flexDirection:"column",justifyContent:"center",padding:80,color:"white",background:"linear-gradient(125deg,#0b0d10 28%,#351e51 85%,#754ca4)"}}>
      <div style={{display:"flex",fontSize:115,letterSpacing:-5,fontWeight:700}}>Handheld Atlas</div>
      <div style={{display:"flex",fontSize:48,color:"#dfbaff",marginTop:30}}>Guides  /  News  /  Devices</div>
    </div>, size);
}
