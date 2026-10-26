const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
(async()=>{
 const svg=fs.readFileSync(path.join(__dirname,'assets/logo.svg'));
 const images=await Promise.all([16,24,32,48,64,128,256].map(async size=>({size,png:await sharp(svg).resize(size,size).png().toBuffer()})));
 const header=Buffer.alloc(6+images.length*16);header.writeUInt16LE(1,2);header.writeUInt16LE(images.length,4);let offset=header.length;
 images.forEach(({size,png},i)=>{const at=6+i*16;header[at]=size===256?0:size;header[at+1]=size===256?0:size;header.writeUInt16LE(1,at+4);header.writeUInt16LE(32,at+6);header.writeUInt32LE(png.length,at+8);header.writeUInt32LE(offset,at+12);offset+=png.length;});
 fs.writeFileSync(path.join(__dirname,'assets/icon.ico'),Buffer.concat([header,...images.map(i=>i.png)]));
 await sharp(svg).resize(512,512).png().toFile(path.join(__dirname,'assets/icon.png'));
 const logo=svg.toString().replace(/<svg[^>]*>/,'<svg x="22" y="56" width="120" height="120" viewBox="0 0 1024 1024">');
 const sidebar=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="164" height="314"><rect width="164" height="314" fill="#eef3fa"/>${logo}<text x="82" y="207" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="14" fill="#1d3c69">Öğretmen</text><text x="82" y="227" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="14" fill="#1d3c69">Asistanı</text><path d="M30 255H134" stroke="#e6ae42" stroke-width="3"/><text x="82" y="280" text-anchor="middle" font-family="Arial" font-size="10" fill="#526581">Windows sürümü</text></svg>`);
 const {data,info}=await sharp(sidebar).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const stride=Math.ceil(info.width*3/4)*4,pixels=Buffer.alloc(stride*info.height),bmp=Buffer.alloc(54);
 bmp.write('BM');bmp.writeUInt32LE(54+pixels.length,2);bmp.writeUInt32LE(54,10);bmp.writeUInt32LE(40,14);bmp.writeInt32LE(info.width,18);bmp.writeInt32LE(info.height,22);bmp.writeUInt16LE(1,26);bmp.writeUInt16LE(24,28);bmp.writeUInt32LE(pixels.length,34);
 for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){const a=(y*info.width+x)*3,b=(info.height-y-1)*stride+x*3;pixels[b]=data[a+2];pixels[b+1]=data[a+1];pixels[b+2]=data[a];}
 fs.writeFileSync(path.join(__dirname,'assets/installer-sidebar.bmp'),Buffer.concat([bmp,pixels]));
 console.log('Original SVG → Windows ICO + PNG');
})().catch(e=>{console.error(e.message);process.exitCode=1;});
