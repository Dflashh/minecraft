const assert=require('node:assert/strict'), fs=require('node:fs'),vm=require('node:vm');
const {items,recipes}=vm.runInNewContext(fs.readFileSync(__dirname+'/data.js','utf8')+'DB')
const set=new Map(recipes.map(r=>[r[0],r]))
assert.equal(set.size,2107);assert.equal(recipes.length,set.size)
assert.equal(recipes.filter(r=>r[1]==='brewing').length,292)
const ids=new Set();
for(const [id,type,out,n,grid,note,extra] of recipes){
 assert.ok(grid.length<=9&&grid.some(Boolean)&&n>0,id);
 for(const x of [out,...grid,...extra].flat().filter(Boolean)){
  assert.ok(items[x]?.[0]&&items[x]?.[1]&&items[x][2]>=0&&items[x][2]<1409,id+' '+x)
  ids.add(x)
 }
}
assert.equal(set.get('torch')[3],4)
assert.ok(set.get('chest')[4][0].includes('spruce_planks'))
assert.equal(set.get('diamond_pickaxe')[4].filter(x=>x==='stick').length,2)
assert.equal(set.get('brewing/potion_awkward_ice_ball')[2],'potion$freezing')
assert.equal(set.get('netherite_pickaxe_smithing')[4][1],'diamond_pickaxe')
assert.ok(set.get('tipped_arrow')[4][4].includes('lingering_potion$poison'))
console.log(recipes.length+' recipes, '+ids.size+' linked items')
