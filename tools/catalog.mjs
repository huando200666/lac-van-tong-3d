// Recreate the inventory from the exact files shipped to Pages. No network calls.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
process.chdir(fileURLToPath(new URL('../Assets/',import.meta.url)));
const manifest=JSON.parse(fs.readFileSync('manifest.json'));
const source='Lạc Vân Tông 3D · mô hình gốc của dự án';
const local={source,license:'Quyền thuộc dự án. Không gán giấy phép CC0 cho mô hình.'};
const cc0={source:'SOURCES.md',license:'CC0-1.0'};
const kit={},logical={},packages=[];
const shape={
 'box':'block timber wall rail','cylinder':'yurt lamp totem idol urn','stairs':'stair','bridge':'span ropeway','arch':'arch',
 'stacked cylinders':'altar','floating plateau':'isle','columns and roof':'pavilion','hall, columns and roof':'court jade villa inn'
};
function metadata(path,type,fields,credit=local){
 const p={path,type,bytes:fs.statSync(path).size,scale:1,collider:null,texture:null,animation:null,lod:null,...credit,...fields};
 packages.push(p);return p
}
for(const [name,m] of Object.entries(manifest)){
 const path=m.path;
 if(!kit[path]){
    const data=gunzipSync(fs.readFileSync(path));
    const doc=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)));
    kit[path]=new Set(doc.meshes.map(x=>x.name));
    metadata(path,m.type,{uncompressed:data.byteLength,meshes:doc.meshes.length,compression:doc.extensionsUsed||[],unit:'m',texture:'COLOR_0 + vật liệu theo mã _SURFACE',lod:'Xem mục từng mesh',animation:m.type==='Creatures'?'Các khớp được điều khiển trong Creatures/kin.js':null})
 }
 if(!kit[path].has(name))throw Error('Stale mesh '+name);
 kit[path].delete(name);
 const id=name.replace(/Far$/,'');
 const brush=m.materials.includes('grass')||m.materials.includes('silk')||m.materials.includes('leaves');
 const animation=m.type==='Creatures'?'procedural rigid joint':brush?'wind':id==='skiff'?'tide':id==='cascade'||id==='pond'?'flow':id==='cloud'?'drift':['wolf','stag'].includes(id)?'actor path':null;
 const collider=Object.entries(shape).find(([,ids])=>ids.split(' ').includes(id))?.[0]||null;
 logical[name]={...m,scale:1,axes:'x y z (glTF), metres',lod:manifest[id+'Far']?[id,id+'Far']:[id],collider,animation,texture:'COLOR_0 + _SURFACE',...local};
}
if(Object.values(kit).some(k=>k.size))throw Error('Missing metadata');
for(const path of fs.readdirSync('Textures')){
 const b=fs.readFileSync('Textures/'+path);
 metadata('Textures/'+path,'Textures',{width:b.readUInt32LE(20),height:b.readUInt32LE(24),texture:path.includes('vector')?'normal XY + roughness':'diffuse + ambient occlusion',lod:b.readUInt32LE(40)+' mip levels'},cc0)
}
metadata('HDRI/kloofendal.hdr','HDRI',{texture:'RGBE → RGBM',lod:'Cao / Ultra'},cc0);
for(const name of fs.readdirSync('..')){
 if(!name.endsWith('.bin'))continue;
 const character=name.startsWith('character'),terrain=name.startsWith('terrain');
 metadata('../'+name,character?'Characters / Weapons / Artifacts':terrain?'Terrain':'Environment / Architecture',
   {lod:terrain?null:character?'native + econ':'native sectors',collider:terrain?'height intervals':character?'game.js: barrier / surface':null,
    texture:terrain?null:'vertex color + shared materials',animation:character?'kiem-tu.js, game.js, vfx.js':terrain?null:'wind, time of day'},
    {source:'Tệp có sẵn trong game, bản ffb1aef5',license:'Giữ nguyên quyền của bản gốc'})
}
for(const icon of fs.readdirSync('../icons')){
 metadata('../icons/'+icon,'VFX / interface',{texture:'WebP RGBA',animation:'linh-an.css / linh-an.js'},
   {source:'Bộ biểu tượng tham chiếu của dự án, bản ffb1aef5',license:'Giữ nguyên quyền của bản gốc'})
}
fs.writeFileSync('catalog.json',JSON.stringify({version:1,unit:'metre',files:packages,meshes:logical},null,1)+'\n');
console.log(packages.length,'files,',Object.keys(logical).length,'meshes');

