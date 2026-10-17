import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import XLSX from "xlsx";
import {fileURLToPath} from "url";
const __dirname=path.dirname(fileURLToPath(import.meta.url));
const up=path.join(__dirname,"uploads"); fs.mkdirSync(up,{recursive:true});
const app=express(), upload=multer({dest:up,limits:{fileSize:20*1024*1024,files:30}});
app.use(express.json({limit:"5mb"})); app.use(express.static(path.join(__dirname,"public")));

const cats=[
 ["차량유지비",/주유|휘발유|경유|lpg|오일|주차|세차|정비|타이어/i],
 ["식대",/식당|짬뽕|국밥|김밥|치킨|피자|커피|카페|분식|면가|한식|중식|일식/i],
 ["식대\/소모품",/세븐일레븐|7-eleven|gs25|\bcu\b|편의점|마트/i],
 ["교통비",/택시|버스|철도|ktx|srt|톨게이트|하이패스/i],
 ["숙박비",/호텔|모텔|리조트|펜션/i],
 ["통신비",/통신|휴대폰|인터넷|kt |skt|lg유플러스/i]
];
function classify(s){for(const [c,r] of cats)if(r.test(s))return c;return "기타"}
function textOf(j){return (j?.images?.[0]?.fields||[]).map(x=>x.inferText||"").join("\n")}
function parse(text,fileName){
 const lines=text.split(/\n/).map(x=>x.trim()).filter(Boolean), joined=lines.join(" ");
 const dm=joined.match(/(20\d{2})\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]\s*(\d{1,2})/);
 const date=dm?`${dm[1]}-${String(dm[2]).padStart(2,"0")}-${String(dm[3]).padStart(2,"0")}`:"";
 const tm=joined.match(/\b([01]?\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?\b/);
 const time=tm?`${String(tm[1]).padStart(2,"0")}:${tm[2]}${tm[3]?":"+tm[3]:""}`:"";
 const cardCandidates=[...joined.matchAll(/(?:승인금액|카드매출|결제금액|받을금액|합계|총액)[^\d]{0,15}(\d{1,3}(?:,\d{3})+|\d{4,})/gi)].map(m=>+m[1].replaceAll(",",""));
 const allMoney=[...joined.matchAll(/(\d{1,3}(?:,\d{3})+|\d{4,})\s*원?/g)].map(m=>+m[1].replaceAll(",","")).filter(n=>n>=100&&n<100000000);
 const amount=cardCandidates.find(n=>n>0)|| (allMoney.length?Math.max(...allMoney):0);
 const vendor=lines.find(x=>x.length>=2&&x.length<=35&&!/영수증|매출|카드|승인|사업자|대표|전화|주소|합계|금액|일시|부가세|공급가/.test(x))||"";
 return {id:Date.now()+Math.random(),date,time,vendor,description:"",category:classify(vendor+" "+joined),amount,fileName,status:(date&&vendor&&amount)?"확인":"확인 필요",raw:text};
}
app.post("/api/ocr",upload.array("receipts",30),async(req,res)=>{
 const url=process.env.CLOVA_OCR_URL, secret=process.env.CLOVA_OCR_SECRET;
 if(!url||!secret){for(const f of req.files||[])try{fs.unlinkSync(f.path)}catch{};return res.status(503).json({message:"서버에 CLOVA_OCR_URL과 CLOVA_OCR_SECRET을 설정해 주세요."})}
 try{
  const result=[];
  for(const f of req.files||[]){
   const ext=(path.extname(f.originalname).slice(1)||"jpg").toLowerCase().replace("jpeg","jpg");
   const message={version:"V2",requestId:crypto.randomUUID(),timestamp:Date.now(),lang:"ko",images:[{format:ext,name:f.originalname}]};
   const form=new FormData();form.append("message",JSON.stringify(message));form.append("file",new Blob([fs.readFileSync(f.path)]),f.originalname);
   const r=await fetch(url,{method:"POST",headers:{"X-OCR-SECRET":secret},body:form});
   if(!r.ok)throw new Error("OCR HTTP "+r.status);
   const j=await r.json(); result.push(parse(textOf(j),f.originalname)); fs.unlinkSync(f.path);
  } res.json(result);
 }catch(e){for(const f of req.files||[])try{fs.unlinkSync(f.path)}catch{};res.status(500).json({message:String(e.message||e)})}
});
app.post("/api/excel",(req,res)=>{
 const rows=(req.body.rows||[]).map((x,i)=>({"순번":i+1,"결제일":x.date,"시간":x.time,"사용처":x.vendor,"지출내용":x.description,"계정과목":x.category,"실제결제금액":Number(x.amount)||0,"사진파일":x.fileName,"확인상태":x.status}));
 const ws=XLSX.utils.json_to_sheet(rows); ws["!cols"]=[6,12,10,24,20,14,14,24,12].map(w=>({wch:w}));
 const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,"경비내역");
 const b=XLSX.write(wb,{type:"buffer",bookType:"xlsx"});res.type("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");res.set("Content-Disposition",'attachment; filename="expense_receipts.xlsx"');res.send(b);
});
app.listen(process.env.PORT||3000,()=>console.log("http://localhost:"+(process.env.PORT||3000)));
