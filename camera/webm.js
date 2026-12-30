/* Streaming WebM cluster cutter. No transcoding. */
(function(root){
const ID={EBML:0x1a45dfa3,SEG:0x18538067,INFO:0x1549a966,TRACKS:0x1654ae6b,CLUSTER:0x1f43b675,TC:0xe7,SIMPLE:0xa3,GROUP:0xa0,BLOCK:0xa1,REF:0xfb,ENTRY:0xae,NUMBER:0xd7,TYPE:0x83,SCALE:0x2ad7b1,DURATION:0x4489};
const levels=new Set([ID.CLUSTER,ID.INFO,ID.TRACKS,0x114d9b74,0x1c53bb6b,0x1254c367,0x1941a469,0x1043a770]);
function join(arr){let out=new Uint8Array(arr.reduce((s,a)=>s+a.length,0)),p=0;for(let a of arr){out.set(a,p);p+=a.length}return out}
function vint(b,p,keep=false){if(p>=b.length)return null;let x=b[p],mask=128,n=1;while(mask&&!(x&mask)){mask>>=1;n++}if(!mask||n>8)throw Error('Nieprawidłowy EBML VINT');if(p+n>b.length)return null;let v=BigInt(keep?x:x&(mask-1));for(let i=1;i<n;i++)v=(v<<8n)|BigInt(b[p+i]);let unknown=!keep&&v===(1n<<BigInt(7*n))-1n;return {n,v:unknown?null:Number(v)}}
function head(b,p=0){let a=vint(b,p,true);if(!a)return null;let s=vint(b,p+a.n);if(!s)return null;return {id:a.v,h:a.n+s.n,len:s.v}}
function num(b){let v=0;for(let x of b)v=v*256+x;return v}
function int(v){let a=[];do{a.unshift(v%256);v=Math.floor(v/256)}while(v);return Uint8Array.from(a)}
function sz(v){for(let n=1;n<=8;n++){if(BigInt(v)<(1n<<BigInt(7*n))-1n){let a=new Uint8Array(n),z=BigInt(v)|(1n<<BigInt(7*n));for(let i=n-1;i>=0;i--){a[i]=Number(z&255n);z>>=8n}return a}}throw Error('Rozmiar WebM')}
function el(id,data){return join([int(id),sz(data.length),data])}
function children(b){let out=[],p=0;while(p<b.length){let h=head(b,p);if(!h||h.len===null||p+h.h+h.len>b.length)throw Error('Niekompletny element WebM');out.push({id:h.id,data:b.slice(p+h.h,p+h.h+h.len)});p+=h.h+h.len}return out}
function block(b){let t=vint(b,0);if(!t||b.length<t.n+3)return null;let r=(b[t.n]<<8)|b[t.n+1];if(r>=32768)r-=65536;return {track:t.v,rel:r,key:!!(b[t.n+2]&128)}}
class Cutter {
 constructor(onCluster){this.buf=new Uint8Array(0);this.header=null;this.info=null;this.tracks=null;this.scale=1000000;this.videoTrack=1;this.cluster=null;this.onCluster=onCluster;this.inSegment=false}
 feed(a){this.buf=join([this.buf,new Uint8Array(a)]);this.parse()}
 parse(final=false){let p=0,b=this.buf;while(p<b.length){let h=head(b,p);if(!h)break;
 if(this.cluster){let c=this.cluster;if(c.remaining===0||(c.remaining===null&&levels.has(h.id))){this.closeCluster();continue}
 if(h.len===null)throw Error('Nieobsługiwany element w klastrze');let total=h.h+h.len;if(c.remaining!==null&&total>c.remaining)throw Error('Uszkodzony klaster');if(p+total>b.length)break;
 this.addChild(h.id,b.slice(p+h.h,p+total));if(c.remaining!==null)c.remaining-=total;p+=total;if(c.remaining===0)this.closeCluster();continue}
 if(h.id===ID.SEG){this.inSegment=true;p+=h.h;continue}
 if(h.id===ID.CLUSTER&&this.inSegment){this.cluster={remaining:h.len,tc:null,blocks:[],firstVideo:null,maxRel:0};p+=h.h;continue}
 if(h.len===null)throw Error('Nieobsługiwany element WebM');if(p+h.h+h.len>b.length)break;
 let data=b.slice(p+h.h,p+h.h+h.len);
 if(h.id===ID.EBML)this.header=el(h.id,data);
 if(h.id===ID.INFO){this.info=data;for(let c of children(data))if(c.id===ID.SCALE)this.scale=num(c.data)}
 if(h.id===ID.TRACKS){this.tracks=el(h.id,data);for(let t of children(data).filter(x=>x.id===ID.ENTRY)){let a=children(t.data),kind=a.find(x=>x.id===ID.TYPE),n=a.find(x=>x.id===ID.NUMBER);if(kind&&n&&num(kind.data)===1)this.videoTrack=num(n.data)}}
 p+=h.h+h.len;
 }this.buf=b.slice(p);if(final&&this.cluster)this.closeCluster();if(this.buf.length>80*1024*1024)throw Error('Zbyt duży element WebM')}
 addChild(id,data){let c=this.cluster;if(id===ID.TC){c.tc=num(data);return}if([0xa7,0xab,0xbf,0xec].includes(id))return;let bi=null;if(id===ID.SIMPLE)bi=block(data);if(id===ID.GROUP){let g=children(data);let v=g.find(x=>x.id===ID.BLOCK);if(v){bi=block(v.data);if(bi)bi.key=!g.some(x=>x.id===ID.REF)}}
 if(bi){c.maxRel=Math.max(c.maxRel,bi.rel);if(bi.track===this.videoTrack&&c.firstVideo===null)c.firstVideo=bi.key}
 c.blocks.push(el(id,data))}
 closeCluster(){let c=this.cluster;this.cluster=null;if(c.tc===null||!c.blocks.length)return;c.start=c.tc*this.scale/1e6;c.end=(c.tc+c.maxRel)*this.scale/1e6;c.key=c.firstVideo===true;this.onCluster(c)}
 finish(){this.parse(true)}
 make(cs){if(!this.header||!this.tracks||!cs.length||!cs[0].key)throw Error('Brak nagłówka lub klatki kluczowej');const base=cs[0].tc;let dur=new Uint8Array(8);new DataView(dur.buffer).setFloat64(0,Math.max(1,(cs[cs.length-1].end-cs[0].start)*1e6/this.scale+33),false);let info=el(ID.INFO,join([el(ID.SCALE,int(this.scale)),el(ID.DURATION,dur),el(0x4d80,new TextEncoder().encode('LIVE TV OS')),el(0x5741,new TextEncoder().encode('LIVE TV OS'))]));let seg=Uint8Array.from([0x18,0x53,0x80,0x67,1,255,255,255,255,255,255,255]);let parts=[this.header,seg,info,this.tracks];for(let c of cs)parts.push(el(ID.CLUSTER,join([el(ID.TC,int(c.tc-base)),...c.blocks])));return new Blob(parts,{type:'video/webm'})}
}
root.WebMCutter=Cutter;if(typeof module!=='undefined')module.exports=Cutter;
})(globalThis);
