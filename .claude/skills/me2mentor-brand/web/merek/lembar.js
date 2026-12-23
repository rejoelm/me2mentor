/* Me2Mentor: lembar dari bawah. Pakai: var l = Me2Lembar(document.querySelector("dialog.lembar")); l.buka(); l.tutup();
   Mengikuti jari satu banding satu, meneruskan kecepatan lemparan, bisa ditangkap di tengah jalan, dan menghormati pengaturan gerak. */
(function(){
"use strict";
window.Me2Lembar=function(d){
  var g=d.querySelector(".pegangan"),y=0,v=0,tuju=0,raf=0,redam=1,resp=.38,seret=null,geser=false,diam=matchMedia("(prefers-reduced-motion: reduce)");
  function tinggi(){return d.offsetHeight-64}
  function gambar(){d.style.transform="translateY("+y.toFixed(2)+"px)";d.style.setProperty("--redup",Math.max(0,Math.min(1,1-y/tinggi())).toFixed(3))}
  function selesai(){y=tuju;v=0;raf=0;gambar();if(tuju>0&&d.open)d.close()}
  function jalan(){
    var t=performance.now();
    raf=requestAnimationFrame(function f(n){
      var dt=Math.min((n-t)/1000,.032),w=2*Math.PI/resp;t=n;
      for(var i=0;i<4;i++){v+=(-w*w*(y-tuju)-2*redam*w*v)*dt/4;y+=v*dt/4}
      if(tuju>0&&y>=tuju||Math.abs(y-tuju)<.4&&Math.abs(v)<6)return selesai();
      gambar();raf=requestAnimationFrame(f);
    });
  }
  function ke(t,v0,lempar){tuju=t;cancelAnimationFrame(raf);raf=0;if(diam.matches)return selesai();v=v0||0;redam=lempar?.8:1;resp=lempar?.3:.38;jalan()}
  function karet(o){return o*165/(300+.55*Math.abs(o))}
  function buka(){if(!d.open){d.showModal();y=tinggi();v=0;gambar()}ke(0,v)}
  function tutup(v0){if(d.open)ke(tinggi(),typeof v0==="number"?v0:v,typeof v0==="number")}
  d.addEventListener("cancel",function(e){e.preventDefault();tutup()});
  d.addEventListener("click",function(e){if(e.target===d&&(e.clientY<d.getBoundingClientRect().top||e.clientX<d.getBoundingClientRect().left||e.clientX>d.getBoundingClientRect().right))tutup()});
  d.querySelectorAll("[data-tutup]").forEach(function(b){b.addEventListener("click",function(){tutup()})});
  if(g){
    g.addEventListener("pointerdown",function(e){g.setPointerCapture(e.pointerId);cancelAnimationFrame(raf);raf=0;geser=false;seret={a:e.clientY-y,y0:e.clientY,r:[[e.timeStamp,e.clientY]]}});
    g.addEventListener("pointermove",function(e){if(!seret)return;var p=e.clientY-seret.a;if(Math.abs(e.clientY-seret.y0)>4)geser=true;y=p<0?karet(p):p;seret.r.push([e.timeStamp,e.clientY]);if(seret.r.length>6)seret.r.shift();gambar()});
    var lepas=function(){if(!seret)return;var r=seret.r,a=r[0],c=r[r.length-1];seret=null;if(!geser)return ke(tuju,0);var k=c[0]>a[0]?(c[1]-a[1])/(c[0]-a[0])*1000:0;if(y+k/1000*99>tinggi()/2)tutup(k);else ke(0,k,Math.abs(k)>150)};
    g.addEventListener("pointerup",lepas);g.addEventListener("pointercancel",lepas);
    g.addEventListener("click",function(){if(geser){geser=false;return}tutup()});
  }
  return{buka:buka,tutup:function(){tutup()}};
};
})();
