// Source rectangles measured on the original Qabas lab illustrations.
let serial=0; // The inline player and its full-screen copy coexist in one document.
export function plate(file,x,y,w,h,crop,label){
 const href=new URL('../labs/'+file+'.webp',import.meta.url).href;
 const [left,top,width,height,aw=1536,ah=1024]=crop;
 // Paint only the crop so the guide measures the visible rectangle.
 const id='qvl-art-'+(++serial);
 return '<defs><pattern id="'+id+'" width="1" height="1" viewBox="'+[left,top,width,height].join(' ')+'" preserveAspectRatio="xMidYMid slice">'+
  '<image width="'+aw+'" height="'+ah+'" href="'+href+'"/></pattern></defs>'+
  '<rect role="img" aria-label="'+label+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="7" fill="url(#'+id+')"/>';
}
export const systemPlate=(n,x,y,h)=>plate('anatomy/systems',x,y,h*3/8,h,[384*n,0,384,1024],['الهضم','التنفس','الدوران','الإخراج'][n]);
export function planet(name,x,y,w,h,radius=0){
 const href=new URL('../labs/planet-photos/'+name+'.webp',import.meta.url).href;
 const mask=radius?'style="clip-path:circle('+radius+'px at center) fill-box" ':'';
 return '<image '+mask+'x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMid meet" href="'+href+'"/>';
}
