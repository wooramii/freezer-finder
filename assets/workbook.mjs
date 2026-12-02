import * as XLSX from '../vendor/xlsx.mjs';
import {MODEL_FIELDS,PRICE_FIELDS,ELECTRIC_FIELDS,validateCatalog} from './catalog.mjs';
function table(workbook,name,fields,required=false){
 const s=workbook.Sheets[name];if(!s){if(required)throw new Error(`'${name}' 시트가 없습니다. 다운로드한 프로그램용 freezers.xlsx 양식을 사용하세요.`);return[]}
 const grid=XLSX.utils.sheet_to_json(s,{header:1,range:5,defval:null,blankrows:false,raw:true});if(!grid.length)return[];
 const header=grid.shift().map(v=>String(v??'').trim());
 if(required)for(const key of ['브랜드','모델명','장비종류','설치형태','살균기능'])if(!header.includes(key))throw new Error(`모델 시트 6행에 '${key}' 열이 없습니다.`);
 return grid.filter(row=>row.some(v=>v!=null&&v!=='')).map(row=>Object.fromEntries(fields.map(([key,label])=>[key,header.includes(label)?row[header.indexOf(label)]??null:null])));
}
const bool=v=>v===true||['1','예','true'].includes(String(v).toLowerCase());
function dateText(v){if(typeof v!=='number')return v;const d=XLSX.SSF.parse_date_code(v);return d?`${d.y}-${String(d.m).padStart(2,'0')}-${String(d.d).padStart(2,'0')}`:v;}
export function parseWorkbook(bytes){
 const array=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
 if(array.length>15*1024*1024)throw new Error('엑셀 파일은 15 MB 이하로 준비하세요.');
 if(array[0]===0xd0&&array[1]===0xcf)throw new Error('일반 XLSX가 아닌 암호화/보안 형식입니다. 이 파일은 웹에서 읽을 수 없습니다. 비암호화 XLSX 양식을 사용하세요.');
 const w=XLSX.read(array,{type:'array',cellDates:false,sheetRows:5010});
 const models=table(w,'모델',MODEL_FIELDS,true),prices=table(w,'가격',PRICE_FIELDS).map(p=>({...p,condition:({'신품':'new','중고':'used','리퍼':'refurb'})[p.condition]??p.condition,heatMode:({'기본':'base','살균포함':'withHeat','미확인':'unclear'})[p.heatMode]??p.heatMode,historical:bool(p.historical),soldOut:bool(p.soldOut)}));
 for(const m of models){m.checked=dateText(m.checked);m.pricePeriod=dateText(m.pricePeriod);}for(const p of prices)p.period=dateText(p.period);
 const fx=table(w,'환율',[['currency','통화'],['rate','1통화당원화'],['date','기준일'],['basis','기준'],['source','출처URL']]).map(r=>({...r,date:dateText(r.date)}));
 if(!fx.length)throw new Error('환율 시트가 없습니다. 프로그램용 마스터 양식을 사용하세요.');
 const rates={};for(const r of fx){if(!/^[A-Z]{3}$/.test(r.currency)||!Number.isFinite(Number(r.rate))||Number(r.rate)<=0||rates[r.currency])throw new Error('환율 시트: 통화 중복 또는 잘못된 환율입니다.');rates[r.currency]=Number(r.rate);}
 if(rates.KRW!==1||!/^\d{4}-\d{2}-\d{2}$/.test(fx[0].date)||!/^https:\/\//.test(fx[0].source))throw new Error('환율 기준일(YYYY-MM-DD), 출처URL, KRW=1을 확인하세요.');
 if(fx.some(r=>r.date!==fx[0].date||r.basis!==fx[0].basis||r.source!==fx[0].source))throw new Error('환율의 기준일·기준·출처는 모든 통화에 동일하게 입력하세요.');
 const exchange={date:fx[0].date,basis:fx[0].basis,source:fx[0].source,rates};
 for(const m of models)if(m.currency&&!rates[m.currency])throw new Error(m.currency+' 환율이 등록되지 않았습니다.');
 for(const p of prices)if(!rates[p.currency])throw new Error(p.currency+' 환율이 등록되지 않았습니다.');
 return validateCatalog({models,prices,electrical:table(w,'전기옵션',ELECTRIC_FIELDS),exchange});
}
