import { isValidAdminKey, adminCookieValue } from '../src/lib/admin-auth';
import { parseProductsCsv } from '../src/lib/product-csv';

process.env.ADMIN_API_KEY = 'test-secret';

if (!isValidAdminKey('test-secret')) throw new Error('valid admin key should pass');
if (isValidAdminKey('wrong-secret')) throw new Error('wrong admin key should fail');
if (adminCookieValue() !== 'test-secret') throw new Error('admin cookie value should be derived from ADMIN_API_KEY');

const csv = `sku,name,category,brand,price,compareAtPrice,stockStatus,stockQty,orderEtaDays,promotionNote,clearancePriority,useCaseTags,targetCustomer,specs,imageUrl,active
NB-CSV-001,"Notebook, Student",notebook,Lenovo,15990,17990,in_stock,2,,"เหมาะกับเรียน",3,"เรียน ทำงาน","ผู้ปกครอง นักเรียน","RAM 16GB, SSD 512GB",,true
SVC-CSV-001,บริการซ่อมคอมช้า,service,Advice Service,490,,in_stock,99,,แจ้งราคาก่อนซ่อม,0,ซ่อม คอมช้า,คนเอาเครื่องมาซ่อม,,,true`;
const products = parseProductsCsv(csv);
if (products.length !== 2) throw new Error(`expected 2 products, got ${products.length}`);
if (products[0].name !== 'Notebook, Student') throw new Error('CSV parser should support quoted comma');
if (products[0].price !== 15990 || products[0].compareAtPrice !== 17990) throw new Error('numeric product fields parsed incorrectly');
if (products[1].compareAtPrice !== null) throw new Error('blank numeric fields should become null');
if (products[1].active !== true) throw new Error('active field should parse boolean true');
console.log('admin_import_tests_passed', { products: products.length });
