export const ENUMS = {
 kind:{soft:'소프트',batch:'배치'},install:{counter:'탁상',floor:'스탠드',unknown:'미확인'},
 feed:{gravity:'중력식',pump:'펌프식',unknown:'미확인',batch:'직접 투입'},
 heat:{yes:'표준',option:'옵션',no:'없음',unknown:'미확인'},
 overrun:{valve:'밸브/에어튜브 조절',pump:'펌프 조절',unknown:'미확인',batch:'배치 조건'},
 texture:{hard:'Hard-O-Tronic',viscosity:'점도 제어',hardness:'경도 설정',program:'자동 프로그램',timer:'타이머',unknown:'미확인'}
};
export const MODEL_FIELDS = [
 ['id','기기ID'],['brand','브랜드'],['model','모델명'],['kind','장비종류'],['install','설치형태'],['spouts','토출구수'],['feed','공급방식'],
 ['cylL','실린더_L'],['cylN','실린더_개수'],['hopperL','호퍼_L'],['hopN','호퍼_개수'],['heat','살균기능'],['overrun','오버런제어'],['texture','성상제어'],
 ['primaryPrice','표시가격'],['currency','통화'],['tax','세금기준'],['market','가격시장'],['pricePeriod','가격시점'],['priceType','가격성격'],['priceUrl','가격출처URL'],['heatPrice','살균포함가격'],['heatPriceUrl','살균포함가격URL'],
 ['image','사진경로'],['photoNote','사진조건'],['family','모델그룹'],['region','사양시장'],['source','공식사양URL'],['source2','추가사양URL'],['checked','확인일'],
 ['overrunText','오버런설명'],['textureText','성상설명'],['batchMin','배치최소_kg'],['batchMax','배치최대_kg'],
 ['production','생산능력원문'],['unit','생산능력단위'],['w','폭_mm'],['d','깊이_mm'],['h','높이_mm'],['weight','중량_kg'],['supply','전원'],
 ['powerType','소비전력구분'],['coolKW','냉각소비전력_kW'],['heatKW','가열소비전력_kW'],['ratedKW','정격표기입력_kW'],['currentType','전류구분'],['coolA','냉각운전전류_A'],['heatA','가열운전전류_A'],['ratedA','기타소비전류_A'],
 ['comp','컴프레서출력'],['beater','대셔모터출력'],['agitator','교반모터출력'],['fan','팬모터출력'],['cooling','냉각방식'],['refrigerant','냉매'],['charge','냉매충전량'],['gwp','냉매GWP'],['insulation','단열발포제'],['insulationCharge','단열발포제수량'],['fuse','최대퓨즈_A'],['mca','최소회로허용전류_A'],['btu','냉동능력_Btu'],['clearance','설치조건'],['notes','참고사항']
];
export const PRICE_FIELDS=[['modelId','기기ID'],['amount','가격'],['currency','통화'],['tax','세금기준'],['market','시장'],['condition','상태'],['heatMode','살균구성'],['type','가격성격'],['period','가격시점'],['seller','판매처'],['url','출처URL'],['notes','비고'],['historical','구판여부'],['soldOut','품절여부']];
export const ELECTRIC_FIELDS=[['modelId','기기ID'],['model','모델명'],['version','자료형식'],['supply','전원원문'],['cooling','냉각옵션'],['fuseL','최대퓨즈_좌단일_A'],['fuseR','최대퓨즈_우_A'],['mcaL','MCA_좌단일_A'],['mcaR','MCA_우_A'],['amps','표기소비전류_A'],['ratedKW','표기소비전력_kW'],['comp','컴프레서출력'],['beater','대셔모터출력'],['ref','냉매'],['note','자료조건'],['source','출처URL']];
const absent=v=>v==null||['','미확인','미공개','해당 없음','해당없음'].includes(String(v).trim());
export function safeURL(value,{image=false}={}){
 if(absent(value))return '';
 const s=String(value).trim();
 if(/^https?:\/\/[^\s]+$/i.test(s))return s;
 if(image&&/^assets\/photos\/[a-zA-Z0-9_.-]+\.(?:png|jpe?g|webp)$/i.test(s))return s;
 throw new Error(image?'사진은 assets/photos/파일명 또는 https URL로 입력하세요.':'출처는 http/https URL로 입력하세요.');
}
export function generatedId(brand,model,feed=''){
 const text=brand+'|'+model+'|'+feed;let h=2166136261;for(const c of text)h=Math.imul(h^c.codePointAt(0),16777619);
 return 'model-'+(h>>>0).toString(16);
}
export function validateCatalog(input){
 if(!Array.isArray(input.models)||!input.models.length)throw new Error('모델 시트에 데이터가 없습니다.');
 if(input.models.length>5000)throw new Error('모델은 5,000행 이하로 입력하세요.');
 const errors=[],ids=new Set();
 const models=input.models.map((raw,i)=>{
  const m={...raw};const at=`모델 ${i+7}행 (${m.model||'이름 없음'})`;
  try{
   for(const key of ['brand','model','kind','install','heat'])if(m[key]==null||String(m[key]).trim()==='')throw new Error(`${MODEL_FIELDS.find(x=>x[0]===key)[1]} 값이 필요합니다.`);
   for(const key of ['brand','model']){m[key]=String(m[key]).trim();if(m[key].length>160)throw new Error('브랜드/모델명은 160자 이하로 입력하세요.');}
   for(const [key,values]of Object.entries(ENUMS)){
    const value=m[key]??(key==='feed'||key==='overrun'||key==='texture'?'unknown':null);
    m[key]=Object.keys(values).includes(value)?value:Object.keys(values).find(k=>values[k]===String(value).trim());
    if(!m[key])throw new Error(`${key}: ${Object.values(values).join(', ')} 중 선택하세요.`);
   }
   m.id=absent(m.id)?generatedId(m.brand,m.model,m.feed):String(m.id).trim();
   if(!/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,119}$/.test(m.id))throw new Error('기기ID는 영문/숫자/-/_로 입력하세요.');
   if(ids.has(m.id))throw new Error(`기기ID 중복: ${m.id}`);ids.add(m.id);
   for(const key of ['cylL','cylN','hopperL','hopN','batchMin','batchMax','primaryPrice','heatPrice']){
    if(absent(m[key]))m[key]=null;
    else {const n=Number(String(m[key]).replaceAll(',',''));if(!Number.isFinite(n)||n<0)throw new Error(`${MODEL_FIELDS.find(x=>x[0]===key)[1]}는 0 이상의 숫자로 입력하세요.`);if(['cylL','hopperL','batchMin','batchMax'].includes(key)&&n===0)throw new Error('용량을 모르면 0 대신 빈칸으로 두세요.');if(['cylN','hopN'].includes(key)&&!Number.isInteger(n))throw new Error('실린더/호퍼 개수는 정수여야 합니다.');m[key]=n;}
   }
   m.spouts=absent(m.spouts)?(m.kind==='batch'?0:null):Number(m.spouts);
   if(![0,1,3].includes(m.spouts)||(m.kind==='soft'&&m.spouts===0)||(m.kind==='batch'&&m.spouts!==0))throw new Error('소프트 토출구수는 1 또는 3, 배치는 0으로 입력하세요.');
   if(m.batchMin!=null&&m.batchMax!=null&&m.batchMin>m.batchMax)throw new Error('배치 최소 투입량이 최대보다 큽니다.');
   if((m.primaryPrice!=null||m.heatPrice!=null)&&!/^[A-Z]{3}$/.test(m.currency??''))throw new Error('가격이 있으면 통화(KRW/EUR/JPY/AUD/USD 등)가 필요합니다.');
   for(const key of ['source','source2','priceUrl','heatPriceUrl'])m[key]=safeURL(m[key]);m.image=safeURL(m.image,{image:true});
   m.family=m.family||m.model;return m;
  }catch(e){errors.push(`${at}: ${e.message}`);return m;}
 });
 const prices=(input.prices??[]).map((p,i)=>{
  try{
   if(!ids.has(p.modelId))throw new Error(`등록되지 않은 기기ID: ${p.modelId}`);
   if(!['new','used','refurb'].includes(p.condition))throw new Error('상태는 신품/중고/리퍼 중 선택하세요.');
   if(!['base','withHeat','unclear'].includes(p.heatMode))throw new Error('살균구성은 기본/살균포함/미확인 중 선택하세요.');
   if(!/^[A-Z]{3}$/.test(p.currency))throw new Error('3자리 통화 코드를 입력하세요.');
   if(absent(p.amount)||!Number.isFinite(Number(p.amount))||Number(p.amount)<0)throw new Error('유효한 가격이 필요합니다.');
   return {...p,amount:Number(p.amount),url:safeURL(p.url),historical:Boolean(p.historical),soldOut:Boolean(p.soldOut)};
  }catch(e){errors.push(`가격 ${i+7}행: ${e.message}`);return p;}
 });
 for(const [i,e]of(input.electrical??[]).entries()){if(e.modelId&&!ids.has(e.modelId))errors.push(`전기옵션 ${i+7}행: 기기ID ${e.modelId}가 없습니다.`);try{safeURL(e.source)}catch(err){errors.push(`전기옵션 ${i+7}행: ${err.message}`)}}
 if(errors.length)throw new Error(errors.slice(0,30).join('\n')+(errors.length>30?`\n외 ${errors.length-30}개 오류`:''));
 return {schemaVersion:1,updatedAt:input.updatedAt||new Date().toISOString(),models,prices,electrical:input.electrical??[],exchange:input.exchange};
}
export function allPrices(model,catalog){
 const known=catalog.prices.filter(p=>p.modelId===model.id);
 const add=(amount,mode,url)=>{if(amount==null)return;const at=known.findIndex(p=>p.amount===amount&&p.currency===model.currency&&p.heatMode===mode);if(at>=0){known.unshift(...known.splice(at,1));return;}known.unshift({modelId:model.id,amount,currency:model.currency,tax:model.tax,market:model.market,condition:'new',heatMode:mode,type:model.priceType||'표시가격',period:model.pricePeriod,url,historical:/구판|과거/.test((model.priceType??'')+(model.pricePeriod??'')),soldOut:false,seller:''})};
 add(model.primaryPrice,'base',model.priceUrl);add(model.heatPrice,'withHeat',model.heatPriceUrl);return known;
}
export function displayPrice(model,catalog,f={}){
 const mode=f.heat==='capable'&&model.heat==='option'?'withHeat':'base';
 const candidates=allPrices(model,catalog).filter(p=>!p.soldOut&&(f.condition==='all'||(f.condition||'new')===p.condition)&&(!p.historical||f.historical)&&(f.currency==='all'||!f.currency||p.currency===f.currency)&&(mode==='withHeat'?p.heatMode==='withHeat':p.heatMode==='base'));
 const p=candidates[0];return p?{...p,krw:toKRW(p,catalog.exchange)}:null;
}
export function toKRW(price,exchange){const rate=exchange?.rates?.[price.currency];return Number.isFinite(rate)&&rate>0?Math.round(price.amount*rate):null;}
export function searchCatalog(catalog,f={}){
 const result=[];
 for(const m of catalog.models){
  if(m.kind!==(f.kind||'soft')||f.brands&&!f.brands.includes(m.brand)||f.query&&!`${m.brand} ${m.model} ${m.family}`.toLowerCase().includes(f.query.toLowerCase()))continue;
  const review=[];let exclude=false;
  const need=(unknown,label)=>{if(unknown&&f.unknown)review.push(label);else exclude=true};
  if(f.install&&f.install!=='all'&&m.install!==f.install)need(m.install==='unknown','설치형태');
  if(m.kind==='soft'&&f.spouts&&f.spouts!=='all'&&m.spouts!==Number(f.spouts))need(m.spouts==null,'토출구수');
  for(const [key,label]of[['cylL','실린더 용량'],['hopperL','호퍼 용량']])if(Number(f[key])>0){if(m[key]==null)need(true,label);else if(m[key]<Number(f[key]))exclude=true;}
  if(f.heat&&f.heat!=='all'){const okay=f.heat==='capable'?['yes','option'].includes(m.heat):m.heat===f.heat;if(!okay)need(m.heat==='unknown','살균기능');}
  for(const key of['overrun','texture'])if(f[key]&&f[key]!=='all'&&m[key]!==f[key])need(m[key]==='unknown',key==='overrun'?'오버런 제어':'성상 제어');
  if(exclude)continue;
  const price=displayPrice(m,catalog,f);
  if(!price&&!f.quote)continue;
  if(f.budget!==''&&f.budget!=null){if(price?.krw==null){if(!f.quote)continue;review.push('원화 견적');}else if(price.krw>Number(f.budget))continue;}
  result.push({...m,selectedPrice:price,review});
 }
 const numberSort=key=>(a,b)=>(b[key]??-Infinity)-(a[key]??-Infinity);
 if(f.sort==='cylL'||f.sort==='hopperL')result.sort(numberSort(f.sort));
 if(f.sort==='price')result.sort((a,b)=>(a.selectedPrice?.krw??Infinity)-(b.selectedPrice?.krw??Infinity));
 if(!f.sort||f.sort==='default'){const groups=new Map();for(const m of result){if(!groups.has(m.brand))groups.set(m.brand,[]);groups.get(m.brand).push(m);}const ordered=[];while(ordered.length<result.length)for(const group of groups.values())if(group.length)ordered.push(group.shift());return ordered;}
 return result;
}
export function csvCell(value){const s=String(value??'');return '"'+(/^[=+@-]/.test(s)?"'"+s:s).replaceAll('"','""')+'"'}
