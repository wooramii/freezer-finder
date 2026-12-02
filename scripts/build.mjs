import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseWorkbook} from '../assets/workbook.mjs';
const root=path.resolve(fileURLToPath(new URL('..',import.meta.url))),dist=path.join(root,'dist');
const catalog=parseWorkbook(await fs.readFile(path.join(root,'data/freezers.xlsx')));
const fx=catalog.exchange;if(!/^\d{4}-\d{2}-\d{2}$/.test(fx.date)||!/^https:\/\//.test(fx.source)||fx.rates.KRW!==1)throw Error('환율 기준일/출처/KRW=1을 확인하세요.');
for(const [c,r]of Object.entries(fx.rates))if(!/^[A-Z]{3}$/.test(c)||!Number.isFinite(r)||r<=0)throw Error('잘못된 환율 '+c);
for(const m of catalog.models){if(m.currency&&!fx.rates[m.currency])throw Error(m.model+': 환율 미등록 '+m.currency);if(m.image?.startsWith('assets/'))await fs.access(path.join(root,m.image));}
for(const p of catalog.prices)if(!fx.rates[p.currency])throw Error('가격 통화 환율 미등록 '+p.currency);
await fs.mkdir(dist,{recursive:true});for(const item of ['index.html','assets','vendor'])await fs.cp(path.join(root,item),path.join(dist,item),{recursive:true});
await fs.mkdir(path.join(dist,'data'),{recursive:true});await fs.copyFile(path.join(root,'data/freezers.xlsx'),path.join(dist,'data/freezers.xlsx'));await fs.writeFile(path.join(dist,'data/exchange-rates.json'),JSON.stringify(fx,null,2));
await fs.writeFile(path.join(dist,'data/catalog.json'),JSON.stringify(catalog));await fs.writeFile(path.join(dist,'.nojekyll'),'');console.log(`Built ${catalog.models.length} configurations / ${catalog.prices.length} price records / ${catalog.electrical.length} electrical options. FX ${fx.date}.`);
