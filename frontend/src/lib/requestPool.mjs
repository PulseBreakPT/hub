// Deduplicate in-flight reads and retain only a bounded set of successful values.
export function createReadPool(read, limit=64) {
 const values=new Map(), pending=new Map();
 return {
  has:path=>values.has(path),
  peek:path=>values.get(path),
  get(path){
   if(values.has(path))return Promise.resolve(values.get(path));
   if(pending.has(path))return pending.get(path);
   const request=Promise.resolve().then(()=>read(path)).then(value=>{
    values.delete(path);values.set(path,value);
    if(values.size>limit)values.delete(values.keys().next().value);
    return value;
   }).finally(()=>pending.delete(path));
   pending.set(path,request);
   return request;
  }
 };
}
