const fs=require('node:fs');
const path=require('node:path');
const kit=process.env.INKY_HOME;
if(!kit)throw Error('请将 INKY_HOME 环境变量设为 Windows 版 Inky 的安装目录。');
function webRuntime(){
 const data=fs.readFileSync(path.join(kit,'resources/app.asar'));
 const tree=JSON.parse(data.toString('utf8',16,16+data.readUInt32LE(12)));
 const files=tree.files.node_modules.files.inkjs.files;
 function read(file){
  const start=8+data.readUInt32LE(4)+Number(file.offset);
  return data.toString('utf8',start,start+file.size);
 }
 const license=read(files['LICENSE.md']);
 if(!license.includes('MIT License'))throw Error('请先检查 inkjs 许可证');
 const script=read(files.dist.files['ink.js']).replace(/\/\/# sourceMappingURL=.*/,'');
 return '/*\n'+license+'\n*/\n'+script;
}
const os=require('node:os');
const {execFileSync}=require('node:child_process');
const inklecate=path.join(kit,'resources/app.asar.unpacked/main-process/ink/inkjs-compatible/inklecate_win.exe');
const json=path.join(os.tmpdir(),'wedding-story-'+process.pid+'.json');
try{
 execFileSync(inklecate,['-o',json,path.join(__dirname,'婚礼.ink')],{windowsHide:true,stdio:'inherit'});
 const data=JSON.parse(fs.readFileSync(json,'utf8').replace(/^\uFEFF/,''));
 const model=JSON.stringify(data).replace(/</g,'\\u003c');
 const template=fs.readFileSync(path.join(__dirname,'阅读器.html'),'utf8');
 const game=template.replace('<!-- INK_RUNTIME -->',()=>webRuntime()).replace('<!-- INK_STORY -->',()=>model);
 if (!game.includes('inkVersion')||!game.includes('inkjs contributors'))throw Error('未能嵌入剧情或运行库');
 fs.writeFileSync(path.join(__dirname,'..','妈，先别吃蒜.html'),game,'utf8');
 console.log('已生成第二版，正文和运行库均已内嵌。');
}finally{
 if(fs.existsSync(json))fs.unlinkSync(json);
}
