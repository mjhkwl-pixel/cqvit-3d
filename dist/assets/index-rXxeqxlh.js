(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const o of s)if(o.type==="childList")for(const r of o.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&n(r)}).observe(document,{childList:!0,subtree:!0});function e(s){const o={};return s.integrity&&(o.integrity=s.integrity),s.referrerPolicy&&(o.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?o.credentials="include":s.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function n(s){if(s.ep)return;s.ep=!0;const o=e(s);fetch(s.href,o)}})();class kc{outer;campus;originElevASL;constructor(t,e){this.outer=t,this.campus=e,this.originElevASL=e.meta.originElevASL}sampleGrid(t,e,n){const{nx:s,nz:o,xMin:r,xMax:a,zMin:c,zMax:l}=t.meta,h=Math.max(0,Math.min(1,(e-r)/(a-r)))*(s-1),u=Math.max(0,Math.min(1,(n-c)/(l-c)))*(o-1),d=Math.min(s-2,Math.floor(h)),f=Math.min(o-2,Math.floor(u)),x=h-d,m=u-f,g=t.data,p=f*s+d;return g[p]*(1-x)*(1-m)+g[p+1]*x*(1-m)+g[p+s]*(1-x)*m+g[p+s+1]*x*m}getHeight(t,e){const n=this.campus.meta;return t>=n.xMin&&t<=n.xMax&&e>=n.zMin&&e<=n.zMax?this.sampleGrid(this.campus,t,e):this.sampleGrid(this.outer,t,e)}getOuterHeight(t,e){return this.sampleGrid(this.outer,t,e)}getCampusHeight(t,e){return this.sampleGrid(this.campus,t,e)}getNormal(t,e,n=1.5){const s=this.getHeight(t-n,e),o=this.getHeight(t+n,e),r=this.getHeight(t,e-n),a=this.getHeight(t,e+n),c=s-o,l=2*n,h=r-a,u=Math.hypot(c,l,h)||1;return[c/u,l/u,h/u]}}async function Hc(){const[i,t,e,n,s,o]=await Promise.all([fetch("./data/dem_outer.json").then(a=>a.json()),fetch("./data/dem_campus.json").then(a=>a.json()),fetch("./data/dem_outer.bin").then(a=>a.arrayBuffer()),fetch("./data/dem_campus.bin").then(a=>a.arrayBuffer()),fetch("./data/sat_bounds.json").then(a=>a.json()),fetch("./data/roads_osm.json").then(a=>a.json())]);return{heightfield:new kc({meta:i,data:new Float32Array(e)},{meta:t,data:new Float32Array(n)}),satBounds:s,osmRoads:o}}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const la="172",Gc=0,Da=1,Vc=2,Vl=1,Wl=2,On=3,ni=0,Qe=1,we=2,Hn=0,qi=1,xr=2,Ia=3,La=4,Wc=5,mi=100,Xc=101,Yc=102,qc=103,Zc=104,$c=200,Kc=201,Jc=202,jc=203,vr=204,_r=205,Qc=206,th=207,eh=208,nh=209,ih=210,sh=211,oh=212,rh=213,ah=214,Mr=0,Sr=1,wr=2,Ji=3,yr=4,br=5,Tr=6,Er=7,Xl=0,lh=1,ch=2,Qn=0,Yl=1,ql=2,Zl=3,ca=4,hh=5,$l=6,Kl=7,Jl=300,ji=301,Qi=302,Ar=303,Rr=304,Po=306,Pn=1e3,Bn=1001,Cr=1002,ln=1003,uh=1004,Bs=1005,Rn=1006,Fo=1007,xi=1008,Xn=1009,jl=1010,Ql=1011,ys=1012,ha=1013,_i=1014,Cn=1015,Gn=1016,ua=1017,da=1018,ts=1020,tc=35902,ec=1021,nc=1022,_n=1023,ic=1024,sc=1025,Zi=1026,es=1027,fa=1028,pa=1029,oc=1030,ma=1031,ga=1033,_o=33776,Mo=33777,So=33778,wo=33779,Pr=35840,Dr=35841,Ir=35842,Lr=35843,Ur=36196,Nr=37492,Fr=37496,Or=37808,zr=37809,Br=37810,kr=37811,Hr=37812,Gr=37813,Vr=37814,Wr=37815,Xr=37816,Yr=37817,qr=37818,Zr=37819,$r=37820,Kr=37821,yo=36492,Jr=36494,jr=36495,rc=36283,Qr=36284,ta=36285,ea=36286,dh=3200,fh=3201,ac=0,ph=1,zn="",te="srgb",ns="srgb-linear",Eo="linear",Me="srgb",Ti=7680,Ua=519,mh=512,gh=513,xh=514,lc=515,vh=516,_h=517,Mh=518,Sh=519,Na=35044,Fa="300 es",kn=2e3,Ao=2001;class os{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const s=this._listeners[t];if(s!==void 0){const o=s.indexOf(e);o!==-1&&s.splice(o,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const n=this._listeners[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let o=0,r=s.length;o<r;o++)s[o].call(this,t);t.target=null}}}const Xe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Oa=1234567;const _s=Math.PI/180,bs=180/Math.PI;function Si(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Xe[i&255]+Xe[i>>8&255]+Xe[i>>16&255]+Xe[i>>24&255]+"-"+Xe[t&255]+Xe[t>>8&255]+"-"+Xe[t>>16&15|64]+Xe[t>>24&255]+"-"+Xe[e&63|128]+Xe[e>>8&255]+"-"+Xe[e>>16&255]+Xe[e>>24&255]+Xe[n&255]+Xe[n>>8&255]+Xe[n>>16&255]+Xe[n>>24&255]).toLowerCase()}function le(i,t,e){return Math.max(t,Math.min(e,i))}function xa(i,t){return(i%t+t)%t}function wh(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function yh(i,t,e){return i!==t?(e-i)/(t-i):0}function Ms(i,t,e){return(1-e)*i+e*t}function bh(i,t,e,n){return Ms(i,t,1-Math.exp(-e*n))}function Th(i,t=1){return t-Math.abs(xa(i,t*2)-t)}function Eh(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function Ah(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function Rh(i,t){return i+Math.floor(Math.random()*(t-i+1))}function Ch(i,t){return i+Math.random()*(t-i)}function Ph(i){return i*(.5-Math.random())}function Dh(i){i!==void 0&&(Oa=i);let t=Oa+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Ih(i){return i*_s}function Lh(i){return i*bs}function Uh(i){return(i&i-1)===0&&i!==0}function Nh(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Fh(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Oh(i,t,e,n,s){const o=Math.cos,r=Math.sin,a=o(e/2),c=r(e/2),l=o((t+n)/2),h=r((t+n)/2),u=o((t-n)/2),d=r((t-n)/2),f=o((n-t)/2),x=r((n-t)/2);switch(s){case"XYX":i.set(a*h,c*u,c*d,a*l);break;case"YZY":i.set(c*d,a*h,c*u,a*l);break;case"ZXZ":i.set(c*u,c*d,a*h,a*l);break;case"XZX":i.set(a*h,c*x,c*f,a*l);break;case"YXY":i.set(c*f,a*h,c*x,a*l);break;case"ZYZ":i.set(c*x,c*f,a*h,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Gi(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Je(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const qe={DEG2RAD:_s,RAD2DEG:bs,generateUUID:Si,clamp:le,euclideanModulo:xa,mapLinear:wh,inverseLerp:yh,lerp:Ms,damp:bh,pingpong:Th,smoothstep:Eh,smootherstep:Ah,randInt:Rh,randFloat:Ch,randFloatSpread:Ph,seededRandom:Dh,degToRad:Ih,radToDeg:Lh,isPowerOfTwo:Uh,ceilPowerOfTwo:Nh,floorPowerOfTwo:Fh,setQuaternionFromProperEuler:Oh,normalize:Je,denormalize:Gi};class xt{constructor(t=0,e=0){xt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=le(this.x,t.x,e.x),this.y=le(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=le(this.x,t,e),this.y=le(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(le(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(le(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),o=this.x-t.x,r=this.y-t.y;return this.x=o*n-r*s+t.x,this.y=o*s+r*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class re{constructor(t,e,n,s,o,r,a,c,l){re.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,o,r,a,c,l)}set(t,e,n,s,o,r,a,c,l){const h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=o,h[5]=c,h[6]=n,h[7]=r,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,o=this.elements,r=n[0],a=n[3],c=n[6],l=n[1],h=n[4],u=n[7],d=n[2],f=n[5],x=n[8],m=s[0],g=s[3],p=s[6],y=s[1],S=s[4],M=s[7],_=s[2],b=s[5],E=s[8];return o[0]=r*m+a*y+c*_,o[3]=r*g+a*S+c*b,o[6]=r*p+a*M+c*E,o[1]=l*m+h*y+u*_,o[4]=l*g+h*S+u*b,o[7]=l*p+h*M+u*E,o[2]=d*m+f*y+x*_,o[5]=d*g+f*S+x*b,o[8]=d*p+f*M+x*E,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],o=t[3],r=t[4],a=t[5],c=t[6],l=t[7],h=t[8];return e*r*h-e*a*l-n*o*h+n*a*c+s*o*l-s*r*c}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],o=t[3],r=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=h*r-a*l,d=a*c-h*o,f=l*o-r*c,x=e*u+n*d+s*f;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);const m=1/x;return t[0]=u*m,t[1]=(s*l-h*n)*m,t[2]=(a*n-s*r)*m,t[3]=d*m,t[4]=(h*e-s*c)*m,t[5]=(s*o-a*e)*m,t[6]=f*m,t[7]=(n*c-l*e)*m,t[8]=(r*e-n*o)*m,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,o,r,a){const c=Math.cos(o),l=Math.sin(o);return this.set(n*c,n*l,-n*(c*r+l*a)+r+t,-s*l,s*c,-s*(-l*r+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Oo.makeScale(t,e)),this}rotate(t){return this.premultiply(Oo.makeRotation(-t)),this}translate(t,e){return this.premultiply(Oo.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Oo=new re;function cc(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Ts(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function zh(){const i=Ts("canvas");return i.style.display="block",i}const za={};function Vi(i){i in za||(za[i]=!0,console.warn(i))}function Bh(i,t,e){return new Promise(function(n,s){function o(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(o,e);break;default:n()}}setTimeout(o,e)})}function kh(i){const t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Hh(i){const t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const Ba=new re().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ka=new re().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Gh(){const i={enabled:!0,workingColorSpace:ns,spaces:{},convert:function(s,o,r){return this.enabled===!1||o===r||!o||!r||(this.spaces[o].transfer===Me&&(s.r=Vn(s.r),s.g=Vn(s.g),s.b=Vn(s.b)),this.spaces[o].primaries!==this.spaces[r].primaries&&(s.applyMatrix3(this.spaces[o].toXYZ),s.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===Me&&(s.r=$i(s.r),s.g=$i(s.g),s.b=$i(s.b))),s},fromWorkingColorSpace:function(s,o){return this.convert(s,this.workingColorSpace,o)},toWorkingColorSpace:function(s,o){return this.convert(s,o,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===zn?Eo:this.spaces[s].transfer},getLuminanceCoefficients:function(s,o=this.workingColorSpace){return s.fromArray(this.spaces[o].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,o,r){return s.copy(this.spaces[o].toXYZ).multiply(this.spaces[r].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[ns]:{primaries:t,whitePoint:n,transfer:Eo,toXYZ:Ba,fromXYZ:ka,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:te},outputColorSpaceConfig:{drawingBufferColorSpace:te}},[te]:{primaries:t,whitePoint:n,transfer:Me,toXYZ:Ba,fromXYZ:ka,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:te}}}),i}const ue=Gh();function Vn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function $i(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let Ei;class Vh{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Ei===void 0&&(Ei=Ts("canvas")),Ei.width=t.width,Ei.height=t.height;const n=Ei.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Ei}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Ts("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),o=s.data;for(let r=0;r<o.length;r++)o[r]=Vn(o[r]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Vn(e[n]/255)*255):e[n]=Vn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Wh=0;class hc{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Wh++}),this.uuid=Si(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let o;if(Array.isArray(s)){o=[];for(let r=0,a=s.length;r<a;r++)s[r].isDataTexture?o.push(zo(s[r].image)):o.push(zo(s[r]))}else o=zo(s);n.url=o}return e||(t.images[this.uuid]=n),n}}function zo(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Vh.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Xh=0;class Ve extends os{constructor(t=Ve.DEFAULT_IMAGE,e=Ve.DEFAULT_MAPPING,n=Bn,s=Bn,o=Rn,r=xi,a=_n,c=Xn,l=Ve.DEFAULT_ANISOTROPY,h=zn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Xh++}),this.uuid=Si(),this.name="",this.source=new hc(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=o,this.minFilter=r,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new xt(0,0),this.repeat=new xt(1,1),this.center=new xt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new re,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Jl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Pn:t.x=t.x-Math.floor(t.x);break;case Bn:t.x=t.x<0?0:1;break;case Cr:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Pn:t.y=t.y-Math.floor(t.y);break;case Bn:t.y=t.y<0?0:1;break;case Cr:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Ve.DEFAULT_IMAGE=null;Ve.DEFAULT_MAPPING=Jl;Ve.DEFAULT_ANISOTROPY=1;class Re{constructor(t=0,e=0,n=0,s=1){Re.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,o=this.w,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s+r[12]*o,this.y=r[1]*e+r[5]*n+r[9]*s+r[13]*o,this.z=r[2]*e+r[6]*n+r[10]*s+r[14]*o,this.w=r[3]*e+r[7]*n+r[11]*s+r[15]*o,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,o;const c=t.elements,l=c[0],h=c[4],u=c[8],d=c[1],f=c[5],x=c[9],m=c[2],g=c[6],p=c[10];if(Math.abs(h-d)<.01&&Math.abs(u-m)<.01&&Math.abs(x-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+m)<.1&&Math.abs(x+g)<.1&&Math.abs(l+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const S=(l+1)/2,M=(f+1)/2,_=(p+1)/2,b=(h+d)/4,E=(u+m)/4,R=(x+g)/4;return S>M&&S>_?S<.01?(n=0,s=.707106781,o=.707106781):(n=Math.sqrt(S),s=b/n,o=E/n):M>_?M<.01?(n=.707106781,s=0,o=.707106781):(s=Math.sqrt(M),n=b/s,o=R/s):_<.01?(n=.707106781,s=.707106781,o=0):(o=Math.sqrt(_),n=E/o,s=R/o),this.set(n,s,o,e),this}let y=Math.sqrt((g-x)*(g-x)+(u-m)*(u-m)+(d-h)*(d-h));return Math.abs(y)<.001&&(y=1),this.x=(g-x)/y,this.y=(u-m)/y,this.z=(d-h)/y,this.w=Math.acos((l+f+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=le(this.x,t.x,e.x),this.y=le(this.y,t.y,e.y),this.z=le(this.z,t.z,e.z),this.w=le(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=le(this.x,t,e),this.y=le(this.y,t,e),this.z=le(this.z,t,e),this.w=le(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(le(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Yh extends os{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new Re(0,0,t,e),this.scissorTest=!1,this.viewport=new Re(0,0,t,e);const s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Rn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const o=new Ve(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);o.flipY=!1,o.generateMipmaps=n.generateMipmaps,o.internalFormat=n.internalFormat,this.textures=[];const r=n.count;for(let a=0;a<r;a++)this.textures[a]=o.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,o=this.textures.length;s<o;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,s=t.textures.length;n<s;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0,this.textures[n].renderTarget=this;const e=Object.assign({},t.texture.image);return this.texture.source=new hc(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Mn extends Yh{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class uc extends Ve{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=ln,this.minFilter=ln,this.wrapR=Bn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class qh extends Ve{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=ln,this.minFilter=ln,this.wrapR=Bn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Us{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,o,r,a){let c=n[s+0],l=n[s+1],h=n[s+2],u=n[s+3];const d=o[r+0],f=o[r+1],x=o[r+2],m=o[r+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u;return}if(a===1){t[e+0]=d,t[e+1]=f,t[e+2]=x,t[e+3]=m;return}if(u!==m||c!==d||l!==f||h!==x){let g=1-a;const p=c*d+l*f+h*x+u*m,y=p>=0?1:-1,S=1-p*p;if(S>Number.EPSILON){const _=Math.sqrt(S),b=Math.atan2(_,p*y);g=Math.sin(g*b)/_,a=Math.sin(a*b)/_}const M=a*y;if(c=c*g+d*M,l=l*g+f*M,h=h*g+x*M,u=u*g+m*M,g===1-a){const _=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=_,l*=_,h*=_,u*=_}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,o,r){const a=n[s],c=n[s+1],l=n[s+2],h=n[s+3],u=o[r],d=o[r+1],f=o[r+2],x=o[r+3];return t[e]=a*x+h*u+c*f-l*d,t[e+1]=c*x+h*d+l*u-a*f,t[e+2]=l*x+h*f+a*d-c*u,t[e+3]=h*x-a*u-c*d-l*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,o=t._z,r=t._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(s/2),u=a(o/2),d=c(n/2),f=c(s/2),x=c(o/2);switch(r){case"XYZ":this._x=d*h*u+l*f*x,this._y=l*f*u-d*h*x,this._z=l*h*x+d*f*u,this._w=l*h*u-d*f*x;break;case"YXZ":this._x=d*h*u+l*f*x,this._y=l*f*u-d*h*x,this._z=l*h*x-d*f*u,this._w=l*h*u+d*f*x;break;case"ZXY":this._x=d*h*u-l*f*x,this._y=l*f*u+d*h*x,this._z=l*h*x+d*f*u,this._w=l*h*u-d*f*x;break;case"ZYX":this._x=d*h*u-l*f*x,this._y=l*f*u+d*h*x,this._z=l*h*x-d*f*u,this._w=l*h*u+d*f*x;break;case"YZX":this._x=d*h*u+l*f*x,this._y=l*f*u+d*h*x,this._z=l*h*x-d*f*u,this._w=l*h*u-d*f*x;break;case"XZY":this._x=d*h*u-l*f*x,this._y=l*f*u-d*h*x,this._z=l*h*x+d*f*u,this._w=l*h*u+d*f*x;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],o=e[8],r=e[1],a=e[5],c=e[9],l=e[2],h=e[6],u=e[10],d=n+a+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-c)*f,this._y=(o-l)*f,this._z=(r-s)*f}else if(n>a&&n>u){const f=2*Math.sqrt(1+n-a-u);this._w=(h-c)/f,this._x=.25*f,this._y=(s+r)/f,this._z=(o+l)/f}else if(a>u){const f=2*Math.sqrt(1+a-n-u);this._w=(o-l)/f,this._x=(s+r)/f,this._y=.25*f,this._z=(c+h)/f}else{const f=2*Math.sqrt(1+u-n-a);this._w=(r-s)/f,this._x=(o+l)/f,this._y=(c+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(le(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,o=t._z,r=t._w,a=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+r*a+s*l-o*c,this._y=s*h+r*c+o*a-n*l,this._z=o*h+r*l+n*c-s*a,this._w=r*h-n*a-s*c-o*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,s=this._y,o=this._z,r=this._w;let a=r*t._w+n*t._x+s*t._y+o*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=r,this._x=n,this._y=s,this._z=o,this;const c=1-a*a;if(c<=Number.EPSILON){const f=1-e;return this._w=f*r+e*this._w,this._x=f*n+e*this._x,this._y=f*s+e*this._y,this._z=f*o+e*this._z,this.normalize(),this}const l=Math.sqrt(c),h=Math.atan2(l,a),u=Math.sin((1-e)*h)/l,d=Math.sin(e*h)/l;return this._w=r*u+this._w*d,this._x=n*u+this._x*d,this._y=s*u+this._y*d,this._z=o*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),o=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),o*Math.sin(e),o*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class V{constructor(t=0,e=0,n=0){V.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Ha.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Ha.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,o=t.elements;return this.x=o[0]*e+o[3]*n+o[6]*s,this.y=o[1]*e+o[4]*n+o[7]*s,this.z=o[2]*e+o[5]*n+o[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,o=t.elements,r=1/(o[3]*e+o[7]*n+o[11]*s+o[15]);return this.x=(o[0]*e+o[4]*n+o[8]*s+o[12])*r,this.y=(o[1]*e+o[5]*n+o[9]*s+o[13])*r,this.z=(o[2]*e+o[6]*n+o[10]*s+o[14])*r,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,o=t.x,r=t.y,a=t.z,c=t.w,l=2*(r*s-a*n),h=2*(a*e-o*s),u=2*(o*n-r*e);return this.x=e+c*l+r*u-a*h,this.y=n+c*h+a*l-o*u,this.z=s+c*u+o*h-r*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s,this.y=o[1]*e+o[5]*n+o[9]*s,this.z=o[2]*e+o[6]*n+o[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=le(this.x,t.x,e.x),this.y=le(this.y,t.y,e.y),this.z=le(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=le(this.x,t,e),this.y=le(this.y,t,e),this.z=le(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(le(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,o=t.z,r=e.x,a=e.y,c=e.z;return this.x=s*c-o*a,this.y=o*r-n*c,this.z=n*a-s*r,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Bo.copy(this).projectOnVector(t),this.sub(Bo)}reflect(t){return this.sub(Bo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(le(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Bo=new V,Ha=new Us;class wi{constructor(t=new V(1/0,1/0,1/0),e=new V(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(mn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(mn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=mn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const o=n.getAttribute("position");if(e===!0&&o!==void 0&&t.isInstancedMesh!==!0)for(let r=0,a=o.count;r<a;r++)t.isMesh===!0?t.getVertexPosition(r,mn):mn.fromBufferAttribute(o,r),mn.applyMatrix4(t.matrixWorld),this.expandByPoint(mn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ks.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ks.copy(n.boundingBox)),ks.applyMatrix4(t.matrixWorld),this.union(ks)}const s=t.children;for(let o=0,r=s.length;o<r;o++)this.expandByObject(s[o],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,mn),mn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(us),Hs.subVectors(this.max,us),Ai.subVectors(t.a,us),Ri.subVectors(t.b,us),Ci.subVectors(t.c,us),Yn.subVectors(Ri,Ai),qn.subVectors(Ci,Ri),oi.subVectors(Ai,Ci);let e=[0,-Yn.z,Yn.y,0,-qn.z,qn.y,0,-oi.z,oi.y,Yn.z,0,-Yn.x,qn.z,0,-qn.x,oi.z,0,-oi.x,-Yn.y,Yn.x,0,-qn.y,qn.x,0,-oi.y,oi.x,0];return!ko(e,Ai,Ri,Ci,Hs)||(e=[1,0,0,0,1,0,0,0,1],!ko(e,Ai,Ri,Ci,Hs))?!1:(Gs.crossVectors(Yn,qn),e=[Gs.x,Gs.y,Gs.z],ko(e,Ai,Ri,Ci,Hs))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,mn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(mn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(In[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),In[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),In[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),In[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),In[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),In[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),In[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),In[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(In),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const In=[new V,new V,new V,new V,new V,new V,new V,new V],mn=new V,ks=new wi,Ai=new V,Ri=new V,Ci=new V,Yn=new V,qn=new V,oi=new V,us=new V,Hs=new V,Gs=new V,ri=new V;function ko(i,t,e,n,s){for(let o=0,r=i.length-3;o<=r;o+=3){ri.fromArray(i,o);const a=s.x*Math.abs(ri.x)+s.y*Math.abs(ri.y)+s.z*Math.abs(ri.z),c=t.dot(ri),l=e.dot(ri),h=n.dot(ri);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}const Zh=new wi,ds=new V,Ho=new V;class Ns{constructor(t=new V,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):Zh.setFromPoints(t).getCenter(n);let s=0;for(let o=0,r=t.length;o<r;o++)s=Math.max(s,n.distanceToSquared(t[o]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ds.subVectors(t,this.center);const e=ds.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(ds,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Ho.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ds.copy(t.center).add(Ho)),this.expandByPoint(ds.copy(t.center).sub(Ho))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Ln=new V,Go=new V,Vs=new V,Zn=new V,Vo=new V,Ws=new V,Wo=new V;class $h{constructor(t=new V,e=new V(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ln)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Ln.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ln.copy(this.origin).addScaledVector(this.direction,e),Ln.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Go.copy(t).add(e).multiplyScalar(.5),Vs.copy(e).sub(t).normalize(),Zn.copy(this.origin).sub(Go);const o=t.distanceTo(e)*.5,r=-this.direction.dot(Vs),a=Zn.dot(this.direction),c=-Zn.dot(Vs),l=Zn.lengthSq(),h=Math.abs(1-r*r);let u,d,f,x;if(h>0)if(u=r*c-a,d=r*a-c,x=o*h,u>=0)if(d>=-x)if(d<=x){const m=1/h;u*=m,d*=m,f=u*(u+r*d+2*a)+d*(r*u+d+2*c)+l}else d=o,u=Math.max(0,-(r*d+a)),f=-u*u+d*(d+2*c)+l;else d=-o,u=Math.max(0,-(r*d+a)),f=-u*u+d*(d+2*c)+l;else d<=-x?(u=Math.max(0,-(-r*o+a)),d=u>0?-o:Math.min(Math.max(-o,-c),o),f=-u*u+d*(d+2*c)+l):d<=x?(u=0,d=Math.min(Math.max(-o,-c),o),f=d*(d+2*c)+l):(u=Math.max(0,-(r*o+a)),d=u>0?o:Math.min(Math.max(-o,-c),o),f=-u*u+d*(d+2*c)+l);else d=r>0?-o:o,u=Math.max(0,-(r*d+a)),f=-u*u+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Go).addScaledVector(Vs,d),f}intersectSphere(t,e){Ln.subVectors(t.center,this.origin);const n=Ln.dot(this.direction),s=Ln.dot(Ln)-n*n,o=t.radius*t.radius;if(s>o)return null;const r=Math.sqrt(o-s),a=n-r,c=n+r;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,o,r,a,c;const l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return l>=0?(n=(t.min.x-d.x)*l,s=(t.max.x-d.x)*l):(n=(t.max.x-d.x)*l,s=(t.min.x-d.x)*l),h>=0?(o=(t.min.y-d.y)*h,r=(t.max.y-d.y)*h):(o=(t.max.y-d.y)*h,r=(t.min.y-d.y)*h),n>r||o>s||((o>n||isNaN(n))&&(n=o),(r<s||isNaN(s))&&(s=r),u>=0?(a=(t.min.z-d.z)*u,c=(t.max.z-d.z)*u):(a=(t.max.z-d.z)*u,c=(t.min.z-d.z)*u),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Ln)!==null}intersectTriangle(t,e,n,s,o){Vo.subVectors(e,t),Ws.subVectors(n,t),Wo.crossVectors(Vo,Ws);let r=this.direction.dot(Wo),a;if(r>0){if(s)return null;a=1}else if(r<0)a=-1,r=-r;else return null;Zn.subVectors(this.origin,t);const c=a*this.direction.dot(Ws.crossVectors(Zn,Ws));if(c<0)return null;const l=a*this.direction.dot(Vo.cross(Zn));if(l<0||c+l>r)return null;const h=-a*Zn.dot(Wo);return h<0?null:this.at(h/r,o)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ye{constructor(t,e,n,s,o,r,a,c,l,h,u,d,f,x,m,g){ye.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,o,r,a,c,l,h,u,d,f,x,m,g)}set(t,e,n,s,o,r,a,c,l,h,u,d,f,x,m,g){const p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=o,p[5]=r,p[9]=a,p[13]=c,p[2]=l,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=x,p[11]=m,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ye().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,s=1/Pi.setFromMatrixColumn(t,0).length(),o=1/Pi.setFromMatrixColumn(t,1).length(),r=1/Pi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*o,e[5]=n[5]*o,e[6]=n[6]*o,e[7]=0,e[8]=n[8]*r,e[9]=n[9]*r,e[10]=n[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,o=t.z,r=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(o),u=Math.sin(o);if(t.order==="XYZ"){const d=r*h,f=r*u,x=a*h,m=a*u;e[0]=c*h,e[4]=-c*u,e[8]=l,e[1]=f+x*l,e[5]=d-m*l,e[9]=-a*c,e[2]=m-d*l,e[6]=x+f*l,e[10]=r*c}else if(t.order==="YXZ"){const d=c*h,f=c*u,x=l*h,m=l*u;e[0]=d+m*a,e[4]=x*a-f,e[8]=r*l,e[1]=r*u,e[5]=r*h,e[9]=-a,e[2]=f*a-x,e[6]=m+d*a,e[10]=r*c}else if(t.order==="ZXY"){const d=c*h,f=c*u,x=l*h,m=l*u;e[0]=d-m*a,e[4]=-r*u,e[8]=x+f*a,e[1]=f+x*a,e[5]=r*h,e[9]=m-d*a,e[2]=-r*l,e[6]=a,e[10]=r*c}else if(t.order==="ZYX"){const d=r*h,f=r*u,x=a*h,m=a*u;e[0]=c*h,e[4]=x*l-f,e[8]=d*l+m,e[1]=c*u,e[5]=m*l+d,e[9]=f*l-x,e[2]=-l,e[6]=a*c,e[10]=r*c}else if(t.order==="YZX"){const d=r*c,f=r*l,x=a*c,m=a*l;e[0]=c*h,e[4]=m-d*u,e[8]=x*u+f,e[1]=u,e[5]=r*h,e[9]=-a*h,e[2]=-l*h,e[6]=f*u+x,e[10]=d-m*u}else if(t.order==="XZY"){const d=r*c,f=r*l,x=a*c,m=a*l;e[0]=c*h,e[4]=-u,e[8]=l*h,e[1]=d*u+m,e[5]=r*h,e[9]=f*u-x,e[2]=x*u-f,e[6]=a*h,e[10]=m*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Kh,t,Jh)}lookAt(t,e,n){const s=this.elements;return on.subVectors(t,e),on.lengthSq()===0&&(on.z=1),on.normalize(),$n.crossVectors(n,on),$n.lengthSq()===0&&(Math.abs(n.z)===1?on.x+=1e-4:on.z+=1e-4,on.normalize(),$n.crossVectors(n,on)),$n.normalize(),Xs.crossVectors(on,$n),s[0]=$n.x,s[4]=Xs.x,s[8]=on.x,s[1]=$n.y,s[5]=Xs.y,s[9]=on.y,s[2]=$n.z,s[6]=Xs.z,s[10]=on.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,o=this.elements,r=n[0],a=n[4],c=n[8],l=n[12],h=n[1],u=n[5],d=n[9],f=n[13],x=n[2],m=n[6],g=n[10],p=n[14],y=n[3],S=n[7],M=n[11],_=n[15],b=s[0],E=s[4],R=s[8],w=s[12],v=s[1],C=s[5],F=s[9],U=s[13],O=s[2],z=s[6],W=s[10],G=s[14],k=s[3],q=s[7],j=s[11],ut=s[15];return o[0]=r*b+a*v+c*O+l*k,o[4]=r*E+a*C+c*z+l*q,o[8]=r*R+a*F+c*W+l*j,o[12]=r*w+a*U+c*G+l*ut,o[1]=h*b+u*v+d*O+f*k,o[5]=h*E+u*C+d*z+f*q,o[9]=h*R+u*F+d*W+f*j,o[13]=h*w+u*U+d*G+f*ut,o[2]=x*b+m*v+g*O+p*k,o[6]=x*E+m*C+g*z+p*q,o[10]=x*R+m*F+g*W+p*j,o[14]=x*w+m*U+g*G+p*ut,o[3]=y*b+S*v+M*O+_*k,o[7]=y*E+S*C+M*z+_*q,o[11]=y*R+S*F+M*W+_*j,o[15]=y*w+S*U+M*G+_*ut,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],o=t[12],r=t[1],a=t[5],c=t[9],l=t[13],h=t[2],u=t[6],d=t[10],f=t[14],x=t[3],m=t[7],g=t[11],p=t[15];return x*(+o*c*u-s*l*u-o*a*d+n*l*d+s*a*f-n*c*f)+m*(+e*c*f-e*l*d+o*r*d-s*r*f+s*l*h-o*c*h)+g*(+e*l*u-e*a*f-o*r*u+n*r*f+o*a*h-n*l*h)+p*(-s*a*h-e*c*u+e*a*d+s*r*u-n*r*d+n*c*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],o=t[3],r=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=t[9],d=t[10],f=t[11],x=t[12],m=t[13],g=t[14],p=t[15],y=u*g*l-m*d*l+m*c*f-a*g*f-u*c*p+a*d*p,S=x*d*l-h*g*l-x*c*f+r*g*f+h*c*p-r*d*p,M=h*m*l-x*u*l+x*a*f-r*m*f-h*a*p+r*u*p,_=x*u*c-h*m*c-x*a*d+r*m*d+h*a*g-r*u*g,b=e*y+n*S+s*M+o*_;if(b===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const E=1/b;return t[0]=y*E,t[1]=(m*d*o-u*g*o-m*s*f+n*g*f+u*s*p-n*d*p)*E,t[2]=(a*g*o-m*c*o+m*s*l-n*g*l-a*s*p+n*c*p)*E,t[3]=(u*c*o-a*d*o-u*s*l+n*d*l+a*s*f-n*c*f)*E,t[4]=S*E,t[5]=(h*g*o-x*d*o+x*s*f-e*g*f-h*s*p+e*d*p)*E,t[6]=(x*c*o-r*g*o-x*s*l+e*g*l+r*s*p-e*c*p)*E,t[7]=(r*d*o-h*c*o+h*s*l-e*d*l-r*s*f+e*c*f)*E,t[8]=M*E,t[9]=(x*u*o-h*m*o-x*n*f+e*m*f+h*n*p-e*u*p)*E,t[10]=(r*m*o-x*a*o+x*n*l-e*m*l-r*n*p+e*a*p)*E,t[11]=(h*a*o-r*u*o-h*n*l+e*u*l+r*n*f-e*a*f)*E,t[12]=_*E,t[13]=(h*m*s-x*u*s+x*n*d-e*m*d-h*n*g+e*u*g)*E,t[14]=(x*a*s-r*m*s-x*n*c+e*m*c+r*n*g-e*a*g)*E,t[15]=(r*u*s-h*a*s+h*n*c-e*u*c-r*n*d+e*a*d)*E,this}scale(t){const e=this.elements,n=t.x,s=t.y,o=t.z;return e[0]*=n,e[4]*=s,e[8]*=o,e[1]*=n,e[5]*=s,e[9]*=o,e[2]*=n,e[6]*=s,e[10]*=o,e[3]*=n,e[7]*=s,e[11]*=o,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),o=1-n,r=t.x,a=t.y,c=t.z,l=o*r,h=o*a;return this.set(l*r+n,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+n,h*c-s*r,0,l*c-s*a,h*c+s*r,o*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,o,r){return this.set(1,n,o,0,t,1,r,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,o=e._x,r=e._y,a=e._z,c=e._w,l=o+o,h=r+r,u=a+a,d=o*l,f=o*h,x=o*u,m=r*h,g=r*u,p=a*u,y=c*l,S=c*h,M=c*u,_=n.x,b=n.y,E=n.z;return s[0]=(1-(m+p))*_,s[1]=(f+M)*_,s[2]=(x-S)*_,s[3]=0,s[4]=(f-M)*b,s[5]=(1-(d+p))*b,s[6]=(g+y)*b,s[7]=0,s[8]=(x+S)*E,s[9]=(g-y)*E,s[10]=(1-(d+m))*E,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;let o=Pi.set(s[0],s[1],s[2]).length();const r=Pi.set(s[4],s[5],s[6]).length(),a=Pi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(o=-o),t.x=s[12],t.y=s[13],t.z=s[14],gn.copy(this);const l=1/o,h=1/r,u=1/a;return gn.elements[0]*=l,gn.elements[1]*=l,gn.elements[2]*=l,gn.elements[4]*=h,gn.elements[5]*=h,gn.elements[6]*=h,gn.elements[8]*=u,gn.elements[9]*=u,gn.elements[10]*=u,e.setFromRotationMatrix(gn),n.x=o,n.y=r,n.z=a,this}makePerspective(t,e,n,s,o,r,a=kn){const c=this.elements,l=2*o/(e-t),h=2*o/(n-s),u=(e+t)/(e-t),d=(n+s)/(n-s);let f,x;if(a===kn)f=-(r+o)/(r-o),x=-2*r*o/(r-o);else if(a===Ao)f=-r/(r-o),x=-r*o/(r-o);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=f,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,o,r,a=kn){const c=this.elements,l=1/(e-t),h=1/(n-s),u=1/(r-o),d=(e+t)*l,f=(n+s)*h;let x,m;if(a===kn)x=(r+o)*u,m=-2*u;else if(a===Ao)x=o*u,m=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-d,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-f,c[2]=0,c[6]=0,c[10]=m,c[14]=-x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const Pi=new V,gn=new ye,Kh=new V(0,0,0),Jh=new V(1,1,1),$n=new V,Xs=new V,on=new V,Ga=new ye,Va=new Us;class Sn{constructor(t=0,e=0,n=0,s=Sn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,o=s[0],r=s[4],a=s[8],c=s[1],l=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(le(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-r,o)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-le(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,o),this._z=0);break;case"ZXY":this._x=Math.asin(le(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-r,l)):(this._y=0,this._z=Math.atan2(c,o));break;case"ZYX":this._y=Math.asin(-le(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(c,o)):(this._x=0,this._z=Math.atan2(-r,l));break;case"YZX":this._z=Math.asin(le(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,o)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-le(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(a,o)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Ga.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Ga,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Va.setFromEuler(this),this.setFromQuaternion(Va,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Sn.DEFAULT_ORDER="XYZ";class dc{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let jh=0;const Wa=new V,Di=new Us,Un=new ye,Ys=new V,fs=new V,Qh=new V,tu=new Us,Xa=new V(1,0,0),Ya=new V(0,1,0),qa=new V(0,0,1),Za={type:"added"},eu={type:"removed"},Ii={type:"childadded",child:null},Xo={type:"childremoved",child:null};class Ne extends os{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:jh++}),this.uuid=Si(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ne.DEFAULT_UP.clone();const t=new V,e=new Sn,n=new Us,s=new V(1,1,1);function o(){n.setFromEuler(e,!1)}function r(){e.setFromQuaternion(n,void 0,!1)}e._onChange(o),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ye},normalMatrix:{value:new re}}),this.matrix=new ye,this.matrixWorld=new ye,this.matrixAutoUpdate=Ne.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Ne.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new dc,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Di.setFromAxisAngle(t,e),this.quaternion.multiply(Di),this}rotateOnWorldAxis(t,e){return Di.setFromAxisAngle(t,e),this.quaternion.premultiply(Di),this}rotateX(t){return this.rotateOnAxis(Xa,t)}rotateY(t){return this.rotateOnAxis(Ya,t)}rotateZ(t){return this.rotateOnAxis(qa,t)}translateOnAxis(t,e){return Wa.copy(t).applyQuaternion(this.quaternion),this.position.add(Wa.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Xa,t)}translateY(t){return this.translateOnAxis(Ya,t)}translateZ(t){return this.translateOnAxis(qa,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Un.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Ys.copy(t):Ys.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),fs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Un.lookAt(fs,Ys,this.up):Un.lookAt(Ys,fs,this.up),this.quaternion.setFromRotationMatrix(Un),s&&(Un.extractRotation(s.matrixWorld),Di.setFromRotationMatrix(Un),this.quaternion.premultiply(Di.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Za),Ii.child=t,this.dispatchEvent(Ii),Ii.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(eu),Xo.child=t,this.dispatchEvent(Xo),Xo.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Un.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Un.multiply(t.parent.matrixWorld)),t.applyMatrix4(Un),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Za),Ii.child=t,this.dispatchEvent(Ii),Ii.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const r=this.children[n].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let o=0,r=s.length;o<r;o++)s[o].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fs,t,Qh),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fs,tu,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const s=this.children;for(let o=0,r=s.length;o<r;o++)s[o].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function o(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=o(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){const u=c[l];o(t.shapes,u)}else o(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(o(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(o(t.materials,this.material[c]));s.material=a}else s.material=o(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];s.animations.push(o(t.animations,c))}}if(e){const a=r(t.geometries),c=r(t.materials),l=r(t.textures),h=r(t.images),u=r(t.shapes),d=r(t.skeletons),f=r(t.animations),x=r(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),x.length>0&&(n.nodes=x)}return n.object=s,n;function r(a){const c=[];for(const l in a){const h=a[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}}Ne.DEFAULT_UP=new V(0,1,0);Ne.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ne.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const xn=new V,Nn=new V,Yo=new V,Fn=new V,Li=new V,Ui=new V,$a=new V,qo=new V,Zo=new V,$o=new V,Ko=new Re,Jo=new Re,jo=new Re;class vn{constructor(t=new V,e=new V,n=new V){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),xn.subVectors(t,e),s.cross(xn);const o=s.lengthSq();return o>0?s.multiplyScalar(1/Math.sqrt(o)):s.set(0,0,0)}static getBarycoord(t,e,n,s,o){xn.subVectors(s,e),Nn.subVectors(n,e),Yo.subVectors(t,e);const r=xn.dot(xn),a=xn.dot(Nn),c=xn.dot(Yo),l=Nn.dot(Nn),h=Nn.dot(Yo),u=r*l-a*a;if(u===0)return o.set(0,0,0),null;const d=1/u,f=(l*c-a*h)*d,x=(r*h-a*c)*d;return o.set(1-f-x,x,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Fn)===null?!1:Fn.x>=0&&Fn.y>=0&&Fn.x+Fn.y<=1}static getInterpolation(t,e,n,s,o,r,a,c){return this.getBarycoord(t,e,n,s,Fn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(o,Fn.x),c.addScaledVector(r,Fn.y),c.addScaledVector(a,Fn.z),c)}static getInterpolatedAttribute(t,e,n,s,o,r){return Ko.setScalar(0),Jo.setScalar(0),jo.setScalar(0),Ko.fromBufferAttribute(t,e),Jo.fromBufferAttribute(t,n),jo.fromBufferAttribute(t,s),r.setScalar(0),r.addScaledVector(Ko,o.x),r.addScaledVector(Jo,o.y),r.addScaledVector(jo,o.z),r}static isFrontFacing(t,e,n,s){return xn.subVectors(n,e),Nn.subVectors(t,e),xn.cross(Nn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return xn.subVectors(this.c,this.b),Nn.subVectors(this.a,this.b),xn.cross(Nn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return vn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return vn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,o){return vn.getInterpolation(t,this.a,this.b,this.c,e,n,s,o)}containsPoint(t){return vn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return vn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,o=this.c;let r,a;Li.subVectors(s,n),Ui.subVectors(o,n),qo.subVectors(t,n);const c=Li.dot(qo),l=Ui.dot(qo);if(c<=0&&l<=0)return e.copy(n);Zo.subVectors(t,s);const h=Li.dot(Zo),u=Ui.dot(Zo);if(h>=0&&u<=h)return e.copy(s);const d=c*u-h*l;if(d<=0&&c>=0&&h<=0)return r=c/(c-h),e.copy(n).addScaledVector(Li,r);$o.subVectors(t,o);const f=Li.dot($o),x=Ui.dot($o);if(x>=0&&f<=x)return e.copy(o);const m=f*l-c*x;if(m<=0&&l>=0&&x<=0)return a=l/(l-x),e.copy(n).addScaledVector(Ui,a);const g=h*x-f*u;if(g<=0&&u-h>=0&&f-x>=0)return $a.subVectors(o,s),a=(u-h)/(u-h+(f-x)),e.copy(s).addScaledVector($a,a);const p=1/(g+m+d);return r=m*p,a=d*p,e.copy(n).addScaledVector(Li,r).addScaledVector(Ui,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const fc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Kn={h:0,s:0,l:0},qs={h:0,s:0,l:0};function Qo(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class Ht{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=te){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ue.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=ue.workingColorSpace){return this.r=t,this.g=e,this.b=n,ue.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=ue.workingColorSpace){if(t=xa(t,1),e=le(e,0,1),n=le(n,0,1),e===0)this.r=this.g=this.b=n;else{const o=n<=.5?n*(1+e):n+e-n*e,r=2*n-o;this.r=Qo(r,o,t+1/3),this.g=Qo(r,o,t),this.b=Qo(r,o,t-1/3)}return ue.toWorkingColorSpace(this,s),this}setStyle(t,e=te){function n(o){o!==void 0&&parseFloat(o)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let o;const r=s[1],a=s[2];switch(r){case"rgb":case"rgba":if(o=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(o[4]),this.setRGB(Math.min(255,parseInt(o[1],10))/255,Math.min(255,parseInt(o[2],10))/255,Math.min(255,parseInt(o[3],10))/255,e);if(o=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(o[4]),this.setRGB(Math.min(100,parseInt(o[1],10))/100,Math.min(100,parseInt(o[2],10))/100,Math.min(100,parseInt(o[3],10))/100,e);break;case"hsl":case"hsla":if(o=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(o[4]),this.setHSL(parseFloat(o[1])/360,parseFloat(o[2])/100,parseFloat(o[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const o=s[1],r=o.length;if(r===3)return this.setRGB(parseInt(o.charAt(0),16)/15,parseInt(o.charAt(1),16)/15,parseInt(o.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(o,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=te){const n=fc[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Vn(t.r),this.g=Vn(t.g),this.b=Vn(t.b),this}copyLinearToSRGB(t){return this.r=$i(t.r),this.g=$i(t.g),this.b=$i(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=te){return ue.fromWorkingColorSpace(Ye.copy(this),t),Math.round(le(Ye.r*255,0,255))*65536+Math.round(le(Ye.g*255,0,255))*256+Math.round(le(Ye.b*255,0,255))}getHexString(t=te){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ue.workingColorSpace){ue.fromWorkingColorSpace(Ye.copy(this),e);const n=Ye.r,s=Ye.g,o=Ye.b,r=Math.max(n,s,o),a=Math.min(n,s,o);let c,l;const h=(a+r)/2;if(a===r)c=0,l=0;else{const u=r-a;switch(l=h<=.5?u/(r+a):u/(2-r-a),r){case n:c=(s-o)/u+(s<o?6:0);break;case s:c=(o-n)/u+2;break;case o:c=(n-s)/u+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=ue.workingColorSpace){return ue.fromWorkingColorSpace(Ye.copy(this),e),t.r=Ye.r,t.g=Ye.g,t.b=Ye.b,t}getStyle(t=te){ue.fromWorkingColorSpace(Ye.copy(this),t);const e=Ye.r,n=Ye.g,s=Ye.b;return t!==te?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Kn),this.setHSL(Kn.h+t,Kn.s+e,Kn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Kn),t.getHSL(qs);const n=Ms(Kn.h,qs.h,e),s=Ms(Kn.s,qs.s,e),o=Ms(Kn.l,qs.l,e);return this.setHSL(n,s,o),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,o=t.elements;return this.r=o[0]*e+o[3]*n+o[6]*s,this.g=o[1]*e+o[4]*n+o[7]*s,this.b=o[2]*e+o[5]*n+o[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ye=new Ht;Ht.NAMES=fc;let nu=0;class Fs extends os{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:nu++}),this.uuid=Si(),this.name="",this.type="Material",this.blending=qi,this.side=ni,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=vr,this.blendDst=_r,this.blendEquation=mi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ht(0,0,0),this.blendAlpha=0,this.depthFunc=Ji,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ua,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ti,this.stencilZFail=Ti,this.stencilZPass=Ti,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==qi&&(n.blending=this.blending),this.side!==ni&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==vr&&(n.blendSrc=this.blendSrc),this.blendDst!==_r&&(n.blendDst=this.blendDst),this.blendEquation!==mi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ji&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ua&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ti&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ti&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ti&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(o){const r=[];for(const a in o){const c=o[a];delete c.metadata,r.push(c)}return r}if(e){const o=s(t.textures),r=s(t.images);o.length>0&&(n.textures=o),r.length>0&&(n.images=r)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let o=0;o!==s;++o)n[o]=e[o].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class wn extends Fs{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ht(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Sn,this.combine=Xl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Ue=new V,Zs=new xt;class Pe{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Na,this.updateRanges=[],this.gpuType=Cn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,o=this.itemSize;s<o;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Zs.fromBufferAttribute(this,e),Zs.applyMatrix3(t),this.setXY(e,Zs.x,Zs.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ue.fromBufferAttribute(this,e),Ue.applyMatrix3(t),this.setXYZ(e,Ue.x,Ue.y,Ue.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ue.fromBufferAttribute(this,e),Ue.applyMatrix4(t),this.setXYZ(e,Ue.x,Ue.y,Ue.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ue.fromBufferAttribute(this,e),Ue.applyNormalMatrix(t),this.setXYZ(e,Ue.x,Ue.y,Ue.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ue.fromBufferAttribute(this,e),Ue.transformDirection(t),this.setXYZ(e,Ue.x,Ue.y,Ue.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Gi(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Je(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Gi(e,this.array)),e}setX(t,e){return this.normalized&&(e=Je(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Gi(e,this.array)),e}setY(t,e){return this.normalized&&(e=Je(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Gi(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Je(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Gi(e,this.array)),e}setW(t,e){return this.normalized&&(e=Je(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Je(e,this.array),n=Je(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=Je(e,this.array),n=Je(n,this.array),s=Je(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,o){return t*=this.itemSize,this.normalized&&(e=Je(e,this.array),n=Je(n,this.array),s=Je(s,this.array),o=Je(o,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=o,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Na&&(t.usage=this.usage),t}}class pc extends Pe{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class mc extends Pe{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class ce extends Pe{constructor(t,e,n){super(new Float32Array(t),e,n)}}let iu=0;const un=new ye,tr=new Ne,Ni=new V,rn=new wi,ps=new wi,ke=new V;class De extends os{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:iu++}),this.uuid=Si(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(cc(t)?mc:pc)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const o=new re().getNormalMatrix(t);n.applyNormalMatrix(o),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return un.makeRotationFromQuaternion(t),this.applyMatrix4(un),this}rotateX(t){return un.makeRotationX(t),this.applyMatrix4(un),this}rotateY(t){return un.makeRotationY(t),this.applyMatrix4(un),this}rotateZ(t){return un.makeRotationZ(t),this.applyMatrix4(un),this}translate(t,e,n){return un.makeTranslation(t,e,n),this.applyMatrix4(un),this}scale(t,e,n){return un.makeScale(t,e,n),this.applyMatrix4(un),this}lookAt(t){return tr.lookAt(t),tr.updateMatrix(),this.applyMatrix4(tr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ni).negate(),this.translate(Ni.x,Ni.y,Ni.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let s=0,o=t.length;s<o;s++){const r=t[s];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new ce(n,3))}else{const n=Math.min(t.length,e.count);for(let s=0;s<n;s++){const o=t[s];e.setXYZ(s,o.x,o.y,o.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new wi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new V(-1/0,-1/0,-1/0),new V(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const o=e[n];rn.setFromBufferAttribute(o),this.morphTargetsRelative?(ke.addVectors(this.boundingBox.min,rn.min),this.boundingBox.expandByPoint(ke),ke.addVectors(this.boundingBox.max,rn.max),this.boundingBox.expandByPoint(ke)):(this.boundingBox.expandByPoint(rn.min),this.boundingBox.expandByPoint(rn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ns);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new V,1/0);return}if(t){const n=this.boundingSphere.center;if(rn.setFromBufferAttribute(t),e)for(let o=0,r=e.length;o<r;o++){const a=e[o];ps.setFromBufferAttribute(a),this.morphTargetsRelative?(ke.addVectors(rn.min,ps.min),rn.expandByPoint(ke),ke.addVectors(rn.max,ps.max),rn.expandByPoint(ke)):(rn.expandByPoint(ps.min),rn.expandByPoint(ps.max))}rn.getCenter(n);let s=0;for(let o=0,r=t.count;o<r;o++)ke.fromBufferAttribute(t,o),s=Math.max(s,n.distanceToSquared(ke));if(e)for(let o=0,r=e.length;o<r;o++){const a=e[o],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)ke.fromBufferAttribute(a,l),c&&(Ni.fromBufferAttribute(t,l),ke.add(Ni)),s=Math.max(s,n.distanceToSquared(ke))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,s=e.normal,o=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Pe(new Float32Array(4*n.count),4));const r=this.getAttribute("tangent"),a=[],c=[];for(let R=0;R<n.count;R++)a[R]=new V,c[R]=new V;const l=new V,h=new V,u=new V,d=new xt,f=new xt,x=new xt,m=new V,g=new V;function p(R,w,v){l.fromBufferAttribute(n,R),h.fromBufferAttribute(n,w),u.fromBufferAttribute(n,v),d.fromBufferAttribute(o,R),f.fromBufferAttribute(o,w),x.fromBufferAttribute(o,v),h.sub(l),u.sub(l),f.sub(d),x.sub(d);const C=1/(f.x*x.y-x.x*f.y);isFinite(C)&&(m.copy(h).multiplyScalar(x.y).addScaledVector(u,-f.y).multiplyScalar(C),g.copy(u).multiplyScalar(f.x).addScaledVector(h,-x.x).multiplyScalar(C),a[R].add(m),a[w].add(m),a[v].add(m),c[R].add(g),c[w].add(g),c[v].add(g))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let R=0,w=y.length;R<w;++R){const v=y[R],C=v.start,F=v.count;for(let U=C,O=C+F;U<O;U+=3)p(t.getX(U+0),t.getX(U+1),t.getX(U+2))}const S=new V,M=new V,_=new V,b=new V;function E(R){_.fromBufferAttribute(s,R),b.copy(_);const w=a[R];S.copy(w),S.sub(_.multiplyScalar(_.dot(w))).normalize(),M.crossVectors(b,w);const C=M.dot(c[R])<0?-1:1;r.setXYZW(R,S.x,S.y,S.z,C)}for(let R=0,w=y.length;R<w;++R){const v=y[R],C=v.start,F=v.count;for(let U=C,O=C+F;U<O;U+=3)E(t.getX(U+0)),E(t.getX(U+1)),E(t.getX(U+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Pe(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const s=new V,o=new V,r=new V,a=new V,c=new V,l=new V,h=new V,u=new V;if(t)for(let d=0,f=t.count;d<f;d+=3){const x=t.getX(d+0),m=t.getX(d+1),g=t.getX(d+2);s.fromBufferAttribute(e,x),o.fromBufferAttribute(e,m),r.fromBufferAttribute(e,g),h.subVectors(r,o),u.subVectors(s,o),h.cross(u),a.fromBufferAttribute(n,x),c.fromBufferAttribute(n,m),l.fromBufferAttribute(n,g),a.add(h),c.add(h),l.add(h),n.setXYZ(x,a.x,a.y,a.z),n.setXYZ(m,c.x,c.y,c.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let d=0,f=e.count;d<f;d+=3)s.fromBufferAttribute(e,d+0),o.fromBufferAttribute(e,d+1),r.fromBufferAttribute(e,d+2),h.subVectors(r,o),u.subVectors(s,o),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)ke.fromBufferAttribute(t,e),ke.normalize(),t.setXYZ(e,ke.x,ke.y,ke.z)}toNonIndexed(){function t(a,c){const l=a.array,h=a.itemSize,u=a.normalized,d=new l.constructor(c.length*h);let f=0,x=0;for(let m=0,g=c.length;m<g;m++){a.isInterleavedBufferAttribute?f=c[m]*a.data.stride+a.offset:f=c[m]*h;for(let p=0;p<h;p++)d[x++]=l[f++]}return new Pe(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new De,n=this.index.array,s=this.attributes;for(const a in s){const c=s[a],l=t(c,n);e.setAttribute(a,l)}const o=this.morphAttributes;for(const a in o){const c=[],l=o[a];for(let h=0,u=l.length;h<u;h++){const d=l[h],f=t(d,n);c.push(f)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let a=0,c=r.length;a<c;a++){const l=r[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const c in n){const l=n[c];t.data.attributes[c]=l.toJSON(t.data)}const s={};let o=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],h=[];for(let u=0,d=l.length;u<d;u++){const f=l[u];h.push(f.toJSON(t.data))}h.length>0&&(s[c]=h,o=!0)}o&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const s=t.attributes;for(const l in s){const h=s[l];this.setAttribute(l,h.clone(e))}const o=t.morphAttributes;for(const l in o){const h=[],u=o[l];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;const r=t.groups;for(let l=0,h=r.length;l<h;l++){const u=r[l];this.addGroup(u.start,u.count,u.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Ka=new ye,ai=new $h,$s=new Ns,Ja=new V,Ks=new V,Js=new V,js=new V,er=new V,Qs=new V,ja=new V,to=new V;class P extends Ne{constructor(t=new De,e=new wn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,r=s.length;o<r;o++){const a=s[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=o}}}}getVertexPosition(t,e){const n=this.geometry,s=n.attributes.position,o=n.morphAttributes.position,r=n.morphTargetsRelative;e.fromBufferAttribute(s,t);const a=this.morphTargetInfluences;if(o&&a){Qs.set(0,0,0);for(let c=0,l=o.length;c<l;c++){const h=a[c],u=o[c];h!==0&&(er.fromBufferAttribute(u,t),r?Qs.addScaledVector(er,h):Qs.addScaledVector(er.sub(e),h))}e.add(Qs)}return e}raycast(t,e){const n=this.geometry,s=this.material,o=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),$s.copy(n.boundingSphere),$s.applyMatrix4(o),ai.copy(t.ray).recast(t.near),!($s.containsPoint(ai.origin)===!1&&(ai.intersectSphere($s,Ja)===null||ai.origin.distanceToSquared(Ja)>(t.far-t.near)**2))&&(Ka.copy(o).invert(),ai.copy(t.ray).applyMatrix4(Ka),!(n.boundingBox!==null&&ai.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,ai)))}_computeIntersections(t,e,n){let s;const o=this.geometry,r=this.material,a=o.index,c=o.attributes.position,l=o.attributes.uv,h=o.attributes.uv1,u=o.attributes.normal,d=o.groups,f=o.drawRange;if(a!==null)if(Array.isArray(r))for(let x=0,m=d.length;x<m;x++){const g=d[x],p=r[g.materialIndex],y=Math.max(g.start,f.start),S=Math.min(a.count,Math.min(g.start+g.count,f.start+f.count));for(let M=y,_=S;M<_;M+=3){const b=a.getX(M),E=a.getX(M+1),R=a.getX(M+2);s=eo(this,p,t,n,l,h,u,b,E,R),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{const x=Math.max(0,f.start),m=Math.min(a.count,f.start+f.count);for(let g=x,p=m;g<p;g+=3){const y=a.getX(g),S=a.getX(g+1),M=a.getX(g+2);s=eo(this,r,t,n,l,h,u,y,S,M),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(r))for(let x=0,m=d.length;x<m;x++){const g=d[x],p=r[g.materialIndex],y=Math.max(g.start,f.start),S=Math.min(c.count,Math.min(g.start+g.count,f.start+f.count));for(let M=y,_=S;M<_;M+=3){const b=M,E=M+1,R=M+2;s=eo(this,p,t,n,l,h,u,b,E,R),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{const x=Math.max(0,f.start),m=Math.min(c.count,f.start+f.count);for(let g=x,p=m;g<p;g+=3){const y=g,S=g+1,M=g+2;s=eo(this,r,t,n,l,h,u,y,S,M),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}}function su(i,t,e,n,s,o,r,a){let c;if(t.side===Qe?c=n.intersectTriangle(r,o,s,!0,a):c=n.intersectTriangle(s,o,r,t.side===ni,a),c===null)return null;to.copy(a),to.applyMatrix4(i.matrixWorld);const l=e.ray.origin.distanceTo(to);return l<e.near||l>e.far?null:{distance:l,point:to.clone(),object:i}}function eo(i,t,e,n,s,o,r,a,c,l){i.getVertexPosition(a,Ks),i.getVertexPosition(c,Js),i.getVertexPosition(l,js);const h=su(i,t,e,n,Ks,Js,js,ja);if(h){const u=new V;vn.getBarycoord(ja,Ks,Js,js,u),s&&(h.uv=vn.getInterpolatedAttribute(s,a,c,l,u,new xt)),o&&(h.uv1=vn.getInterpolatedAttribute(o,a,c,l,u,new xt)),r&&(h.normal=vn.getInterpolatedAttribute(r,a,c,l,u,new V),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a,b:c,c:l,normal:new V,materialIndex:0};vn.getNormal(Ks,Js,js,d.normal),h.face=d,h.barycoord=u}return h}class B extends De{constructor(t=1,e=1,n=1,s=1,o=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:o,depthSegments:r};const a=this;s=Math.floor(s),o=Math.floor(o),r=Math.floor(r);const c=[],l=[],h=[],u=[];let d=0,f=0;x("z","y","x",-1,-1,n,e,t,r,o,0),x("z","y","x",1,-1,n,e,-t,r,o,1),x("x","z","y",1,1,t,n,e,s,r,2),x("x","z","y",1,-1,t,n,-e,s,r,3),x("x","y","z",1,-1,t,e,n,s,o,4),x("x","y","z",-1,-1,t,e,-n,s,o,5),this.setIndex(c),this.setAttribute("position",new ce(l,3)),this.setAttribute("normal",new ce(h,3)),this.setAttribute("uv",new ce(u,2));function x(m,g,p,y,S,M,_,b,E,R,w){const v=M/E,C=_/R,F=M/2,U=_/2,O=b/2,z=E+1,W=R+1;let G=0,k=0;const q=new V;for(let j=0;j<W;j++){const ut=j*C-U;for(let Mt=0;Mt<z;Mt++){const Et=Mt*v-F;q[m]=Et*y,q[g]=ut*S,q[p]=O,l.push(q.x,q.y,q.z),q[m]=0,q[g]=0,q[p]=b>0?1:-1,h.push(q.x,q.y,q.z),u.push(Mt/E),u.push(1-j/R),G+=1}}for(let j=0;j<R;j++)for(let ut=0;ut<E;ut++){const Mt=d+ut+z*j,Et=d+ut+z*(j+1),J=d+(ut+1)+z*(j+1),ft=d+(ut+1)+z*j;c.push(Mt,Et,ft),c.push(Et,J,ft),k+=6}a.addGroup(f,k,w),f+=k,d+=G}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new B(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function is(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function je(i){const t={};for(let e=0;e<i.length;e++){const n=is(i[e]);for(const s in n)t[s]=n[s]}return t}function ou(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function gc(i){const t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ue.workingColorSpace}const Es={clone:is,merge:je};var ru=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,au=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Ze extends Fs{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ru,this.fragmentShader=au,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=is(t.uniforms),this.uniformsGroups=ou(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const r=this.uniforms[s].value;r&&r.isTexture?e.uniforms[s]={type:"t",value:r.toJSON(t).uuid}:r&&r.isColor?e.uniforms[s]={type:"c",value:r.getHex()}:r&&r.isVector2?e.uniforms[s]={type:"v2",value:r.toArray()}:r&&r.isVector3?e.uniforms[s]={type:"v3",value:r.toArray()}:r&&r.isVector4?e.uniforms[s]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?e.uniforms[s]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?e.uniforms[s]={type:"m4",value:r.toArray()}:e.uniforms[s]={value:r}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class xc extends Ne{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ye,this.projectionMatrix=new ye,this.projectionMatrixInverse=new ye,this.coordinateSystem=kn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Jn=new V,Qa=new xt,tl=new xt;class dn extends xc{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=bs*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(_s*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return bs*2*Math.atan(Math.tan(_s*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Jn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Jn.x,Jn.y).multiplyScalar(-t/Jn.z),Jn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Jn.x,Jn.y).multiplyScalar(-t/Jn.z)}getViewSize(t,e){return this.getViewBounds(t,Qa,tl),e.subVectors(tl,Qa)}setViewOffset(t,e,n,s,o,r){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=o,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(_s*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,o=-.5*s;const r=this.view;if(this.view!==null&&this.view.enabled){const c=r.fullWidth,l=r.fullHeight;o+=r.offsetX*s/c,e-=r.offsetY*n/l,s*=r.width/c,n*=r.height/l}const a=this.filmOffset;a!==0&&(o+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(o,o+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Fi=-90,Oi=1;class lu extends Ne{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new dn(Fi,Oi,t,e);s.layers=this.layers,this.add(s);const o=new dn(Fi,Oi,t,e);o.layers=this.layers,this.add(o);const r=new dn(Fi,Oi,t,e);r.layers=this.layers,this.add(r);const a=new dn(Fi,Oi,t,e);a.layers=this.layers,this.add(a);const c=new dn(Fi,Oi,t,e);c.layers=this.layers,this.add(c);const l=new dn(Fi,Oi,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,o,r,a,c]=e;for(const l of e)this.remove(l);if(t===kn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),o.up.set(0,0,-1),o.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Ao)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),o.up.set(0,0,1),o.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[o,r,a,c,l,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),x=t.xr.enabled;t.xr.enabled=!1;const m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,o),t.setRenderTarget(n,1,s),t.render(e,r),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,c),t.setRenderTarget(n,4,s),t.render(e,l),n.texture.generateMipmaps=m,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=x,n.texture.needsPMREMUpdate=!0}}class vc extends Ve{constructor(t,e,n,s,o,r,a,c,l,h){t=t!==void 0?t:[],e=e!==void 0?e:ji,super(t,e,n,s,o,r,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class cu extends Mn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new vc(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Rn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new B(5,5,5),o=new Ze({name:"CubemapFromEquirect",uniforms:is(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Qe,blending:Hn});o.uniforms.tEquirect.value=e;const r=new P(s,o),a=e.minFilter;return e.minFilter===xi&&(e.minFilter=Rn),new lu(1,10,this).update(t,r),e.minFilter=a,r.geometry.dispose(),r.material.dispose(),this}clear(t,e,n,s){const o=t.getRenderTarget();for(let r=0;r<6;r++)t.setRenderTarget(this,r),t.clear(e,n,s);t.setRenderTarget(o)}}class va{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new Ht(t),this.density=e}clone(){return new va(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class _c extends Ne{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Sn,this.environmentIntensity=1,this.environmentRotation=new Sn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class hu extends Ve{constructor(t=null,e=1,n=1,s,o,r,a,c,l=ln,h=ln,u,d){super(null,r,a,c,l,h,s,o,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class el extends Pe{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const zi=new ye,nl=new ye,no=[],il=new wi,uu=new ye,ms=new P,gs=new Ns;class Ae extends P{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new el(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,uu)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new wi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,zi),il.copy(t.boundingBox).applyMatrix4(zi),this.boundingBox.union(il)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ns),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,zi),gs.copy(t.boundingSphere).applyMatrix4(zi),this.boundingSphere.union(gs)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,o=n.length+1,r=t*o+1;for(let a=0;a<n.length;a++)n[a]=s[r+a]}raycast(t,e){const n=this.matrixWorld,s=this.count;if(ms.geometry=this.geometry,ms.material=this.material,ms.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),gs.copy(this.boundingSphere),gs.applyMatrix4(n),t.ray.intersectsSphere(gs)!==!1))for(let o=0;o<s;o++){this.getMatrixAt(o,zi),nl.multiplyMatrices(n,zi),ms.matrixWorld=nl,ms.raycast(t,no);for(let r=0,a=no.length;r<a;r++){const c=no[r];c.instanceId=o,c.object=this,e.push(c)}no.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new el(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new hu(new Float32Array(s*this.count),s,this.count,fa,Cn));const o=this.morphTexture.source.data.data;let r=0;for(let l=0;l<n.length;l++)r+=n[l];const a=this.geometry.morphTargetsRelative?1:1-r,c=s*t;o[c]=a,o.set(n,c+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}const nr=new V,du=new V,fu=new re;class fi{constructor(t=new V(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=nr.subVectors(n,e).cross(du.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(nr),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const o=-(t.start.dot(this.normal)+this.constant)/s;return o<0||o>1?null:e.copy(t.start).addScaledVector(n,o)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||fu.getNormalMatrix(t),s=this.coplanarPoint(nr).applyMatrix4(t),o=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(o),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const li=new Ns,io=new V;class _a{constructor(t=new fi,e=new fi,n=new fi,s=new fi,o=new fi,r=new fi){this.planes=[t,e,n,s,o,r]}set(t,e,n,s,o,r){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(o),a[5].copy(r),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=kn){const n=this.planes,s=t.elements,o=s[0],r=s[1],a=s[2],c=s[3],l=s[4],h=s[5],u=s[6],d=s[7],f=s[8],x=s[9],m=s[10],g=s[11],p=s[12],y=s[13],S=s[14],M=s[15];if(n[0].setComponents(c-o,d-l,g-f,M-p).normalize(),n[1].setComponents(c+o,d+l,g+f,M+p).normalize(),n[2].setComponents(c+r,d+h,g+x,M+y).normalize(),n[3].setComponents(c-r,d-h,g-x,M-y).normalize(),n[4].setComponents(c-a,d-u,g-m,M-S).normalize(),e===kn)n[5].setComponents(c+a,d+u,g+m,M+S).normalize();else if(e===Ao)n[5].setComponents(a,u,m,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),li.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),li.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(li)}intersectsSprite(t){return li.center.set(0,0,0),li.radius=.7071067811865476,li.applyMatrix4(t.matrixWorld),this.intersectsSphere(li)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let o=0;o<6;o++)if(e[o].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(io.x=s.normal.x>0?t.max.x:t.min.x,io.y=s.normal.y>0?t.max.y:t.min.y,io.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(io)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class pe extends Ne{constructor(){super(),this.isGroup=!0,this.type="Group"}}class _e extends Ve{constructor(t,e,n,s,o,r,a,c,l){super(t,e,n,s,o,r,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Mc extends Ve{constructor(t,e,n,s,o,r,a,c,l,h=Zi){if(h!==Zi&&h!==es)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Zi&&(n=_i),n===void 0&&h===es&&(n=ts),super(null,s,o,r,a,c,h,n,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:ln,this.minFilter=c!==void 0?c:ln,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class Dn{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,s=this.getPoint(0),o=0;e.push(0);for(let r=1;r<=t;r++)n=this.getPoint(r/t),o+=n.distanceTo(s),e.push(o),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){const n=this.getLengths();let s=0;const o=n.length;let r;e?r=e:r=t*n[o-1];let a=0,c=o-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=n[s]-r,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===r)return s/(o-1);const h=n[s],d=n[s+1]-h,f=(r-h)/d;return(s+f)/(o-1)}getTangent(t,e){let s=t-1e-4,o=t+1e-4;s<0&&(s=0),o>1&&(o=1);const r=this.getPoint(s),a=this.getPoint(o),c=e||(r.isVector2?new xt:new V);return c.copy(a).sub(r).normalize(),c}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){const n=new V,s=[],o=[],r=[],a=new V,c=new ye;for(let f=0;f<=t;f++){const x=f/t;s[f]=this.getTangentAt(x,new V)}o[0]=new V,r[0]=new V;let l=Number.MAX_VALUE;const h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),d<=l&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),o[0].crossVectors(s[0],a),r[0].crossVectors(s[0],o[0]);for(let f=1;f<=t;f++){if(o[f]=o[f-1].clone(),r[f]=r[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();const x=Math.acos(le(s[f-1].dot(s[f]),-1,1));o[f].applyMatrix4(c.makeRotationAxis(a,x))}r[f].crossVectors(s[f],o[f])}if(e===!0){let f=Math.acos(le(o[0].dot(o[t]),-1,1));f/=t,s[0].dot(a.crossVectors(o[0],o[t]))>0&&(f=-f);for(let x=1;x<=t;x++)o[x].applyMatrix4(c.makeRotationAxis(s[x],f*x)),r[x].crossVectors(s[x],o[x])}return{tangents:s,normals:o,binormals:r}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class Ma extends Dn{constructor(t=0,e=0,n=1,s=1,o=0,r=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=o,this.aEndAngle=r,this.aClockwise=a,this.aRotation=c}getPoint(t,e=new xt){const n=e,s=Math.PI*2;let o=this.aEndAngle-this.aStartAngle;const r=Math.abs(o)<Number.EPSILON;for(;o<0;)o+=s;for(;o>s;)o-=s;o<Number.EPSILON&&(r?o=0:o=s),this.aClockwise===!0&&!r&&(o===s?o=-s:o=o-s);const a=this.aStartAngle+t*o;let c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=c-this.aX,f=l-this.aY;c=d*h-f*u+this.aX,l=d*u+f*h+this.aY}return n.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class pu extends Ma{constructor(t,e,n,s,o,r){super(t,e,n,n,s,o,r),this.isArcCurve=!0,this.type="ArcCurve"}}function Sa(){let i=0,t=0,e=0,n=0;function s(o,r,a,c){i=o,t=a,e=-3*o+3*r-2*a-c,n=2*o-2*r+a+c}return{initCatmullRom:function(o,r,a,c,l){s(r,a,l*(a-o),l*(c-r))},initNonuniformCatmullRom:function(o,r,a,c,l,h,u){let d=(r-o)/l-(a-o)/(l+h)+(a-r)/h,f=(a-r)/h-(c-r)/(h+u)+(c-a)/u;d*=h,f*=h,s(r,a,d,f)},calc:function(o){const r=o*o,a=r*o;return i+t*o+e*r+n*a}}}const so=new V,ir=new Sa,sr=new Sa,or=new Sa;class mu extends Dn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new V){const n=e,s=this.points,o=s.length,r=(o-(this.closed?0:1))*t;let a=Math.floor(r),c=r-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/o)+1)*o:c===0&&a===o-1&&(a=o-2,c=1);let l,h;this.closed||a>0?l=s[(a-1)%o]:(so.subVectors(s[0],s[1]).add(s[0]),l=so);const u=s[a%o],d=s[(a+1)%o];if(this.closed||a+2<o?h=s[(a+2)%o]:(so.subVectors(s[o-1],s[o-2]).add(s[o-1]),h=so),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let x=Math.pow(l.distanceToSquared(u),f),m=Math.pow(u.distanceToSquared(d),f),g=Math.pow(d.distanceToSquared(h),f);m<1e-4&&(m=1),x<1e-4&&(x=m),g<1e-4&&(g=m),ir.initNonuniformCatmullRom(l.x,u.x,d.x,h.x,x,m,g),sr.initNonuniformCatmullRom(l.y,u.y,d.y,h.y,x,m,g),or.initNonuniformCatmullRom(l.z,u.z,d.z,h.z,x,m,g)}else this.curveType==="catmullrom"&&(ir.initCatmullRom(l.x,u.x,d.x,h.x,this.tension),sr.initCatmullRom(l.y,u.y,d.y,h.y,this.tension),or.initCatmullRom(l.z,u.z,d.z,h.z,this.tension));return n.set(ir.calc(c),sr.calc(c),or.calc(c)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new V().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function sl(i,t,e,n,s){const o=(n-t)*.5,r=(s-e)*.5,a=i*i,c=i*a;return(2*e-2*n+o+r)*c+(-3*e+3*n-2*o-r)*a+o*i+e}function gu(i,t){const e=1-i;return e*e*t}function xu(i,t){return 2*(1-i)*i*t}function vu(i,t){return i*i*t}function Ss(i,t,e,n){return gu(i,t)+xu(i,e)+vu(i,n)}function _u(i,t){const e=1-i;return e*e*e*t}function Mu(i,t){const e=1-i;return 3*e*e*i*t}function Su(i,t){return 3*(1-i)*i*i*t}function wu(i,t){return i*i*i*t}function ws(i,t,e,n,s){return _u(i,t)+Mu(i,e)+Su(i,n)+wu(i,s)}class Sc extends Dn{constructor(t=new xt,e=new xt,n=new xt,s=new xt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new xt){const n=e,s=this.v0,o=this.v1,r=this.v2,a=this.v3;return n.set(ws(t,s.x,o.x,r.x,a.x),ws(t,s.y,o.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class yu extends Dn{constructor(t=new V,e=new V,n=new V,s=new V){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new V){const n=e,s=this.v0,o=this.v1,r=this.v2,a=this.v3;return n.set(ws(t,s.x,o.x,r.x,a.x),ws(t,s.y,o.y,r.y,a.y),ws(t,s.z,o.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class wc extends Dn{constructor(t=new xt,e=new xt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new xt){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new xt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class bu extends Dn{constructor(t=new V,e=new V){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new V){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new V){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class yc extends Dn{constructor(t=new xt,e=new xt,n=new xt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new xt){const n=e,s=this.v0,o=this.v1,r=this.v2;return n.set(Ss(t,s.x,o.x,r.x),Ss(t,s.y,o.y,r.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Tu extends Dn{constructor(t=new V,e=new V,n=new V){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new V){const n=e,s=this.v0,o=this.v1,r=this.v2;return n.set(Ss(t,s.x,o.x,r.x),Ss(t,s.y,o.y,r.y),Ss(t,s.z,o.z,r.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class bc extends Dn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new xt){const n=e,s=this.points,o=(s.length-1)*t,r=Math.floor(o),a=o-r,c=s[r===0?r:r-1],l=s[r],h=s[r>s.length-2?s.length-1:r+1],u=s[r>s.length-3?s.length-1:r+2];return n.set(sl(a,c.x,l.x,h.x,u.x),sl(a,c.y,l.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new xt().fromArray(s))}return this}}var na=Object.freeze({__proto__:null,ArcCurve:pu,CatmullRomCurve3:mu,CubicBezierCurve:Sc,CubicBezierCurve3:yu,EllipseCurve:Ma,LineCurve:wc,LineCurve3:bu,QuadraticBezierCurve:yc,QuadraticBezierCurve3:Tu,SplineCurve:bc});class Eu extends Dn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new na[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),s=this.getCurveLengths();let o=0;for(;o<s.length;){if(s[o]>=n){const r=s[o]-n,a=this.curves[o],c=a.getLength(),l=c===0?0:1-r/c;return a.getPointAt(l,e)}o++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let s=0,o=this.curves;s<o.length;s++){const r=o[s],a=r.isEllipseCurve?t*2:r.isLineCurve||r.isLineCurve3?1:r.isSplineCurve?t*r.points.length:t,c=r.getPoints(a);for(let l=0;l<c.length;l++){const h=c[l];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(new na[s.type]().fromJSON(s))}return this}}class ol extends Eu{constructor(t){super(),this.type="Path",this.currentPoint=new xt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new wc(this.currentPoint.clone(),new xt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){const o=new yc(this.currentPoint.clone(),new xt(t,e),new xt(n,s));return this.curves.push(o),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,o,r){const a=new Sc(this.currentPoint.clone(),new xt(t,e),new xt(n,s),new xt(o,r));return this.curves.push(a),this.currentPoint.set(o,r),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new bc(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,o,r){const a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+a,e+c,n,s,o,r),this}absarc(t,e,n,s,o,r){return this.absellipse(t,e,n,n,s,o,r),this}ellipse(t,e,n,s,o,r,a,c){const l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+l,e+h,n,s,o,r,a,c),this}absellipse(t,e,n,s,o,r,a,c){const l=new Ma(t,e,n,s,o,r,a,c);if(this.curves.length>0){const u=l.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(l);const h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class Do extends De{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);const o=[],r=[],a=[],c=[],l=new V,h=new xt;r.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){const f=n+u/e*s;l.x=t*Math.cos(f),l.y=t*Math.sin(f),r.push(l.x,l.y,l.z),a.push(0,0,1),h.x=(r[d]/t+1)/2,h.y=(r[d+1]/t+1)/2,c.push(h.x,h.y)}for(let u=1;u<=e;u++)o.push(u,u+1,0);this.setIndex(o),this.setAttribute("position",new ce(r,3)),this.setAttribute("normal",new ce(a,3)),this.setAttribute("uv",new ce(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Do(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class jt extends De{constructor(t=1,e=1,n=1,s=32,o=1,r=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:o,openEnded:r,thetaStart:a,thetaLength:c};const l=this;s=Math.floor(s),o=Math.floor(o);const h=[],u=[],d=[],f=[];let x=0;const m=[],g=n/2;let p=0;y(),r===!1&&(t>0&&S(!0),e>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new ce(u,3)),this.setAttribute("normal",new ce(d,3)),this.setAttribute("uv",new ce(f,2));function y(){const M=new V,_=new V;let b=0;const E=(e-t)/n;for(let R=0;R<=o;R++){const w=[],v=R/o,C=v*(e-t)+t;for(let F=0;F<=s;F++){const U=F/s,O=U*c+a,z=Math.sin(O),W=Math.cos(O);_.x=C*z,_.y=-v*n+g,_.z=C*W,u.push(_.x,_.y,_.z),M.set(z,E,W).normalize(),d.push(M.x,M.y,M.z),f.push(U,1-v),w.push(x++)}m.push(w)}for(let R=0;R<s;R++)for(let w=0;w<o;w++){const v=m[w][R],C=m[w+1][R],F=m[w+1][R+1],U=m[w][R+1];(t>0||w!==0)&&(h.push(v,C,U),b+=3),(e>0||w!==o-1)&&(h.push(C,F,U),b+=3)}l.addGroup(p,b,0),p+=b}function S(M){const _=x,b=new xt,E=new V;let R=0;const w=M===!0?t:e,v=M===!0?1:-1;for(let F=1;F<=s;F++)u.push(0,g*v,0),d.push(0,v,0),f.push(.5,.5),x++;const C=x;for(let F=0;F<=s;F++){const O=F/s*c+a,z=Math.cos(O),W=Math.sin(O);E.x=w*W,E.y=g*v,E.z=w*z,u.push(E.x,E.y,E.z),d.push(0,v,0),b.x=z*.5+.5,b.y=W*.5*v+.5,f.push(b.x,b.y),x++}for(let F=0;F<s;F++){const U=_+F,O=C+F;M===!0?h.push(O,O+1,U):h.push(O+1,O,U),R+=3}l.addGroup(p,R,M===!0?1:2),p+=R}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new jt(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Os extends jt{constructor(t=1,e=1,n=32,s=1,o=!1,r=0,a=Math.PI*2){super(0,t,e,n,s,o,r,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:o,thetaStart:r,thetaLength:a}}static fromJSON(t){return new Os(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class wa extends De{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};const o=[],r=[];a(s),l(n),h(),this.setAttribute("position",new ce(o,3)),this.setAttribute("normal",new ce(o.slice(),3)),this.setAttribute("uv",new ce(r,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(y){const S=new V,M=new V,_=new V;for(let b=0;b<e.length;b+=3)f(e[b+0],S),f(e[b+1],M),f(e[b+2],_),c(S,M,_,y)}function c(y,S,M,_){const b=_+1,E=[];for(let R=0;R<=b;R++){E[R]=[];const w=y.clone().lerp(M,R/b),v=S.clone().lerp(M,R/b),C=b-R;for(let F=0;F<=C;F++)F===0&&R===b?E[R][F]=w:E[R][F]=w.clone().lerp(v,F/C)}for(let R=0;R<b;R++)for(let w=0;w<2*(b-R)-1;w++){const v=Math.floor(w/2);w%2===0?(d(E[R][v+1]),d(E[R+1][v]),d(E[R][v])):(d(E[R][v+1]),d(E[R+1][v+1]),d(E[R+1][v]))}}function l(y){const S=new V;for(let M=0;M<o.length;M+=3)S.x=o[M+0],S.y=o[M+1],S.z=o[M+2],S.normalize().multiplyScalar(y),o[M+0]=S.x,o[M+1]=S.y,o[M+2]=S.z}function h(){const y=new V;for(let S=0;S<o.length;S+=3){y.x=o[S+0],y.y=o[S+1],y.z=o[S+2];const M=g(y)/2/Math.PI+.5,_=p(y)/Math.PI+.5;r.push(M,1-_)}x(),u()}function u(){for(let y=0;y<r.length;y+=6){const S=r[y+0],M=r[y+2],_=r[y+4],b=Math.max(S,M,_),E=Math.min(S,M,_);b>.9&&E<.1&&(S<.2&&(r[y+0]+=1),M<.2&&(r[y+2]+=1),_<.2&&(r[y+4]+=1))}}function d(y){o.push(y.x,y.y,y.z)}function f(y,S){const M=y*3;S.x=t[M+0],S.y=t[M+1],S.z=t[M+2]}function x(){const y=new V,S=new V,M=new V,_=new V,b=new xt,E=new xt,R=new xt;for(let w=0,v=0;w<o.length;w+=9,v+=6){y.set(o[w+0],o[w+1],o[w+2]),S.set(o[w+3],o[w+4],o[w+5]),M.set(o[w+6],o[w+7],o[w+8]),b.set(r[v+0],r[v+1]),E.set(r[v+2],r[v+3]),R.set(r[v+4],r[v+5]),_.copy(y).add(S).add(M).divideScalar(3);const C=g(_);m(b,v+0,y,C),m(E,v+2,S,C),m(R,v+4,M,C)}}function m(y,S,M,_){_<0&&y.x===1&&(r[S]=y.x-1),M.x===0&&M.z===0&&(r[S]=_/2/Math.PI+.5)}function g(y){return Math.atan2(y.z,-y.x)}function p(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new wa(t.vertices,t.indices,t.radius,t.details)}}class ya extends wa{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,s=1/n,o=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-n,0,-s,n,0,s,-n,0,s,n,-s,-n,0,-s,n,0,s,-n,0,s,n,0,-n,0,-s,n,0,-s,-n,0,s,n,0,s],r=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(o,r,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new ya(t.radius,t.detail)}}class Io extends ol{constructor(t){super(t),this.uuid=Si(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){const s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const s=t.holes[e];this.holes.push(new ol().fromJSON(s))}return this}}const Au={triangulate:function(i,t,e=2){const n=t&&t.length,s=n?t[0]*e:i.length;let o=Tc(i,0,s,e,!0);const r=[];if(!o||o.next===o.prev)return r;let a,c,l,h,u,d,f;if(n&&(o=Iu(i,t,o,e)),i.length>80*e){a=l=i[0],c=h=i[1];for(let x=e;x<s;x+=e)u=i[x],d=i[x+1],u<a&&(a=u),d<c&&(c=d),u>l&&(l=u),d>h&&(h=d);f=Math.max(l-a,h-c),f=f!==0?32767/f:0}return As(o,r,e,a,c,f,0),r}};function Tc(i,t,e,n,s){let o,r;if(s===Vu(i,t,e,n)>0)for(o=t;o<e;o+=n)r=rl(o,i[o],i[o+1],r);else for(o=e-n;o>=t;o-=n)r=rl(o,i[o],i[o+1],r);return r&&Lo(r,r.next)&&(Cs(r),r=r.next),r}function Mi(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(Lo(e,e.next)||Ce(e.prev,e,e.next)===0)){if(Cs(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function As(i,t,e,n,s,o,r){if(!i)return;!r&&o&&Ou(i,n,s,o);let a=i,c,l;for(;i.prev!==i.next;){if(c=i.prev,l=i.next,o?Cu(i,n,s,o):Ru(i)){t.push(c.i/e|0),t.push(i.i/e|0),t.push(l.i/e|0),Cs(i),i=l.next,a=l.next;continue}if(i=l,i===a){r?r===1?(i=Pu(Mi(i),t,e),As(i,t,e,n,s,o,2)):r===2&&Du(i,t,e,n,s,o):As(Mi(i),t,e,n,s,o,1);break}}}function Ru(i){const t=i.prev,e=i,n=i.next;if(Ce(t,e,n)>=0)return!1;const s=t.x,o=e.x,r=n.x,a=t.y,c=e.y,l=n.y,h=s<o?s<r?s:r:o<r?o:r,u=a<c?a<l?a:l:c<l?c:l,d=s>o?s>r?s:r:o>r?o:r,f=a>c?a>l?a:l:c>l?c:l;let x=n.next;for(;x!==t;){if(x.x>=h&&x.x<=d&&x.y>=u&&x.y<=f&&Xi(s,a,o,c,r,l,x.x,x.y)&&Ce(x.prev,x,x.next)>=0)return!1;x=x.next}return!0}function Cu(i,t,e,n){const s=i.prev,o=i,r=i.next;if(Ce(s,o,r)>=0)return!1;const a=s.x,c=o.x,l=r.x,h=s.y,u=o.y,d=r.y,f=a<c?a<l?a:l:c<l?c:l,x=h<u?h<d?h:d:u<d?u:d,m=a>c?a>l?a:l:c>l?c:l,g=h>u?h>d?h:d:u>d?u:d,p=ia(f,x,t,e,n),y=ia(m,g,t,e,n);let S=i.prevZ,M=i.nextZ;for(;S&&S.z>=p&&M&&M.z<=y;){if(S.x>=f&&S.x<=m&&S.y>=x&&S.y<=g&&S!==s&&S!==r&&Xi(a,h,c,u,l,d,S.x,S.y)&&Ce(S.prev,S,S.next)>=0||(S=S.prevZ,M.x>=f&&M.x<=m&&M.y>=x&&M.y<=g&&M!==s&&M!==r&&Xi(a,h,c,u,l,d,M.x,M.y)&&Ce(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;S&&S.z>=p;){if(S.x>=f&&S.x<=m&&S.y>=x&&S.y<=g&&S!==s&&S!==r&&Xi(a,h,c,u,l,d,S.x,S.y)&&Ce(S.prev,S,S.next)>=0)return!1;S=S.prevZ}for(;M&&M.z<=y;){if(M.x>=f&&M.x<=m&&M.y>=x&&M.y<=g&&M!==s&&M!==r&&Xi(a,h,c,u,l,d,M.x,M.y)&&Ce(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function Pu(i,t,e){let n=i;do{const s=n.prev,o=n.next.next;!Lo(s,o)&&Ec(s,n,n.next,o)&&Rs(s,o)&&Rs(o,s)&&(t.push(s.i/e|0),t.push(n.i/e|0),t.push(o.i/e|0),Cs(n),Cs(n.next),n=i=o),n=n.next}while(n!==i);return Mi(n)}function Du(i,t,e,n,s,o){let r=i;do{let a=r.next.next;for(;a!==r.prev;){if(r.i!==a.i&&ku(r,a)){let c=Ac(r,a);r=Mi(r,r.next),c=Mi(c,c.next),As(r,t,e,n,s,o,0),As(c,t,e,n,s,o,0);return}a=a.next}r=r.next}while(r!==i)}function Iu(i,t,e,n){const s=[];let o,r,a,c,l;for(o=0,r=t.length;o<r;o++)a=t[o]*n,c=o<r-1?t[o+1]*n:i.length,l=Tc(i,a,c,n,!1),l===l.next&&(l.steiner=!0),s.push(Bu(l));for(s.sort(Lu),o=0;o<s.length;o++)e=Uu(s[o],e);return e}function Lu(i,t){return i.x-t.x}function Uu(i,t){const e=Nu(i,t);if(!e)return t;const n=Ac(e,i);return Mi(n,n.next),Mi(e,e.next)}function Nu(i,t){let e=t,n=-1/0,s;const o=i.x,r=i.y;do{if(r<=e.y&&r>=e.next.y&&e.next.y!==e.y){const d=e.x+(r-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(d<=o&&d>n&&(n=d,s=e.x<e.next.x?e:e.next,d===o))return s}e=e.next}while(e!==t);if(!s)return null;const a=s,c=s.x,l=s.y;let h=1/0,u;e=s;do o>=e.x&&e.x>=c&&o!==e.x&&Xi(r<l?o:n,r,c,l,r<l?n:o,r,e.x,e.y)&&(u=Math.abs(r-e.y)/(o-e.x),Rs(e,i)&&(u<h||u===h&&(e.x>s.x||e.x===s.x&&Fu(s,e)))&&(s=e,h=u)),e=e.next;while(e!==a);return s}function Fu(i,t){return Ce(i.prev,i,t.prev)<0&&Ce(t.next,i,i.next)<0}function Ou(i,t,e,n){let s=i;do s.z===0&&(s.z=ia(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,zu(s)}function zu(i){let t,e,n,s,o,r,a,c,l=1;do{for(e=i,i=null,o=null,r=0;e;){for(r++,n=e,a=0,t=0;t<l&&(a++,n=n.nextZ,!!n);t++);for(c=l;a>0||c>0&&n;)a!==0&&(c===0||!n||e.z<=n.z)?(s=e,e=e.nextZ,a--):(s=n,n=n.nextZ,c--),o?o.nextZ=s:i=s,s.prevZ=o,o=s;e=n}o.nextZ=null,l*=2}while(r>1);return i}function ia(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function Bu(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function Xi(i,t,e,n,s,o,r,a){return(s-r)*(t-a)>=(i-r)*(o-a)&&(i-r)*(n-a)>=(e-r)*(t-a)&&(e-r)*(o-a)>=(s-r)*(n-a)}function ku(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!Hu(i,t)&&(Rs(i,t)&&Rs(t,i)&&Gu(i,t)&&(Ce(i.prev,i,t.prev)||Ce(i,t.prev,t))||Lo(i,t)&&Ce(i.prev,i,i.next)>0&&Ce(t.prev,t,t.next)>0)}function Ce(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function Lo(i,t){return i.x===t.x&&i.y===t.y}function Ec(i,t,e,n){const s=ro(Ce(i,t,e)),o=ro(Ce(i,t,n)),r=ro(Ce(e,n,i)),a=ro(Ce(e,n,t));return!!(s!==o&&r!==a||s===0&&oo(i,e,t)||o===0&&oo(i,n,t)||r===0&&oo(e,i,n)||a===0&&oo(e,t,n))}function oo(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function ro(i){return i>0?1:i<0?-1:0}function Hu(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&Ec(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function Rs(i,t){return Ce(i.prev,i,i.next)<0?Ce(i,t,i.next)>=0&&Ce(i,i.prev,t)>=0:Ce(i,t,i.prev)<0||Ce(i,i.next,t)<0}function Gu(i,t){let e=i,n=!1;const s=(i.x+t.x)/2,o=(i.y+t.y)/2;do e.y>o!=e.next.y>o&&e.next.y!==e.y&&s<(e.next.x-e.x)*(o-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function Ac(i,t){const e=new sa(i.i,i.x,i.y),n=new sa(t.i,t.x,t.y),s=i.next,o=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,o.next=n,n.prev=o,n}function rl(i,t,e,n){const s=new sa(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Cs(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function sa(i,t,e){this.i=i,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function Vu(i,t,e,n){let s=0;for(let o=t,r=e-n;o<e;o+=n)s+=(i[r]-i[o])*(i[o+1]+i[r+1]),r=o;return s}class ti{static area(t){const e=t.length;let n=0;for(let s=e-1,o=0;o<e;s=o++)n+=t[s].x*t[o].y-t[o].x*t[s].y;return n*.5}static isClockWise(t){return ti.area(t)<0}static triangulateShape(t,e){const n=[],s=[],o=[];al(t),ll(n,t);let r=t.length;e.forEach(al);for(let c=0;c<e.length;c++)s.push(r),r+=e[c].length,ll(n,e[c]);const a=Au.triangulate(n,s);for(let c=0;c<a.length;c+=3)o.push(a.slice(c,c+3));return o}}function al(i){const t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function ll(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}class Ps extends De{constructor(t=new Io([new xt(.5,.5),new xt(-.5,.5),new xt(-.5,-.5),new xt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const n=this,s=[],o=[];for(let a=0,c=t.length;a<c;a++){const l=t[a];r(l)}this.setAttribute("position",new ce(s,3)),this.setAttribute("uv",new ce(o,2)),this.computeVertexNormals();function r(a){const c=[],l=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1;let d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,x=e.bevelSize!==void 0?e.bevelSize:f-.1,m=e.bevelOffset!==void 0?e.bevelOffset:0,g=e.bevelSegments!==void 0?e.bevelSegments:3;const p=e.extrudePath,y=e.UVGenerator!==void 0?e.UVGenerator:Wu;let S,M=!1,_,b,E,R;p&&(S=p.getSpacedPoints(h),M=!0,d=!1,_=p.computeFrenetFrames(h,!1),b=new V,E=new V,R=new V),d||(g=0,f=0,x=0,m=0);const w=a.extractPoints(l);let v=w.shape;const C=w.holes;if(!ti.isClockWise(v)){v=v.reverse();for(let et=0,st=C.length;et<st;et++){const L=C[et];ti.isClockWise(L)&&(C[et]=L.reverse())}}const U=ti.triangulateShape(v,C),O=v;for(let et=0,st=C.length;et<st;et++){const L=C[et];v=v.concat(L)}function z(et,st,L){return st||console.error("THREE.ExtrudeGeometry: vec does not exist"),et.clone().addScaledVector(st,L)}const W=v.length,G=U.length;function k(et,st,L){let Lt,nt,gt;const at=et.x-st.x,At=et.y-st.y,vt=L.x-et.x,I=L.y-et.y,A=at*at+At*At,Y=at*I-At*vt;if(Math.abs(Y)>Number.EPSILON){const it=Math.sqrt(A),ct=Math.sqrt(vt*vt+I*I),rt=st.x-At/it,Dt=st.y+at/it,wt=L.x-I/ct,bt=L.y+vt/ct,Kt=((wt-rt)*I-(bt-Dt)*vt)/(at*I-At*vt);Lt=rt+at*Kt-et.x,nt=Dt+At*Kt-et.y;const mt=Lt*Lt+nt*nt;if(mt<=2)return new xt(Lt,nt);gt=Math.sqrt(mt/2)}else{let it=!1;at>Number.EPSILON?vt>Number.EPSILON&&(it=!0):at<-Number.EPSILON?vt<-Number.EPSILON&&(it=!0):Math.sign(At)===Math.sign(I)&&(it=!0),it?(Lt=-At,nt=at,gt=Math.sqrt(A)):(Lt=at,nt=At,gt=Math.sqrt(A/2))}return new xt(Lt/gt,nt/gt)}const q=[];for(let et=0,st=O.length,L=st-1,Lt=et+1;et<st;et++,L++,Lt++)L===st&&(L=0),Lt===st&&(Lt=0),q[et]=k(O[et],O[L],O[Lt]);const j=[];let ut,Mt=q.concat();for(let et=0,st=C.length;et<st;et++){const L=C[et];ut=[];for(let Lt=0,nt=L.length,gt=nt-1,at=Lt+1;Lt<nt;Lt++,gt++,at++)gt===nt&&(gt=0),at===nt&&(at=0),ut[Lt]=k(L[Lt],L[gt],L[at]);j.push(ut),Mt=Mt.concat(ut)}for(let et=0;et<g;et++){const st=et/g,L=f*Math.cos(st*Math.PI/2),Lt=x*Math.sin(st*Math.PI/2)+m;for(let nt=0,gt=O.length;nt<gt;nt++){const at=z(O[nt],q[nt],Lt);ot(at.x,at.y,-L)}for(let nt=0,gt=C.length;nt<gt;nt++){const at=C[nt];ut=j[nt];for(let At=0,vt=at.length;At<vt;At++){const I=z(at[At],ut[At],Lt);ot(I.x,I.y,-L)}}}const Et=x+m;for(let et=0;et<W;et++){const st=d?z(v[et],Mt[et],Et):v[et];M?(E.copy(_.normals[0]).multiplyScalar(st.x),b.copy(_.binormals[0]).multiplyScalar(st.y),R.copy(S[0]).add(E).add(b),ot(R.x,R.y,R.z)):ot(st.x,st.y,0)}for(let et=1;et<=h;et++)for(let st=0;st<W;st++){const L=d?z(v[st],Mt[st],Et):v[st];M?(E.copy(_.normals[et]).multiplyScalar(L.x),b.copy(_.binormals[et]).multiplyScalar(L.y),R.copy(S[et]).add(E).add(b),ot(R.x,R.y,R.z)):ot(L.x,L.y,u/h*et)}for(let et=g-1;et>=0;et--){const st=et/g,L=f*Math.cos(st*Math.PI/2),Lt=x*Math.sin(st*Math.PI/2)+m;for(let nt=0,gt=O.length;nt<gt;nt++){const at=z(O[nt],q[nt],Lt);ot(at.x,at.y,u+L)}for(let nt=0,gt=C.length;nt<gt;nt++){const at=C[nt];ut=j[nt];for(let At=0,vt=at.length;At<vt;At++){const I=z(at[At],ut[At],Lt);M?ot(I.x,I.y+S[h-1].y,S[h-1].x+L):ot(I.x,I.y,u+L)}}}J(),ft();function J(){const et=s.length/3;if(d){let st=0,L=W*st;for(let Lt=0;Lt<G;Lt++){const nt=U[Lt];yt(nt[2]+L,nt[1]+L,nt[0]+L)}st=h+g*2,L=W*st;for(let Lt=0;Lt<G;Lt++){const nt=U[Lt];yt(nt[0]+L,nt[1]+L,nt[2]+L)}}else{for(let st=0;st<G;st++){const L=U[st];yt(L[2],L[1],L[0])}for(let st=0;st<G;st++){const L=U[st];yt(L[0]+W*h,L[1]+W*h,L[2]+W*h)}}n.addGroup(et,s.length/3-et,0)}function ft(){const et=s.length/3;let st=0;ht(O,st),st+=O.length;for(let L=0,Lt=C.length;L<Lt;L++){const nt=C[L];ht(nt,st),st+=nt.length}n.addGroup(et,s.length/3-et,1)}function ht(et,st){let L=et.length;for(;--L>=0;){const Lt=L;let nt=L-1;nt<0&&(nt=et.length-1);for(let gt=0,at=h+g*2;gt<at;gt++){const At=W*gt,vt=W*(gt+1),I=st+Lt+At,A=st+nt+At,Y=st+nt+vt,it=st+Lt+vt;Pt(I,A,Y,it)}}}function ot(et,st,L){c.push(et),c.push(st),c.push(L)}function yt(et,st,L){Tt(et),Tt(st),Tt(L);const Lt=s.length/3,nt=y.generateTopUV(n,s,Lt-3,Lt-2,Lt-1);zt(nt[0]),zt(nt[1]),zt(nt[2])}function Pt(et,st,L,Lt){Tt(et),Tt(st),Tt(Lt),Tt(st),Tt(L),Tt(Lt);const nt=s.length/3,gt=y.generateSideWallUV(n,s,nt-6,nt-3,nt-2,nt-1);zt(gt[0]),zt(gt[1]),zt(gt[3]),zt(gt[1]),zt(gt[2]),zt(gt[3])}function Tt(et){s.push(c[et*3+0]),s.push(c[et*3+1]),s.push(c[et*3+2])}function zt(et){o.push(et.x),o.push(et.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return Xu(e,n,t)}static fromJSON(t,e){const n=[];for(let o=0,r=t.shapes.length;o<r;o++){const a=e[t.shapes[o]];n.push(a)}const s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new na[s.type]().fromJSON(s)),new Ps(n,t.options)}}const Wu={generateTopUV:function(i,t,e,n,s){const o=t[e*3],r=t[e*3+1],a=t[n*3],c=t[n*3+1],l=t[s*3],h=t[s*3+1];return[new xt(o,r),new xt(a,c),new xt(l,h)]},generateSideWallUV:function(i,t,e,n,s,o){const r=t[e*3],a=t[e*3+1],c=t[e*3+2],l=t[n*3],h=t[n*3+1],u=t[n*3+2],d=t[s*3],f=t[s*3+1],x=t[s*3+2],m=t[o*3],g=t[o*3+1],p=t[o*3+2];return Math.abs(a-h)<Math.abs(r-l)?[new xt(r,1-c),new xt(l,1-u),new xt(d,1-x),new xt(m,1-p)]:[new xt(a,1-c),new xt(h,1-u),new xt(f,1-x),new xt(g,1-p)]}};function Xu(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){const o=i[n];e.shapes.push(o.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class Wt extends De{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const o=t/2,r=e/2,a=Math.floor(n),c=Math.floor(s),l=a+1,h=c+1,u=t/a,d=e/c,f=[],x=[],m=[],g=[];for(let p=0;p<h;p++){const y=p*d-r;for(let S=0;S<l;S++){const M=S*u-o;x.push(M,-y,0),m.push(0,0,1),g.push(S/a),g.push(1-p/c)}}for(let p=0;p<c;p++)for(let y=0;y<a;y++){const S=y+l*p,M=y+l*(p+1),_=y+1+l*(p+1),b=y+1+l*p;f.push(S,M,b),f.push(M,_,b)}this.setIndex(f),this.setAttribute("position",new ce(x,3)),this.setAttribute("normal",new ce(m,3)),this.setAttribute("uv",new ce(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Wt(t.width,t.height,t.widthSegments,t.heightSegments)}}class ba extends De{constructor(t=new Io([new xt(0,.5),new xt(-.5,-.5),new xt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const n=[],s=[],o=[],r=[];let a=0,c=0;if(Array.isArray(t)===!1)l(t);else for(let h=0;h<t.length;h++)l(t[h]),this.addGroup(a,c,h),a+=c,c=0;this.setIndex(n),this.setAttribute("position",new ce(s,3)),this.setAttribute("normal",new ce(o,3)),this.setAttribute("uv",new ce(r,2));function l(h){const u=s.length/3,d=h.extractPoints(e);let f=d.shape;const x=d.holes;ti.isClockWise(f)===!1&&(f=f.reverse());for(let g=0,p=x.length;g<p;g++){const y=x[g];ti.isClockWise(y)===!0&&(x[g]=y.reverse())}const m=ti.triangulateShape(f,x);for(let g=0,p=x.length;g<p;g++){const y=x[g];f=f.concat(y)}for(let g=0,p=f.length;g<p;g++){const y=f[g];s.push(y.x,y.y,0),o.push(0,0,1),r.push(y.x,y.y)}for(let g=0,p=m.length;g<p;g++){const y=m[g],S=y[0]+u,M=y[1]+u,_=y[2]+u;n.push(S,M,_),c+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return Yu(e,t)}static fromJSON(t,e){const n=[];for(let s=0,o=t.shapes.length;s<o;s++){const r=e[t.shapes[s]];n.push(r)}return new ba(n,t.curveSegments)}}function Yu(i,t){if(t.shapes=[],Array.isArray(i))for(let e=0,n=i.length;e<n;e++){const s=i[e];t.shapes.push(s.uuid)}else t.shapes.push(i.uuid);return t}class Ds extends De{constructor(t=1,e=32,n=16,s=0,o=Math.PI*2,r=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:o,thetaStart:r,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const c=Math.min(r+a,Math.PI);let l=0;const h=[],u=new V,d=new V,f=[],x=[],m=[],g=[];for(let p=0;p<=n;p++){const y=[],S=p/n;let M=0;p===0&&r===0?M=.5/e:p===n&&c===Math.PI&&(M=-.5/e);for(let _=0;_<=e;_++){const b=_/e;u.x=-t*Math.cos(s+b*o)*Math.sin(r+S*a),u.y=t*Math.cos(r+S*a),u.z=t*Math.sin(s+b*o)*Math.sin(r+S*a),x.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),g.push(b+M,1-S),y.push(l++)}h.push(y)}for(let p=0;p<n;p++)for(let y=0;y<e;y++){const S=h[p][y+1],M=h[p][y],_=h[p+1][y],b=h[p+1][y+1];(p!==0||r>0)&&f.push(S,M,b),(p!==n-1||c<Math.PI)&&f.push(M,_,b)}this.setIndex(f),this.setAttribute("position",new ce(x,3)),this.setAttribute("normal",new ce(m,3)),this.setAttribute("uv",new ce(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ds(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Is extends De{constructor(t=1,e=.4,n=12,s=48,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:o},n=Math.floor(n),s=Math.floor(s);const r=[],a=[],c=[],l=[],h=new V,u=new V,d=new V;for(let f=0;f<=n;f++)for(let x=0;x<=s;x++){const m=x/s*o,g=f/n*Math.PI*2;u.x=(t+e*Math.cos(g))*Math.cos(m),u.y=(t+e*Math.cos(g))*Math.sin(m),u.z=e*Math.sin(g),a.push(u.x,u.y,u.z),h.x=t*Math.cos(m),h.y=t*Math.sin(m),d.subVectors(u,h).normalize(),c.push(d.x,d.y,d.z),l.push(x/s),l.push(f/n)}for(let f=1;f<=n;f++)for(let x=1;x<=s;x++){const m=(s+1)*f+x-1,g=(s+1)*(f-1)+x-1,p=(s+1)*(f-1)+x,y=(s+1)*f+x;r.push(m,g,y),r.push(g,p,y)}this.setIndex(r),this.setAttribute("position",new ce(a,3)),this.setAttribute("normal",new ce(c,3)),this.setAttribute("uv",new ce(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Is(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class qu extends Ze{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class dt extends Fs{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ht(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ht(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ac,this.normalScale=new xt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Sn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Wn extends dt{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new xt(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return le(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Ht(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Ht(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Ht(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}}class Zu extends Fs{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=dh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class $u extends Fs{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const cl={enabled:!1,files:{},add:function(i,t){this.enabled!==!1&&(this.files[i]=t)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};class Ku{constructor(t,e,n){const s=this;let o=!1,r=0,a=0,c;const l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){a++,o===!1&&s.onStart!==void 0&&s.onStart(h,r,a),o=!0},this.itemEnd=function(h){r++,s.onProgress!==void 0&&s.onProgress(h,r,a),r===a&&(o=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){const u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=l.length;u<d;u+=2){const f=l[u],x=l[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return x}return null}}}const Ju=new Ku;class Ta{constructor(t){this.manager=t!==void 0?t:Ju,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){const n=this;return new Promise(function(s,o){n.load(t,s,e,o)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}}Ta.DEFAULT_MATERIAL_NAME="__DEFAULT";class ju extends Ta{constructor(t){super(t)}load(t,e,n,s){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);const o=this,r=cl.get(t);if(r!==void 0)return o.manager.itemStart(t),setTimeout(function(){e&&e(r),o.manager.itemEnd(t)},0),r;const a=Ts("img");function c(){h(),cl.add(t,this),e&&e(this),o.manager.itemEnd(t)}function l(u){h(),s&&s(u),o.manager.itemError(t),o.manager.itemEnd(t)}function h(){a.removeEventListener("load",c,!1),a.removeEventListener("error",l,!1)}return a.addEventListener("load",c,!1),a.addEventListener("error",l,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),o.manager.itemStart(t),a.src=t,a}}class Ea extends Ta{constructor(t){super(t)}load(t,e,n,s){const o=new Ve,r=new ju(this.manager);return r.setCrossOrigin(this.crossOrigin),r.setPath(this.path),r.load(t,function(a){o.image=a,o.needsUpdate=!0,e!==void 0&&e(o)},n,s),o}}class Rc extends Ne{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Ht(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class Qu extends Rc{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ne.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ht(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const rr=new ye,hl=new V,ul=new V;class td{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new xt(512,512),this.map=null,this.mapPass=null,this.matrix=new ye,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new _a,this._frameExtents=new xt(1,1),this._viewportCount=1,this._viewports=[new Re(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;hl.setFromMatrixPosition(t.matrixWorld),e.position.copy(hl),ul.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(ul),e.updateMatrixWorld(),rr.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(rr),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(rr)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class Aa extends xc{constructor(t=-1,e=1,n=1,s=-1,o=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=o,this.far=r,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,o,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=o,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let o=n-t,r=n+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;o+=l*this.view.offsetX,r=o+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(o,r,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class ed extends td{constructor(){super(new Aa(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class dl extends Rc{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ne.DEFAULT_UP),this.updateMatrix(),this.target=new Ne,this.shadow=new ed}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class nd extends dn{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class id{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=fl(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const e=fl();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}}function fl(){return performance.now()}function pl(i,t,e,n){const s=sd(n);switch(e){case ec:return i*t;case ic:return i*t;case sc:return i*t*2;case fa:return i*t/s.components*s.byteLength;case pa:return i*t/s.components*s.byteLength;case oc:return i*t*2/s.components*s.byteLength;case ma:return i*t*2/s.components*s.byteLength;case nc:return i*t*3/s.components*s.byteLength;case _n:return i*t*4/s.components*s.byteLength;case ga:return i*t*4/s.components*s.byteLength;case _o:case Mo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case So:case wo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Dr:case Lr:return Math.max(i,16)*Math.max(t,8)/4;case Pr:case Ir:return Math.max(i,8)*Math.max(t,8)/2;case Ur:case Nr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Fr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Or:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case zr:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Br:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case kr:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Hr:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Gr:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Vr:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Wr:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Xr:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Yr:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case qr:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Zr:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case $r:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Kr:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case yo:case Jr:case jr:return Math.ceil(i/4)*Math.ceil(t/4)*16;case rc:case Qr:return Math.ceil(i/4)*Math.ceil(t/4)*8;case ta:case ea:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function sd(i){switch(i){case Xn:case jl:return{byteLength:1,components:1};case ys:case Ql:case Gn:return{byteLength:2,components:1};case ua:case da:return{byteLength:2,components:4};case _i:case ha:case Cn:return{byteLength:4,components:1};case tc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:la}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=la);/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Cc(){let i=null,t=!1,e=null,n=null;function s(o,r){e(o,r),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(o){e=o},setContext:function(o){i=o}}}function od(i){const t=new WeakMap;function e(a,c){const l=a.array,h=a.usage,u=l.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,l,h),a.onUploadCallback();let f;if(l instanceof Float32Array)f=i.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=i.SHORT;else if(l instanceof Uint32Array)f=i.UNSIGNED_INT;else if(l instanceof Int32Array)f=i.INT;else if(l instanceof Int8Array)f=i.BYTE;else if(l instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,c,l){const h=c.array,u=c.updateRanges;if(i.bindBuffer(l,a),u.length===0)i.bufferSubData(l,0,h);else{u.sort((f,x)=>f.start-x.start);let d=0;for(let f=1;f<u.length;f++){const x=u[d],m=u[f];m.start<=x.start+x.count+1?x.count=Math.max(x.count,m.start+m.count-x.start):(++d,u[d]=m)}u.length=d+1;for(let f=0,x=u.length;f<x;f++){const m=u[f];i.bufferSubData(l,m.start*h.BYTES_PER_ELEMENT,h,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function o(a){a.isInterleavedBufferAttribute&&(a=a.data);const c=t.get(a);c&&(i.deleteBuffer(c.buffer),t.delete(a))}function r(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const l=t.get(a);if(l===void 0)t.set(a,e(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:o,update:r}}var rd=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,ad=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,ld=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,cd=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,hd=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,ud=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,dd=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,fd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,pd=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,md=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,gd=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,xd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,vd=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,_d=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Md=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Sd=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,wd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,yd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,bd=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Td=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Ed=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Ad=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Rd=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Cd=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Pd=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Dd=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Id=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ld=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Ud=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Nd=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Fd="gl_FragColor = linearToOutputTexel( gl_FragColor );",Od=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,zd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Bd=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,kd=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Hd=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Gd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Vd=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Wd=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Xd=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Yd=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,qd=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Zd=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,$d=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Kd=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Jd=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,jd=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Qd=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,tf=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,ef=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,nf=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,sf=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,of=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,rf=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,af=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lf=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,cf=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,hf=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,uf=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,df=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,ff=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,pf=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,mf=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,gf=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,xf=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,vf=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,_f=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Mf=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Sf=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,wf=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,yf=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,bf=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Tf=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Ef=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Af=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Rf=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Cf=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Pf=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Df=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,If=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Lf=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Uf=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Nf=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Ff=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Of=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,zf=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Bf=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,kf=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Hf=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Gf=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Vf=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Wf=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Xf=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Yf=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,qf=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Zf=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,$f=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Kf=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Jf=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,jf=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Qf=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,tp=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,ep=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,np=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,ip=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,sp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,op=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const rp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,ap=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,lp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cp=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,hp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,up=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,dp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,fp=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,pp=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,mp=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,gp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,xp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,vp=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,_p=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Mp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Sp=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,wp=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,yp=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,bp=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Tp=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ep=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Ap=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Rp=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Cp=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Pp=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Dp=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ip=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Lp=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Up=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Np=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Fp=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Op=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,zp=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Bp=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ae={alphahash_fragment:rd,alphahash_pars_fragment:ad,alphamap_fragment:ld,alphamap_pars_fragment:cd,alphatest_fragment:hd,alphatest_pars_fragment:ud,aomap_fragment:dd,aomap_pars_fragment:fd,batching_pars_vertex:pd,batching_vertex:md,begin_vertex:gd,beginnormal_vertex:xd,bsdfs:vd,iridescence_fragment:_d,bumpmap_pars_fragment:Md,clipping_planes_fragment:Sd,clipping_planes_pars_fragment:wd,clipping_planes_pars_vertex:yd,clipping_planes_vertex:bd,color_fragment:Td,color_pars_fragment:Ed,color_pars_vertex:Ad,color_vertex:Rd,common:Cd,cube_uv_reflection_fragment:Pd,defaultnormal_vertex:Dd,displacementmap_pars_vertex:Id,displacementmap_vertex:Ld,emissivemap_fragment:Ud,emissivemap_pars_fragment:Nd,colorspace_fragment:Fd,colorspace_pars_fragment:Od,envmap_fragment:zd,envmap_common_pars_fragment:Bd,envmap_pars_fragment:kd,envmap_pars_vertex:Hd,envmap_physical_pars_fragment:jd,envmap_vertex:Gd,fog_vertex:Vd,fog_pars_vertex:Wd,fog_fragment:Xd,fog_pars_fragment:Yd,gradientmap_pars_fragment:qd,lightmap_pars_fragment:Zd,lights_lambert_fragment:$d,lights_lambert_pars_fragment:Kd,lights_pars_begin:Jd,lights_toon_fragment:Qd,lights_toon_pars_fragment:tf,lights_phong_fragment:ef,lights_phong_pars_fragment:nf,lights_physical_fragment:sf,lights_physical_pars_fragment:of,lights_fragment_begin:rf,lights_fragment_maps:af,lights_fragment_end:lf,logdepthbuf_fragment:cf,logdepthbuf_pars_fragment:hf,logdepthbuf_pars_vertex:uf,logdepthbuf_vertex:df,map_fragment:ff,map_pars_fragment:pf,map_particle_fragment:mf,map_particle_pars_fragment:gf,metalnessmap_fragment:xf,metalnessmap_pars_fragment:vf,morphinstance_vertex:_f,morphcolor_vertex:Mf,morphnormal_vertex:Sf,morphtarget_pars_vertex:wf,morphtarget_vertex:yf,normal_fragment_begin:bf,normal_fragment_maps:Tf,normal_pars_fragment:Ef,normal_pars_vertex:Af,normal_vertex:Rf,normalmap_pars_fragment:Cf,clearcoat_normal_fragment_begin:Pf,clearcoat_normal_fragment_maps:Df,clearcoat_pars_fragment:If,iridescence_pars_fragment:Lf,opaque_fragment:Uf,packing:Nf,premultiplied_alpha_fragment:Ff,project_vertex:Of,dithering_fragment:zf,dithering_pars_fragment:Bf,roughnessmap_fragment:kf,roughnessmap_pars_fragment:Hf,shadowmap_pars_fragment:Gf,shadowmap_pars_vertex:Vf,shadowmap_vertex:Wf,shadowmask_pars_fragment:Xf,skinbase_vertex:Yf,skinning_pars_vertex:qf,skinning_vertex:Zf,skinnormal_vertex:$f,specularmap_fragment:Kf,specularmap_pars_fragment:Jf,tonemapping_fragment:jf,tonemapping_pars_fragment:Qf,transmission_fragment:tp,transmission_pars_fragment:ep,uv_pars_fragment:np,uv_pars_vertex:ip,uv_vertex:sp,worldpos_vertex:op,background_vert:rp,background_frag:ap,backgroundCube_vert:lp,backgroundCube_frag:cp,cube_vert:hp,cube_frag:up,depth_vert:dp,depth_frag:fp,distanceRGBA_vert:pp,distanceRGBA_frag:mp,equirect_vert:gp,equirect_frag:xp,linedashed_vert:vp,linedashed_frag:_p,meshbasic_vert:Mp,meshbasic_frag:Sp,meshlambert_vert:wp,meshlambert_frag:yp,meshmatcap_vert:bp,meshmatcap_frag:Tp,meshnormal_vert:Ep,meshnormal_frag:Ap,meshphong_vert:Rp,meshphong_frag:Cp,meshphysical_vert:Pp,meshphysical_frag:Dp,meshtoon_vert:Ip,meshtoon_frag:Lp,points_vert:Up,points_frag:Np,shadow_vert:Fp,shadow_frag:Op,sprite_vert:zp,sprite_frag:Bp},Nt={common:{diffuse:{value:new Ht(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new re},alphaMap:{value:null},alphaMapTransform:{value:new re},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new re}},envmap:{envMap:{value:null},envMapRotation:{value:new re},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new re}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new re}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new re},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new re},normalScale:{value:new xt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new re},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new re}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new re}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new re}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ht(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ht(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new re},alphaTest:{value:0},uvTransform:{value:new re}},sprite:{diffuse:{value:new Ht(16777215)},opacity:{value:1},center:{value:new xt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new re},alphaMap:{value:null},alphaMapTransform:{value:new re},alphaTest:{value:0}}},En={basic:{uniforms:je([Nt.common,Nt.specularmap,Nt.envmap,Nt.aomap,Nt.lightmap,Nt.fog]),vertexShader:ae.meshbasic_vert,fragmentShader:ae.meshbasic_frag},lambert:{uniforms:je([Nt.common,Nt.specularmap,Nt.envmap,Nt.aomap,Nt.lightmap,Nt.emissivemap,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,Nt.fog,Nt.lights,{emissive:{value:new Ht(0)}}]),vertexShader:ae.meshlambert_vert,fragmentShader:ae.meshlambert_frag},phong:{uniforms:je([Nt.common,Nt.specularmap,Nt.envmap,Nt.aomap,Nt.lightmap,Nt.emissivemap,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,Nt.fog,Nt.lights,{emissive:{value:new Ht(0)},specular:{value:new Ht(1118481)},shininess:{value:30}}]),vertexShader:ae.meshphong_vert,fragmentShader:ae.meshphong_frag},standard:{uniforms:je([Nt.common,Nt.envmap,Nt.aomap,Nt.lightmap,Nt.emissivemap,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,Nt.roughnessmap,Nt.metalnessmap,Nt.fog,Nt.lights,{emissive:{value:new Ht(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ae.meshphysical_vert,fragmentShader:ae.meshphysical_frag},toon:{uniforms:je([Nt.common,Nt.aomap,Nt.lightmap,Nt.emissivemap,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,Nt.gradientmap,Nt.fog,Nt.lights,{emissive:{value:new Ht(0)}}]),vertexShader:ae.meshtoon_vert,fragmentShader:ae.meshtoon_frag},matcap:{uniforms:je([Nt.common,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,Nt.fog,{matcap:{value:null}}]),vertexShader:ae.meshmatcap_vert,fragmentShader:ae.meshmatcap_frag},points:{uniforms:je([Nt.points,Nt.fog]),vertexShader:ae.points_vert,fragmentShader:ae.points_frag},dashed:{uniforms:je([Nt.common,Nt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ae.linedashed_vert,fragmentShader:ae.linedashed_frag},depth:{uniforms:je([Nt.common,Nt.displacementmap]),vertexShader:ae.depth_vert,fragmentShader:ae.depth_frag},normal:{uniforms:je([Nt.common,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,{opacity:{value:1}}]),vertexShader:ae.meshnormal_vert,fragmentShader:ae.meshnormal_frag},sprite:{uniforms:je([Nt.sprite,Nt.fog]),vertexShader:ae.sprite_vert,fragmentShader:ae.sprite_frag},background:{uniforms:{uvTransform:{value:new re},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ae.background_vert,fragmentShader:ae.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new re}},vertexShader:ae.backgroundCube_vert,fragmentShader:ae.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ae.cube_vert,fragmentShader:ae.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ae.equirect_vert,fragmentShader:ae.equirect_frag},distanceRGBA:{uniforms:je([Nt.common,Nt.displacementmap,{referencePosition:{value:new V},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ae.distanceRGBA_vert,fragmentShader:ae.distanceRGBA_frag},shadow:{uniforms:je([Nt.lights,Nt.fog,{color:{value:new Ht(0)},opacity:{value:1}}]),vertexShader:ae.shadow_vert,fragmentShader:ae.shadow_frag}};En.physical={uniforms:je([En.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new re},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new re},clearcoatNormalScale:{value:new xt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new re},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new re},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new re},sheen:{value:0},sheenColor:{value:new Ht(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new re},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new re},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new re},transmissionSamplerSize:{value:new xt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new re},attenuationDistance:{value:0},attenuationColor:{value:new Ht(0)},specularColor:{value:new Ht(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new re},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new re},anisotropyVector:{value:new xt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new re}}]),vertexShader:ae.meshphysical_vert,fragmentShader:ae.meshphysical_frag};const ao={r:0,b:0,g:0},ci=new Sn,kp=new ye;function Hp(i,t,e,n,s,o,r){const a=new Ht(0);let c=o===!0?0:1,l,h,u=null,d=0,f=null;function x(S){let M=S.isScene===!0?S.background:null;return M&&M.isTexture&&(M=(S.backgroundBlurriness>0?e:t).get(M)),M}function m(S){let M=!1;const _=x(S);_===null?p(a,c):_&&_.isColor&&(p(_,1),M=!0);const b=i.xr.getEnvironmentBlendMode();b==="additive"?n.buffers.color.setClear(0,0,0,1,r):b==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,r),(i.autoClear||M)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function g(S,M){const _=x(M);_&&(_.isCubeTexture||_.mapping===Po)?(h===void 0&&(h=new P(new B(1,1,1),new Ze({name:"BackgroundCubeMaterial",uniforms:is(En.backgroundCube.uniforms),vertexShader:En.backgroundCube.vertexShader,fragmentShader:En.backgroundCube.fragmentShader,side:Qe,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(b,E,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),ci.copy(M.backgroundRotation),ci.x*=-1,ci.y*=-1,ci.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(ci.y*=-1,ci.z*=-1),h.material.uniforms.envMap.value=_,h.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(kp.makeRotationFromEuler(ci)),h.material.toneMapped=ue.getTransfer(_.colorSpace)!==Me,(u!==_||d!==_.version||f!==i.toneMapping)&&(h.material.needsUpdate=!0,u=_,d=_.version,f=i.toneMapping),h.layers.enableAll(),S.unshift(h,h.geometry,h.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new P(new Wt(2,2),new Ze({name:"BackgroundMaterial",uniforms:is(En.background.uniforms),vertexShader:En.background.vertexShader,fragmentShader:En.background.fragmentShader,side:ni,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=ue.getTransfer(_.colorSpace)!==Me,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(u!==_||d!==_.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,u=_,d=_.version,f=i.toneMapping),l.layers.enableAll(),S.unshift(l,l.geometry,l.material,0,0,null))}function p(S,M){S.getRGB(ao,gc(i)),n.buffers.color.setClear(ao.r,ao.g,ao.b,M,r)}function y(){h!==void 0&&(h.geometry.dispose(),h.material.dispose()),l!==void 0&&(l.geometry.dispose(),l.material.dispose())}return{getClearColor:function(){return a},setClearColor:function(S,M=1){a.set(S),c=M,p(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(S){c=S,p(a,c)},render:m,addToRenderList:g,dispose:y}}function Gp(i,t){const e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null);let o=s,r=!1;function a(v,C,F,U,O){let z=!1;const W=u(U,F,C);o!==W&&(o=W,l(o.object)),z=f(v,U,F,O),z&&x(v,U,F,O),O!==null&&t.update(O,i.ELEMENT_ARRAY_BUFFER),(z||r)&&(r=!1,M(v,C,F,U),O!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(O).buffer))}function c(){return i.createVertexArray()}function l(v){return i.bindVertexArray(v)}function h(v){return i.deleteVertexArray(v)}function u(v,C,F){const U=F.wireframe===!0;let O=n[v.id];O===void 0&&(O={},n[v.id]=O);let z=O[C.id];z===void 0&&(z={},O[C.id]=z);let W=z[U];return W===void 0&&(W=d(c()),z[U]=W),W}function d(v){const C=[],F=[],U=[];for(let O=0;O<e;O++)C[O]=0,F[O]=0,U[O]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:F,attributeDivisors:U,object:v,attributes:{},index:null}}function f(v,C,F,U){const O=o.attributes,z=C.attributes;let W=0;const G=F.getAttributes();for(const k in G)if(G[k].location>=0){const j=O[k];let ut=z[k];if(ut===void 0&&(k==="instanceMatrix"&&v.instanceMatrix&&(ut=v.instanceMatrix),k==="instanceColor"&&v.instanceColor&&(ut=v.instanceColor)),j===void 0||j.attribute!==ut||ut&&j.data!==ut.data)return!0;W++}return o.attributesNum!==W||o.index!==U}function x(v,C,F,U){const O={},z=C.attributes;let W=0;const G=F.getAttributes();for(const k in G)if(G[k].location>=0){let j=z[k];j===void 0&&(k==="instanceMatrix"&&v.instanceMatrix&&(j=v.instanceMatrix),k==="instanceColor"&&v.instanceColor&&(j=v.instanceColor));const ut={};ut.attribute=j,j&&j.data&&(ut.data=j.data),O[k]=ut,W++}o.attributes=O,o.attributesNum=W,o.index=U}function m(){const v=o.newAttributes;for(let C=0,F=v.length;C<F;C++)v[C]=0}function g(v){p(v,0)}function p(v,C){const F=o.newAttributes,U=o.enabledAttributes,O=o.attributeDivisors;F[v]=1,U[v]===0&&(i.enableVertexAttribArray(v),U[v]=1),O[v]!==C&&(i.vertexAttribDivisor(v,C),O[v]=C)}function y(){const v=o.newAttributes,C=o.enabledAttributes;for(let F=0,U=C.length;F<U;F++)C[F]!==v[F]&&(i.disableVertexAttribArray(F),C[F]=0)}function S(v,C,F,U,O,z,W){W===!0?i.vertexAttribIPointer(v,C,F,O,z):i.vertexAttribPointer(v,C,F,U,O,z)}function M(v,C,F,U){m();const O=U.attributes,z=F.getAttributes(),W=C.defaultAttributeValues;for(const G in z){const k=z[G];if(k.location>=0){let q=O[G];if(q===void 0&&(G==="instanceMatrix"&&v.instanceMatrix&&(q=v.instanceMatrix),G==="instanceColor"&&v.instanceColor&&(q=v.instanceColor)),q!==void 0){const j=q.normalized,ut=q.itemSize,Mt=t.get(q);if(Mt===void 0)continue;const Et=Mt.buffer,J=Mt.type,ft=Mt.bytesPerElement,ht=J===i.INT||J===i.UNSIGNED_INT||q.gpuType===ha;if(q.isInterleavedBufferAttribute){const ot=q.data,yt=ot.stride,Pt=q.offset;if(ot.isInstancedInterleavedBuffer){for(let Tt=0;Tt<k.locationSize;Tt++)p(k.location+Tt,ot.meshPerAttribute);v.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=ot.meshPerAttribute*ot.count)}else for(let Tt=0;Tt<k.locationSize;Tt++)g(k.location+Tt);i.bindBuffer(i.ARRAY_BUFFER,Et);for(let Tt=0;Tt<k.locationSize;Tt++)S(k.location+Tt,ut/k.locationSize,J,j,yt*ft,(Pt+ut/k.locationSize*Tt)*ft,ht)}else{if(q.isInstancedBufferAttribute){for(let ot=0;ot<k.locationSize;ot++)p(k.location+ot,q.meshPerAttribute);v.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=q.meshPerAttribute*q.count)}else for(let ot=0;ot<k.locationSize;ot++)g(k.location+ot);i.bindBuffer(i.ARRAY_BUFFER,Et);for(let ot=0;ot<k.locationSize;ot++)S(k.location+ot,ut/k.locationSize,J,j,ut*ft,ut/k.locationSize*ot*ft,ht)}}else if(W!==void 0){const j=W[G];if(j!==void 0)switch(j.length){case 2:i.vertexAttrib2fv(k.location,j);break;case 3:i.vertexAttrib3fv(k.location,j);break;case 4:i.vertexAttrib4fv(k.location,j);break;default:i.vertexAttrib1fv(k.location,j)}}}}y()}function _(){R();for(const v in n){const C=n[v];for(const F in C){const U=C[F];for(const O in U)h(U[O].object),delete U[O];delete C[F]}delete n[v]}}function b(v){if(n[v.id]===void 0)return;const C=n[v.id];for(const F in C){const U=C[F];for(const O in U)h(U[O].object),delete U[O];delete C[F]}delete n[v.id]}function E(v){for(const C in n){const F=n[C];if(F[v.id]===void 0)continue;const U=F[v.id];for(const O in U)h(U[O].object),delete U[O];delete F[v.id]}}function R(){w(),r=!0,o!==s&&(o=s,l(o.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:R,resetDefaultState:w,dispose:_,releaseStatesOfGeometry:b,releaseStatesOfProgram:E,initAttributes:m,enableAttribute:g,disableUnusedAttributes:y}}function Vp(i,t,e){let n;function s(l){n=l}function o(l,h){i.drawArrays(n,l,h),e.update(h,n,1)}function r(l,h,u){u!==0&&(i.drawArraysInstanced(n,l,h,u),e.update(h,n,u))}function a(l,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,u);let f=0;for(let x=0;x<u;x++)f+=h[x];e.update(f,n,1)}function c(l,h,u,d){if(u===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let x=0;x<l.length;x++)r(l[x],h[x],d[x]);else{f.multiDrawArraysInstancedWEBGL(n,l,0,h,0,d,0,u);let x=0;for(let m=0;m<u;m++)x+=h[m]*d[m];e.update(x,n,1)}}this.setMode=s,this.render=o,this.renderInstances=r,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function Wp(i,t,e,n){let s;function o(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const E=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function r(E){return!(E!==_n&&n.convert(E)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(E){const R=E===Gn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(E!==Xn&&n.convert(E)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&E!==Cn&&!R)}function c(E){if(E==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp";const h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);const u=e.logarithmicDepthBuffer===!0,d=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),_=x>0,b=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:o,getMaxPrecision:c,textureFormatReadable:r,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:u,reverseDepthBuffer:d,maxTextures:f,maxVertexTextures:x,maxTextureSize:m,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:y,maxVaryings:S,maxFragmentUniforms:M,vertexTextures:_,maxSamples:b}}function Xp(i){const t=this;let e=null,n=0,s=!1,o=!1;const r=new fi,a=new re,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){o=!0,h(null)},this.endShadows=function(){o=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){const x=u.clippingPlanes,m=u.clipIntersection,g=u.clipShadows,p=i.get(u);if(!s||x===null||x.length===0||o&&!g)o?h(null):l();else{const y=o?0:n,S=y*4;let M=p.clippingState||null;c.value=M,M=h(x,d,S,f);for(let _=0;_!==S;++_)M[_]=e[_];p.clippingState=M,this.numIntersection=m?this.numPlanes:0,this.numPlanes+=y}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,x){const m=u!==null?u.length:0;let g=null;if(m!==0){if(g=c.value,x!==!0||g===null){const p=f+m*4,y=d.matrixWorldInverse;a.getNormalMatrix(y),(g===null||g.length<p)&&(g=new Float32Array(p));for(let S=0,M=f;S!==m;++S,M+=4)r.copy(u[S]).applyMatrix4(y,a),r.normal.toArray(g,M),g[M+3]=r.constant}c.value=g,c.needsUpdate=!0}return t.numPlanes=m,t.numIntersection=0,g}}function Yp(i){let t=new WeakMap;function e(r,a){return a===Ar?r.mapping=ji:a===Rr&&(r.mapping=Qi),r}function n(r){if(r&&r.isTexture){const a=r.mapping;if(a===Ar||a===Rr)if(t.has(r)){const c=t.get(r).texture;return e(c,r.mapping)}else{const c=r.image;if(c&&c.height>0){const l=new cu(c.height);return l.fromEquirectangularTexture(i,r),t.set(r,l),r.addEventListener("dispose",s),e(l.texture,r.mapping)}else return null}}return r}function s(r){const a=r.target;a.removeEventListener("dispose",s);const c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function o(){t=new WeakMap}return{get:n,dispose:o}}const Yi=4,ml=[.125,.215,.35,.446,.526,.582],gi=20,ar=new Aa,gl=new Ht;let lr=null,cr=0,hr=0,ur=!1;const pi=(1+Math.sqrt(5))/2,Bi=1/pi,xl=[new V(-pi,Bi,0),new V(pi,Bi,0),new V(-Bi,0,pi),new V(Bi,0,pi),new V(0,pi,-Bi),new V(0,pi,Bi),new V(-1,1,-1),new V(1,1,-1),new V(-1,1,1),new V(1,1,1)];class oa{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){lr=this._renderer.getRenderTarget(),cr=this._renderer.getActiveCubeFace(),hr=this._renderer.getActiveMipmapLevel(),ur=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const o=this._allocateTargets();return o.depthBuffer=!0,this._sceneToCubeUV(t,n,s,o),e>0&&this._blur(o,0,0,e),this._applyPMREM(o),this._cleanup(o),o}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ml(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=_l(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(lr,cr,hr),this._renderer.xr.enabled=ur,t.scissorTest=!1,lo(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===ji||t.mapping===Qi?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),lr=this._renderer.getRenderTarget(),cr=this._renderer.getActiveCubeFace(),hr=this._renderer.getActiveMipmapLevel(),ur=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Rn,minFilter:Rn,generateMipmaps:!1,type:Gn,format:_n,colorSpace:ns,depthBuffer:!1},s=vl(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=vl(t,e,n);const{_lodMax:o}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=qp(o)),this._blurMaterial=Zp(o,t,e)}return s}_compileMaterial(t){const e=new P(this._lodPlanes[0],t);this._renderer.compile(e,ar)}_sceneToCubeUV(t,e,n,s){const a=new dn(90,1,e,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,d=h.toneMapping;h.getClearColor(gl),h.toneMapping=Qn,h.autoClear=!1;const f=new wn({name:"PMREM.Background",side:Qe,depthWrite:!1,depthTest:!1}),x=new P(new B,f);let m=!1;const g=t.background;g?g.isColor&&(f.color.copy(g),t.background=null,m=!0):(f.color.copy(gl),m=!0);for(let p=0;p<6;p++){const y=p%3;y===0?(a.up.set(0,c[p],0),a.lookAt(l[p],0,0)):y===1?(a.up.set(0,0,c[p]),a.lookAt(0,l[p],0)):(a.up.set(0,c[p],0),a.lookAt(0,0,l[p]));const S=this._cubeSize;lo(s,y*S,p>2?S:0,S,S),h.setRenderTarget(s),m&&h.render(x,a),h.render(t,a)}x.geometry.dispose(),x.material.dispose(),h.toneMapping=d,h.autoClear=u,t.background=g}_textureToCubeUV(t,e){const n=this._renderer,s=t.mapping===ji||t.mapping===Qi;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ml()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=_l());const o=s?this._cubemapMaterial:this._equirectMaterial,r=new P(this._lodPlanes[0],o),a=o.uniforms;a.envMap.value=t;const c=this._cubeSize;lo(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(r,ar)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const s=this._lodPlanes.length;for(let o=1;o<s;o++){const r=Math.sqrt(this._sigmas[o]*this._sigmas[o]-this._sigmas[o-1]*this._sigmas[o-1]),a=xl[(s-o-1)%xl.length];this._blur(t,o-1,o,r,a)}e.autoClear=n}_blur(t,e,n,s,o){const r=this._pingPongRenderTarget;this._halfBlur(t,r,e,n,s,"latitudinal",o),this._halfBlur(r,t,n,n,s,"longitudinal",o)}_halfBlur(t,e,n,s,o,r,a){const c=this._renderer,l=this._blurMaterial;r!=="latitudinal"&&r!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new P(this._lodPlanes[s],l),d=l.uniforms,f=this._sizeLods[n]-1,x=isFinite(o)?Math.PI/(2*f):2*Math.PI/(2*gi-1),m=o/x,g=isFinite(o)?1+Math.floor(h*m):gi;g>gi&&console.warn(`sigmaRadians, ${o}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${gi}`);const p=[];let y=0;for(let E=0;E<gi;++E){const R=E/m,w=Math.exp(-R*R/2);p.push(w),E===0?y+=w:E<g&&(y+=2*w)}for(let E=0;E<p.length;E++)p[E]=p[E]/y;d.envMap.value=t.texture,d.samples.value=g,d.weights.value=p,d.latitudinal.value=r==="latitudinal",a&&(d.poleAxis.value=a);const{_lodMax:S}=this;d.dTheta.value=x,d.mipInt.value=S-n;const M=this._sizeLods[s],_=3*M*(s>S-Yi?s-S+Yi:0),b=4*(this._cubeSize-M);lo(e,_,b,3*M,2*M),c.setRenderTarget(e),c.render(u,ar)}}function qp(i){const t=[],e=[],n=[];let s=i;const o=i-Yi+1+ml.length;for(let r=0;r<o;r++){const a=Math.pow(2,s);e.push(a);let c=1/a;r>i-Yi?c=ml[r-i+Yi-1]:r===0&&(c=0),n.push(c);const l=1/(a-2),h=-l,u=1+l,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,x=6,m=3,g=2,p=1,y=new Float32Array(m*x*f),S=new Float32Array(g*x*f),M=new Float32Array(p*x*f);for(let b=0;b<f;b++){const E=b%3*2/3-1,R=b>2?0:-1,w=[E,R,0,E+2/3,R,0,E+2/3,R+1,0,E,R,0,E+2/3,R+1,0,E,R+1,0];y.set(w,m*x*b),S.set(d,g*x*b);const v=[b,b,b,b,b,b];M.set(v,p*x*b)}const _=new De;_.setAttribute("position",new Pe(y,m)),_.setAttribute("uv",new Pe(S,g)),_.setAttribute("faceIndex",new Pe(M,p)),t.push(_),s>Yi&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function vl(i,t,e){const n=new Mn(i,t,e);return n.texture.mapping=Po,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function lo(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function Zp(i,t,e){const n=new Float32Array(gi),s=new V(0,1,0);return new Ze({name:"SphericalGaussianBlur",defines:{n:gi,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Ra(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Hn,depthTest:!1,depthWrite:!1})}function _l(){return new Ze({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ra(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Hn,depthTest:!1,depthWrite:!1})}function Ml(){return new Ze({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ra(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Hn,depthTest:!1,depthWrite:!1})}function Ra(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function $p(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){const c=a.mapping,l=c===Ar||c===Rr,h=c===ji||c===Qi;if(l||h){let u=t.get(a);const d=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return e===null&&(e=new oa(i)),u=l?e.fromEquirectangular(a,u):e.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),u.texture;if(u!==void 0)return u.texture;{const f=a.image;return l&&f&&f.height>0||h&&f&&s(f)?(e===null&&(e=new oa(i)),u=l?e.fromEquirectangular(a):e.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),a.addEventListener("dispose",o),u.texture):null}}}return a}function s(a){let c=0;const l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function o(a){const c=a.target;c.removeEventListener("dispose",o);const l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function r(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:r}}function Kp(i){const t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const s=e(n);return s===null&&Vi("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function Jp(i,t,e,n){const s={},o=new WeakMap;function r(u){const d=u.target;d.index!==null&&t.remove(d.index);for(const x in d.attributes)t.remove(d.attributes[x]);d.removeEventListener("dispose",r),delete s[d.id];const f=o.get(d);f&&(t.remove(f),o.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function a(u,d){return s[d.id]===!0||(d.addEventListener("dispose",r),s[d.id]=!0,e.memory.geometries++),d}function c(u){const d=u.attributes;for(const f in d)t.update(d[f],i.ARRAY_BUFFER)}function l(u){const d=[],f=u.index,x=u.attributes.position;let m=0;if(f!==null){const y=f.array;m=f.version;for(let S=0,M=y.length;S<M;S+=3){const _=y[S+0],b=y[S+1],E=y[S+2];d.push(_,b,b,E,E,_)}}else if(x!==void 0){const y=x.array;m=x.version;for(let S=0,M=y.length/3-1;S<M;S+=3){const _=S+0,b=S+1,E=S+2;d.push(_,b,b,E,E,_)}}else return;const g=new(cc(d)?mc:pc)(d,1);g.version=m;const p=o.get(u);p&&t.remove(p),o.set(u,g)}function h(u){const d=o.get(u);if(d){const f=u.index;f!==null&&d.version<f.version&&l(u)}else l(u);return o.get(u)}return{get:a,update:c,getWireframeAttribute:h}}function jp(i,t,e){let n;function s(d){n=d}let o,r;function a(d){o=d.type,r=d.bytesPerElement}function c(d,f){i.drawElements(n,f,o,d*r),e.update(f,n,1)}function l(d,f,x){x!==0&&(i.drawElementsInstanced(n,f,o,d*r,x),e.update(f,n,x))}function h(d,f,x){if(x===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,o,d,0,x);let g=0;for(let p=0;p<x;p++)g+=f[p];e.update(g,n,1)}function u(d,f,x,m){if(x===0)return;const g=t.get("WEBGL_multi_draw");if(g===null)for(let p=0;p<d.length;p++)l(d[p]/r,f[p],m[p]);else{g.multiDrawElementsInstancedWEBGL(n,f,0,o,d,0,m,0,x);let p=0;for(let y=0;y<x;y++)p+=f[y]*m[y];e.update(p,n,1)}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Qp(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(o,r,a){switch(e.calls++,r){case i.TRIANGLES:e.triangles+=a*(o/3);break;case i.LINES:e.lines+=a*(o/2);break;case i.LINE_STRIP:e.lines+=a*(o-1);break;case i.LINE_LOOP:e.lines+=a*o;break;case i.POINTS:e.points+=a*o;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",r);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function t0(i,t,e){const n=new WeakMap,s=new Re;function o(r,a,c){const l=r.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0;let d=n.get(a);if(d===void 0||d.count!==u){let v=function(){R.dispose(),n.delete(a),a.removeEventListener("dispose",v)};var f=v;d!==void 0&&d.texture.dispose();const x=a.morphAttributes.position!==void 0,m=a.morphAttributes.normal!==void 0,g=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],y=a.morphAttributes.normal||[],S=a.morphAttributes.color||[];let M=0;x===!0&&(M=1),m===!0&&(M=2),g===!0&&(M=3);let _=a.attributes.position.count*M,b=1;_>t.maxTextureSize&&(b=Math.ceil(_/t.maxTextureSize),_=t.maxTextureSize);const E=new Float32Array(_*b*4*u),R=new uc(E,_,b,u);R.type=Cn,R.needsUpdate=!0;const w=M*4;for(let C=0;C<u;C++){const F=p[C],U=y[C],O=S[C],z=_*b*4*C;for(let W=0;W<F.count;W++){const G=W*w;x===!0&&(s.fromBufferAttribute(F,W),E[z+G+0]=s.x,E[z+G+1]=s.y,E[z+G+2]=s.z,E[z+G+3]=0),m===!0&&(s.fromBufferAttribute(U,W),E[z+G+4]=s.x,E[z+G+5]=s.y,E[z+G+6]=s.z,E[z+G+7]=0),g===!0&&(s.fromBufferAttribute(O,W),E[z+G+8]=s.x,E[z+G+9]=s.y,E[z+G+10]=s.z,E[z+G+11]=O.itemSize===4?s.w:1)}}d={count:u,texture:R,size:new xt(_,b)},n.set(a,d),a.addEventListener("dispose",v)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",r.morphTexture,e);else{let x=0;for(let g=0;g<l.length;g++)x+=l[g];const m=a.morphTargetsRelative?1:1-x;c.getUniforms().setValue(i,"morphTargetBaseInfluence",m),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:o}}function e0(i,t,e,n){let s=new WeakMap;function o(c){const l=n.render.frame,h=c.geometry,u=t.get(c,h);if(s.get(u)!==l&&(t.update(u),s.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){const d=c.skeleton;s.get(d)!==l&&(d.update(),s.set(d,l))}return u}function r(){s=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:o,dispose:r}}const Pc=new Ve,Sl=new Mc(1,1),Dc=new uc,Ic=new qh,Lc=new vc,wl=[],yl=[],bl=new Float32Array(16),Tl=new Float32Array(9),El=new Float32Array(4);function rs(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let o=wl[s];if(o===void 0&&(o=new Float32Array(s),wl[s]=o),t!==0){n.toArray(o,0);for(let r=1,a=0;r!==t;++r)a+=e,i[r].toArray(o,a)}return o}function Fe(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Oe(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Uo(i,t){let e=yl[t];e===void 0&&(e=new Int32Array(t),yl[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function n0(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function i0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Fe(e,t))return;i.uniform2fv(this.addr,t),Oe(e,t)}}function s0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Fe(e,t))return;i.uniform3fv(this.addr,t),Oe(e,t)}}function o0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Fe(e,t))return;i.uniform4fv(this.addr,t),Oe(e,t)}}function r0(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Fe(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Oe(e,t)}else{if(Fe(e,n))return;El.set(n),i.uniformMatrix2fv(this.addr,!1,El),Oe(e,n)}}function a0(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Fe(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Oe(e,t)}else{if(Fe(e,n))return;Tl.set(n),i.uniformMatrix3fv(this.addr,!1,Tl),Oe(e,n)}}function l0(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Fe(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Oe(e,t)}else{if(Fe(e,n))return;bl.set(n),i.uniformMatrix4fv(this.addr,!1,bl),Oe(e,n)}}function c0(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function h0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Fe(e,t))return;i.uniform2iv(this.addr,t),Oe(e,t)}}function u0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Fe(e,t))return;i.uniform3iv(this.addr,t),Oe(e,t)}}function d0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Fe(e,t))return;i.uniform4iv(this.addr,t),Oe(e,t)}}function f0(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function p0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Fe(e,t))return;i.uniform2uiv(this.addr,t),Oe(e,t)}}function m0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Fe(e,t))return;i.uniform3uiv(this.addr,t),Oe(e,t)}}function g0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Fe(e,t))return;i.uniform4uiv(this.addr,t),Oe(e,t)}}function x0(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let o;this.type===i.SAMPLER_2D_SHADOW?(Sl.compareFunction=lc,o=Sl):o=Pc,e.setTexture2D(t||o,s)}function v0(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Ic,s)}function _0(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||Lc,s)}function M0(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Dc,s)}function S0(i){switch(i){case 5126:return n0;case 35664:return i0;case 35665:return s0;case 35666:return o0;case 35674:return r0;case 35675:return a0;case 35676:return l0;case 5124:case 35670:return c0;case 35667:case 35671:return h0;case 35668:case 35672:return u0;case 35669:case 35673:return d0;case 5125:return f0;case 36294:return p0;case 36295:return m0;case 36296:return g0;case 35678:case 36198:case 36298:case 36306:case 35682:return x0;case 35679:case 36299:case 36307:return v0;case 35680:case 36300:case 36308:case 36293:return _0;case 36289:case 36303:case 36311:case 36292:return M0}}function w0(i,t){i.uniform1fv(this.addr,t)}function y0(i,t){const e=rs(t,this.size,2);i.uniform2fv(this.addr,e)}function b0(i,t){const e=rs(t,this.size,3);i.uniform3fv(this.addr,e)}function T0(i,t){const e=rs(t,this.size,4);i.uniform4fv(this.addr,e)}function E0(i,t){const e=rs(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function A0(i,t){const e=rs(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function R0(i,t){const e=rs(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function C0(i,t){i.uniform1iv(this.addr,t)}function P0(i,t){i.uniform2iv(this.addr,t)}function D0(i,t){i.uniform3iv(this.addr,t)}function I0(i,t){i.uniform4iv(this.addr,t)}function L0(i,t){i.uniform1uiv(this.addr,t)}function U0(i,t){i.uniform2uiv(this.addr,t)}function N0(i,t){i.uniform3uiv(this.addr,t)}function F0(i,t){i.uniform4uiv(this.addr,t)}function O0(i,t,e){const n=this.cache,s=t.length,o=Uo(e,s);Fe(n,o)||(i.uniform1iv(this.addr,o),Oe(n,o));for(let r=0;r!==s;++r)e.setTexture2D(t[r]||Pc,o[r])}function z0(i,t,e){const n=this.cache,s=t.length,o=Uo(e,s);Fe(n,o)||(i.uniform1iv(this.addr,o),Oe(n,o));for(let r=0;r!==s;++r)e.setTexture3D(t[r]||Ic,o[r])}function B0(i,t,e){const n=this.cache,s=t.length,o=Uo(e,s);Fe(n,o)||(i.uniform1iv(this.addr,o),Oe(n,o));for(let r=0;r!==s;++r)e.setTextureCube(t[r]||Lc,o[r])}function k0(i,t,e){const n=this.cache,s=t.length,o=Uo(e,s);Fe(n,o)||(i.uniform1iv(this.addr,o),Oe(n,o));for(let r=0;r!==s;++r)e.setTexture2DArray(t[r]||Dc,o[r])}function H0(i){switch(i){case 5126:return w0;case 35664:return y0;case 35665:return b0;case 35666:return T0;case 35674:return E0;case 35675:return A0;case 35676:return R0;case 5124:case 35670:return C0;case 35667:case 35671:return P0;case 35668:case 35672:return D0;case 35669:case 35673:return I0;case 5125:return L0;case 36294:return U0;case 36295:return N0;case 36296:return F0;case 35678:case 36198:case 36298:case 36306:case 35682:return O0;case 35679:case 36299:case 36307:return z0;case 35680:case 36300:case 36308:case 36293:return B0;case 36289:case 36303:case 36311:case 36292:return k0}}class G0{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=S0(e.type)}}class V0{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=H0(e.type)}}class W0{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let o=0,r=s.length;o!==r;++o){const a=s[o];a.setValue(t,e[a.id],n)}}}const dr=/(\w+)(\])?(\[|\.)?/g;function Al(i,t){i.seq.push(t),i.map[t.id]=t}function X0(i,t,e){const n=i.name,s=n.length;for(dr.lastIndex=0;;){const o=dr.exec(n),r=dr.lastIndex;let a=o[1];const c=o[2]==="]",l=o[3];if(c&&(a=a|0),l===void 0||l==="["&&r+2===s){Al(e,l===void 0?new G0(a,i,t):new V0(a,i,t));break}else{let u=e.map[a];u===void 0&&(u=new W0(a),Al(e,u)),e=u}}}class bo{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const o=t.getActiveUniform(e,s),r=t.getUniformLocation(e,o.name);X0(o,r,this)}}setValue(t,e,n,s){const o=this.map[e];o!==void 0&&o.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let o=0,r=e.length;o!==r;++o){const a=e[o],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,o=t.length;s!==o;++s){const r=t[s];r.id in e&&n.push(r)}return n}}function Rl(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const Y0=37297;let q0=0;function Z0(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),o=Math.min(t+6,e.length);for(let r=s;r<o;r++){const a=r+1;n.push(`${a===t?">":" "} ${a}: ${e[r]}`)}return n.join(`
`)}const Cl=new re;function $0(i){ue._getMatrix(Cl,ue.workingColorSpace,i);const t=`mat3( ${Cl.elements.map(e=>e.toFixed(4))} )`;switch(ue.getTransfer(i)){case Eo:return[t,"LinearTransferOETF"];case Me:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Pl(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";const o=/ERROR: 0:(\d+)/.exec(s);if(o){const r=parseInt(o[1]);return e.toUpperCase()+`

`+s+`

`+Z0(i.getShaderSource(t),r)}else return s}function K0(i,t){const e=$0(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function J0(i,t){let e;switch(t){case Yl:e="Linear";break;case ql:e="Reinhard";break;case Zl:e="Cineon";break;case ca:e="ACESFilmic";break;case $l:e="AgX";break;case Kl:e="Neutral";break;case hh:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const co=new V;function j0(){ue.getLuminanceCoefficients(co);const i=co.x.toFixed(4),t=co.y.toFixed(4),e=co.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Q0(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(vs).join(`
`)}function tm(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function em(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const o=i.getActiveAttrib(t,s),r=o.name;let a=1;o.type===i.FLOAT_MAT2&&(a=2),o.type===i.FLOAT_MAT3&&(a=3),o.type===i.FLOAT_MAT4&&(a=4),e[r]={type:o.type,location:i.getAttribLocation(t,r),locationSize:a}}return e}function vs(i){return i!==""}function Dl(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Il(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const nm=/^[ \t]*#include +<([\w\d./]+)>/gm;function ra(i){return i.replace(nm,sm)}const im=new Map;function sm(i,t){let e=ae[t];if(e===void 0){const n=im.get(t);if(n!==void 0)e=ae[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return ra(e)}const om=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ll(i){return i.replace(om,rm)}function rm(i,t,e,n){let s="";for(let o=parseInt(t);o<parseInt(e);o++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+o+" ]").replace(/UNROLLED_LOOP_INDEX/g,o);return s}function Ul(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function am(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Vl?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===Wl?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===On&&(t="SHADOWMAP_TYPE_VSM"),t}function lm(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case ji:case Qi:t="ENVMAP_TYPE_CUBE";break;case Po:t="ENVMAP_TYPE_CUBE_UV";break}return t}function cm(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Qi:t="ENVMAP_MODE_REFRACTION";break}return t}function hm(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Xl:t="ENVMAP_BLENDING_MULTIPLY";break;case lh:t="ENVMAP_BLENDING_MIX";break;case ch:t="ENVMAP_BLENDING_ADD";break}return t}function um(i){const t=i.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function dm(i,t,e,n){const s=i.getContext(),o=e.defines;let r=e.vertexShader,a=e.fragmentShader;const c=am(e),l=lm(e),h=cm(e),u=hm(e),d=um(e),f=Q0(e),x=tm(o),m=s.createProgram();let g,p,y=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x].filter(vs).join(`
`),g.length>0&&(g+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x].filter(vs).join(`
`),p.length>0&&(p+=`
`)):(g=[Ul(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(vs).join(`
`),p=[Ul(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Qn?"#define TONE_MAPPING":"",e.toneMapping!==Qn?ae.tonemapping_pars_fragment:"",e.toneMapping!==Qn?J0("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ae.colorspace_pars_fragment,K0("linearToOutputTexel",e.outputColorSpace),j0(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(vs).join(`
`)),r=ra(r),r=Dl(r,e),r=Il(r,e),a=ra(a),a=Dl(a,e),a=Il(a,e),r=Ll(r),a=Ll(a),e.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,g=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,p=["#define varying in",e.glslVersion===Fa?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Fa?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const S=y+g+r,M=y+p+a,_=Rl(s,s.VERTEX_SHADER,S),b=Rl(s,s.FRAGMENT_SHADER,M);s.attachShader(m,_),s.attachShader(m,b),e.index0AttributeName!==void 0?s.bindAttribLocation(m,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function E(C){if(i.debug.checkShaderErrors){const F=s.getProgramInfoLog(m).trim(),U=s.getShaderInfoLog(_).trim(),O=s.getShaderInfoLog(b).trim();let z=!0,W=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(z=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,m,_,b);else{const G=Pl(s,_,"vertex"),k=Pl(s,b,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+F+`
`+G+`
`+k)}else F!==""?console.warn("THREE.WebGLProgram: Program Info Log:",F):(U===""||O==="")&&(W=!1);W&&(C.diagnostics={runnable:z,programLog:F,vertexShader:{log:U,prefix:g},fragmentShader:{log:O,prefix:p}})}s.deleteShader(_),s.deleteShader(b),R=new bo(s,m),w=em(s,m)}let R;this.getUniforms=function(){return R===void 0&&E(this),R};let w;this.getAttributes=function(){return w===void 0&&E(this),w};let v=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return v===!1&&(v=s.getProgramParameter(m,Y0)),v},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=q0++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=_,this.fragmentShader=b,this}let fm=0;class pm{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),o=this._getShaderStage(n),r=this._getShaderCacheForMaterial(t);return r.has(s)===!1&&(r.add(s),s.usedTimes++),r.has(o)===!1&&(r.add(o),o.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new mm(t),e.set(t,n)),n}}class mm{constructor(t){this.id=fm++,this.code=t,this.usedTimes=0}}function gm(i,t,e,n,s,o,r){const a=new dc,c=new pm,l=new Set,h=[],u=s.logarithmicDepthBuffer,d=s.vertexTextures;let f=s.precision;const x={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function m(w){return l.add(w),w===0?"uv":`uv${w}`}function g(w,v,C,F,U){const O=F.fog,z=U.geometry,W=w.isMeshStandardMaterial?F.environment:null,G=(w.isMeshStandardMaterial?e:t).get(w.envMap||W),k=G&&G.mapping===Po?G.image.height:null,q=x[w.type];w.precision!==null&&(f=s.getMaxPrecision(w.precision),f!==w.precision&&console.warn("THREE.WebGLProgram.getParameters:",w.precision,"not supported, using",f,"instead."));const j=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,ut=j!==void 0?j.length:0;let Mt=0;z.morphAttributes.position!==void 0&&(Mt=1),z.morphAttributes.normal!==void 0&&(Mt=2),z.morphAttributes.color!==void 0&&(Mt=3);let Et,J,ft,ht;if(q){const Rt=En[q];Et=Rt.vertexShader,J=Rt.fragmentShader}else Et=w.vertexShader,J=w.fragmentShader,c.update(w),ft=c.getVertexShaderID(w),ht=c.getFragmentShaderID(w);const ot=i.getRenderTarget(),yt=i.state.buffers.depth.getReversed(),Pt=U.isInstancedMesh===!0,Tt=U.isBatchedMesh===!0,zt=!!w.map,et=!!w.matcap,st=!!G,L=!!w.aoMap,Lt=!!w.lightMap,nt=!!w.bumpMap,gt=!!w.normalMap,at=!!w.displacementMap,At=!!w.emissiveMap,vt=!!w.metalnessMap,I=!!w.roughnessMap,A=w.anisotropy>0,Y=w.clearcoat>0,it=w.dispersion>0,ct=w.iridescence>0,rt=w.sheen>0,Dt=w.transmission>0,wt=A&&!!w.anisotropyMap,bt=Y&&!!w.clearcoatMap,Kt=Y&&!!w.clearcoatNormalMap,mt=Y&&!!w.clearcoatRoughnessMap,It=ct&&!!w.iridescenceMap,Gt=ct&&!!w.iridescenceThicknessMap,Bt=rt&&!!w.sheenColorMap,Ut=rt&&!!w.sheenRoughnessMap,Jt=!!w.specularMap,Xt=!!w.specularColorMap,_t=!!w.specularIntensityMap,T=Dt&&!!w.transmissionMap,H=Dt&&!!w.thicknessMap,N=!!w.gradientMap,X=!!w.alphaMap,$=w.alphaTest>0,lt=!!w.alphaHash,pt=!!w.extensions;let $t=Qn;w.toneMapped&&(ot===null||ot.isXRRenderTarget===!0)&&($t=i.toneMapping);const Ct={shaderID:q,shaderType:w.type,shaderName:w.name,vertexShader:Et,fragmentShader:J,defines:w.defines,customVertexShaderID:ft,customFragmentShaderID:ht,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:f,batching:Tt,batchingColor:Tt&&U._colorsTexture!==null,instancing:Pt,instancingColor:Pt&&U.instanceColor!==null,instancingMorph:Pt&&U.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:ot===null?i.outputColorSpace:ot.isXRRenderTarget===!0?ot.texture.colorSpace:ns,alphaToCoverage:!!w.alphaToCoverage,map:zt,matcap:et,envMap:st,envMapMode:st&&G.mapping,envMapCubeUVHeight:k,aoMap:L,lightMap:Lt,bumpMap:nt,normalMap:gt,displacementMap:d&&at,emissiveMap:At,normalMapObjectSpace:gt&&w.normalMapType===ph,normalMapTangentSpace:gt&&w.normalMapType===ac,metalnessMap:vt,roughnessMap:I,anisotropy:A,anisotropyMap:wt,clearcoat:Y,clearcoatMap:bt,clearcoatNormalMap:Kt,clearcoatRoughnessMap:mt,dispersion:it,iridescence:ct,iridescenceMap:It,iridescenceThicknessMap:Gt,sheen:rt,sheenColorMap:Bt,sheenRoughnessMap:Ut,specularMap:Jt,specularColorMap:Xt,specularIntensityMap:_t,transmission:Dt,transmissionMap:T,thicknessMap:H,gradientMap:N,opaque:w.transparent===!1&&w.blending===qi&&w.alphaToCoverage===!1,alphaMap:X,alphaTest:$,alphaHash:lt,combine:w.combine,mapUv:zt&&m(w.map.channel),aoMapUv:L&&m(w.aoMap.channel),lightMapUv:Lt&&m(w.lightMap.channel),bumpMapUv:nt&&m(w.bumpMap.channel),normalMapUv:gt&&m(w.normalMap.channel),displacementMapUv:at&&m(w.displacementMap.channel),emissiveMapUv:At&&m(w.emissiveMap.channel),metalnessMapUv:vt&&m(w.metalnessMap.channel),roughnessMapUv:I&&m(w.roughnessMap.channel),anisotropyMapUv:wt&&m(w.anisotropyMap.channel),clearcoatMapUv:bt&&m(w.clearcoatMap.channel),clearcoatNormalMapUv:Kt&&m(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:mt&&m(w.clearcoatRoughnessMap.channel),iridescenceMapUv:It&&m(w.iridescenceMap.channel),iridescenceThicknessMapUv:Gt&&m(w.iridescenceThicknessMap.channel),sheenColorMapUv:Bt&&m(w.sheenColorMap.channel),sheenRoughnessMapUv:Ut&&m(w.sheenRoughnessMap.channel),specularMapUv:Jt&&m(w.specularMap.channel),specularColorMapUv:Xt&&m(w.specularColorMap.channel),specularIntensityMapUv:_t&&m(w.specularIntensityMap.channel),transmissionMapUv:T&&m(w.transmissionMap.channel),thicknessMapUv:H&&m(w.thicknessMap.channel),alphaMapUv:X&&m(w.alphaMap.channel),vertexTangents:!!z.attributes.tangent&&(gt||A),vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!z.attributes.uv&&(zt||X),fog:!!O,useFog:w.fog===!0,fogExp2:!!O&&O.isFogExp2,flatShading:w.flatShading===!0,sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:yt,skinning:U.isSkinnedMesh===!0,morphTargets:z.morphAttributes.position!==void 0,morphNormals:z.morphAttributes.normal!==void 0,morphColors:z.morphAttributes.color!==void 0,morphTargetsCount:ut,morphTextureStride:Mt,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbes:v.numLightProbes,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:w.dithering,shadowMapEnabled:i.shadowMap.enabled&&C.length>0,shadowMapType:i.shadowMap.type,toneMapping:$t,decodeVideoTexture:zt&&w.map.isVideoTexture===!0&&ue.getTransfer(w.map.colorSpace)===Me,decodeVideoTextureEmissive:At&&w.emissiveMap.isVideoTexture===!0&&ue.getTransfer(w.emissiveMap.colorSpace)===Me,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===we,flipSided:w.side===Qe,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:pt&&w.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(pt&&w.extensions.multiDraw===!0||Tt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return Ct.vertexUv1s=l.has(1),Ct.vertexUv2s=l.has(2),Ct.vertexUv3s=l.has(3),l.clear(),Ct}function p(w){const v=[];if(w.shaderID?v.push(w.shaderID):(v.push(w.customVertexShaderID),v.push(w.customFragmentShaderID)),w.defines!==void 0)for(const C in w.defines)v.push(C),v.push(w.defines[C]);return w.isRawShaderMaterial===!1&&(y(v,w),S(v,w),v.push(i.outputColorSpace)),v.push(w.customProgramCacheKey),v.join()}function y(w,v){w.push(v.precision),w.push(v.outputColorSpace),w.push(v.envMapMode),w.push(v.envMapCubeUVHeight),w.push(v.mapUv),w.push(v.alphaMapUv),w.push(v.lightMapUv),w.push(v.aoMapUv),w.push(v.bumpMapUv),w.push(v.normalMapUv),w.push(v.displacementMapUv),w.push(v.emissiveMapUv),w.push(v.metalnessMapUv),w.push(v.roughnessMapUv),w.push(v.anisotropyMapUv),w.push(v.clearcoatMapUv),w.push(v.clearcoatNormalMapUv),w.push(v.clearcoatRoughnessMapUv),w.push(v.iridescenceMapUv),w.push(v.iridescenceThicknessMapUv),w.push(v.sheenColorMapUv),w.push(v.sheenRoughnessMapUv),w.push(v.specularMapUv),w.push(v.specularColorMapUv),w.push(v.specularIntensityMapUv),w.push(v.transmissionMapUv),w.push(v.thicknessMapUv),w.push(v.combine),w.push(v.fogExp2),w.push(v.sizeAttenuation),w.push(v.morphTargetsCount),w.push(v.morphAttributeCount),w.push(v.numDirLights),w.push(v.numPointLights),w.push(v.numSpotLights),w.push(v.numSpotLightMaps),w.push(v.numHemiLights),w.push(v.numRectAreaLights),w.push(v.numDirLightShadows),w.push(v.numPointLightShadows),w.push(v.numSpotLightShadows),w.push(v.numSpotLightShadowsWithMaps),w.push(v.numLightProbes),w.push(v.shadowMapType),w.push(v.toneMapping),w.push(v.numClippingPlanes),w.push(v.numClipIntersection),w.push(v.depthPacking)}function S(w,v){a.disableAll(),v.supportsVertexTextures&&a.enable(0),v.instancing&&a.enable(1),v.instancingColor&&a.enable(2),v.instancingMorph&&a.enable(3),v.matcap&&a.enable(4),v.envMap&&a.enable(5),v.normalMapObjectSpace&&a.enable(6),v.normalMapTangentSpace&&a.enable(7),v.clearcoat&&a.enable(8),v.iridescence&&a.enable(9),v.alphaTest&&a.enable(10),v.vertexColors&&a.enable(11),v.vertexAlphas&&a.enable(12),v.vertexUv1s&&a.enable(13),v.vertexUv2s&&a.enable(14),v.vertexUv3s&&a.enable(15),v.vertexTangents&&a.enable(16),v.anisotropy&&a.enable(17),v.alphaHash&&a.enable(18),v.batching&&a.enable(19),v.dispersion&&a.enable(20),v.batchingColor&&a.enable(21),w.push(a.mask),a.disableAll(),v.fog&&a.enable(0),v.useFog&&a.enable(1),v.flatShading&&a.enable(2),v.logarithmicDepthBuffer&&a.enable(3),v.reverseDepthBuffer&&a.enable(4),v.skinning&&a.enable(5),v.morphTargets&&a.enable(6),v.morphNormals&&a.enable(7),v.morphColors&&a.enable(8),v.premultipliedAlpha&&a.enable(9),v.shadowMapEnabled&&a.enable(10),v.doubleSided&&a.enable(11),v.flipSided&&a.enable(12),v.useDepthPacking&&a.enable(13),v.dithering&&a.enable(14),v.transmission&&a.enable(15),v.sheen&&a.enable(16),v.opaque&&a.enable(17),v.pointsUvs&&a.enable(18),v.decodeVideoTexture&&a.enable(19),v.decodeVideoTextureEmissive&&a.enable(20),v.alphaToCoverage&&a.enable(21),w.push(a.mask)}function M(w){const v=x[w.type];let C;if(v){const F=En[v];C=Es.clone(F.uniforms)}else C=w.uniforms;return C}function _(w,v){let C;for(let F=0,U=h.length;F<U;F++){const O=h[F];if(O.cacheKey===v){C=O,++C.usedTimes;break}}return C===void 0&&(C=new dm(i,v,w,o),h.push(C)),C}function b(w){if(--w.usedTimes===0){const v=h.indexOf(w);h[v]=h[h.length-1],h.pop(),w.destroy()}}function E(w){c.remove(w)}function R(){c.dispose()}return{getParameters:g,getProgramCacheKey:p,getUniforms:M,acquireProgram:_,releaseProgram:b,releaseShaderCache:E,programs:h,dispose:R}}function xm(){let i=new WeakMap;function t(r){return i.has(r)}function e(r){let a=i.get(r);return a===void 0&&(a={},i.set(r,a)),a}function n(r){i.delete(r)}function s(r,a,c){i.get(r)[a]=c}function o(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:o}}function vm(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Nl(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Fl(){const i=[];let t=0;const e=[],n=[],s=[];function o(){t=0,e.length=0,n.length=0,s.length=0}function r(u,d,f,x,m,g){let p=i[t];return p===void 0?(p={id:u.id,object:u,geometry:d,material:f,groupOrder:x,renderOrder:u.renderOrder,z:m,group:g},i[t]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=x,p.renderOrder=u.renderOrder,p.z=m,p.group=g),t++,p}function a(u,d,f,x,m,g){const p=r(u,d,f,x,m,g);f.transmission>0?n.push(p):f.transparent===!0?s.push(p):e.push(p)}function c(u,d,f,x,m,g){const p=r(u,d,f,x,m,g);f.transmission>0?n.unshift(p):f.transparent===!0?s.unshift(p):e.unshift(p)}function l(u,d){e.length>1&&e.sort(u||vm),n.length>1&&n.sort(d||Nl),s.length>1&&s.sort(d||Nl)}function h(){for(let u=t,d=i.length;u<d;u++){const f=i[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:s,init:o,push:a,unshift:c,finish:h,sort:l}}function _m(){let i=new WeakMap;function t(n,s){const o=i.get(n);let r;return o===void 0?(r=new Fl,i.set(n,[r])):s>=o.length?(r=new Fl,o.push(r)):r=o[s],r}function e(){i=new WeakMap}return{get:t,dispose:e}}function Mm(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new V,color:new Ht};break;case"SpotLight":e={position:new V,direction:new V,color:new Ht,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new V,color:new Ht,distance:0,decay:0};break;case"HemisphereLight":e={direction:new V,skyColor:new Ht,groundColor:new Ht};break;case"RectAreaLight":e={color:new Ht,position:new V,halfWidth:new V,halfHeight:new V};break}return i[t.id]=e,e}}}function Sm(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let wm=0;function ym(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function bm(i){const t=new Mm,e=Sm(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new V);const s=new V,o=new ye,r=new ye;function a(l){let h=0,u=0,d=0;for(let w=0;w<9;w++)n.probe[w].set(0,0,0);let f=0,x=0,m=0,g=0,p=0,y=0,S=0,M=0,_=0,b=0,E=0;l.sort(ym);for(let w=0,v=l.length;w<v;w++){const C=l[w],F=C.color,U=C.intensity,O=C.distance,z=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)h+=F.r*U,u+=F.g*U,d+=F.b*U;else if(C.isLightProbe){for(let W=0;W<9;W++)n.probe[W].addScaledVector(C.sh.coefficients[W],U);E++}else if(C.isDirectionalLight){const W=t.get(C);if(W.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){const G=C.shadow,k=e.get(C);k.shadowIntensity=G.intensity,k.shadowBias=G.bias,k.shadowNormalBias=G.normalBias,k.shadowRadius=G.radius,k.shadowMapSize=G.mapSize,n.directionalShadow[f]=k,n.directionalShadowMap[f]=z,n.directionalShadowMatrix[f]=C.shadow.matrix,y++}n.directional[f]=W,f++}else if(C.isSpotLight){const W=t.get(C);W.position.setFromMatrixPosition(C.matrixWorld),W.color.copy(F).multiplyScalar(U),W.distance=O,W.coneCos=Math.cos(C.angle),W.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),W.decay=C.decay,n.spot[m]=W;const G=C.shadow;if(C.map&&(n.spotLightMap[_]=C.map,_++,G.updateMatrices(C),C.castShadow&&b++),n.spotLightMatrix[m]=G.matrix,C.castShadow){const k=e.get(C);k.shadowIntensity=G.intensity,k.shadowBias=G.bias,k.shadowNormalBias=G.normalBias,k.shadowRadius=G.radius,k.shadowMapSize=G.mapSize,n.spotShadow[m]=k,n.spotShadowMap[m]=z,M++}m++}else if(C.isRectAreaLight){const W=t.get(C);W.color.copy(F).multiplyScalar(U),W.halfWidth.set(C.width*.5,0,0),W.halfHeight.set(0,C.height*.5,0),n.rectArea[g]=W,g++}else if(C.isPointLight){const W=t.get(C);if(W.color.copy(C.color).multiplyScalar(C.intensity),W.distance=C.distance,W.decay=C.decay,C.castShadow){const G=C.shadow,k=e.get(C);k.shadowIntensity=G.intensity,k.shadowBias=G.bias,k.shadowNormalBias=G.normalBias,k.shadowRadius=G.radius,k.shadowMapSize=G.mapSize,k.shadowCameraNear=G.camera.near,k.shadowCameraFar=G.camera.far,n.pointShadow[x]=k,n.pointShadowMap[x]=z,n.pointShadowMatrix[x]=C.shadow.matrix,S++}n.point[x]=W,x++}else if(C.isHemisphereLight){const W=t.get(C);W.skyColor.copy(C.color).multiplyScalar(U),W.groundColor.copy(C.groundColor).multiplyScalar(U),n.hemi[p]=W,p++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Nt.LTC_FLOAT_1,n.rectAreaLTC2=Nt.LTC_FLOAT_2):(n.rectAreaLTC1=Nt.LTC_HALF_1,n.rectAreaLTC2=Nt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;const R=n.hash;(R.directionalLength!==f||R.pointLength!==x||R.spotLength!==m||R.rectAreaLength!==g||R.hemiLength!==p||R.numDirectionalShadows!==y||R.numPointShadows!==S||R.numSpotShadows!==M||R.numSpotMaps!==_||R.numLightProbes!==E)&&(n.directional.length=f,n.spot.length=m,n.rectArea.length=g,n.point.length=x,n.hemi.length=p,n.directionalShadow.length=y,n.directionalShadowMap.length=y,n.pointShadow.length=S,n.pointShadowMap.length=S,n.spotShadow.length=M,n.spotShadowMap.length=M,n.directionalShadowMatrix.length=y,n.pointShadowMatrix.length=S,n.spotLightMatrix.length=M+_-b,n.spotLightMap.length=_,n.numSpotLightShadowsWithMaps=b,n.numLightProbes=E,R.directionalLength=f,R.pointLength=x,R.spotLength=m,R.rectAreaLength=g,R.hemiLength=p,R.numDirectionalShadows=y,R.numPointShadows=S,R.numSpotShadows=M,R.numSpotMaps=_,R.numLightProbes=E,n.version=wm++)}function c(l,h){let u=0,d=0,f=0,x=0,m=0;const g=h.matrixWorldInverse;for(let p=0,y=l.length;p<y;p++){const S=l[p];if(S.isDirectionalLight){const M=n.directional[u];M.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(g),u++}else if(S.isSpotLight){const M=n.spot[f];M.position.setFromMatrixPosition(S.matrixWorld),M.position.applyMatrix4(g),M.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(g),f++}else if(S.isRectAreaLight){const M=n.rectArea[x];M.position.setFromMatrixPosition(S.matrixWorld),M.position.applyMatrix4(g),r.identity(),o.copy(S.matrixWorld),o.premultiply(g),r.extractRotation(o),M.halfWidth.set(S.width*.5,0,0),M.halfHeight.set(0,S.height*.5,0),M.halfWidth.applyMatrix4(r),M.halfHeight.applyMatrix4(r),x++}else if(S.isPointLight){const M=n.point[d];M.position.setFromMatrixPosition(S.matrixWorld),M.position.applyMatrix4(g),d++}else if(S.isHemisphereLight){const M=n.hemi[m];M.direction.setFromMatrixPosition(S.matrixWorld),M.direction.transformDirection(g),m++}}}return{setup:a,setupView:c,state:n}}function Ol(i){const t=new bm(i),e=[],n=[];function s(h){l.camera=h,e.length=0,n.length=0}function o(h){e.push(h)}function r(h){n.push(h)}function a(){t.setup(e)}function c(h){t.setupView(e,h)}const l={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:c,pushLight:o,pushShadow:r}}function Tm(i){let t=new WeakMap;function e(s,o=0){const r=t.get(s);let a;return r===void 0?(a=new Ol(i),t.set(s,[a])):o>=r.length?(a=new Ol(i),r.push(a)):a=r[o],a}function n(){t=new WeakMap}return{get:e,dispose:n}}const Em=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Am=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Rm(i,t,e){let n=new _a;const s=new xt,o=new xt,r=new Re,a=new Zu({depthPacking:fh}),c=new $u,l={},h=e.maxTextureSize,u={[ni]:Qe,[Qe]:ni,[we]:we},d=new Ze({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new xt},radius:{value:4}},vertexShader:Em,fragmentShader:Am}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const x=new De;x.setAttribute("position",new Pe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const m=new P(x,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Vl;let p=this.type;this.render=function(b,E,R){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||b.length===0)return;const w=i.getRenderTarget(),v=i.getActiveCubeFace(),C=i.getActiveMipmapLevel(),F=i.state;F.setBlending(Hn),F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);const U=p!==On&&this.type===On,O=p===On&&this.type!==On;for(let z=0,W=b.length;z<W;z++){const G=b[z],k=G.shadow;if(k===void 0){console.warn("THREE.WebGLShadowMap:",G,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;s.copy(k.mapSize);const q=k.getFrameExtents();if(s.multiply(q),o.copy(k.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(o.x=Math.floor(h/q.x),s.x=o.x*q.x,k.mapSize.x=o.x),s.y>h&&(o.y=Math.floor(h/q.y),s.y=o.y*q.y,k.mapSize.y=o.y)),k.map===null||U===!0||O===!0){const ut=this.type!==On?{minFilter:ln,magFilter:ln}:{};k.map!==null&&k.map.dispose(),k.map=new Mn(s.x,s.y,ut),k.map.texture.name=G.name+".shadowMap",k.camera.updateProjectionMatrix()}i.setRenderTarget(k.map),i.clear();const j=k.getViewportCount();for(let ut=0;ut<j;ut++){const Mt=k.getViewport(ut);r.set(o.x*Mt.x,o.y*Mt.y,o.x*Mt.z,o.y*Mt.w),F.viewport(r),k.updateMatrices(G,ut),n=k.getFrustum(),M(E,R,k.camera,G,this.type)}k.isPointLightShadow!==!0&&this.type===On&&y(k,R),k.needsUpdate=!1}p=this.type,g.needsUpdate=!1,i.setRenderTarget(w,v,C)};function y(b,E){const R=t.update(m);d.defines.VSM_SAMPLES!==b.blurSamples&&(d.defines.VSM_SAMPLES=b.blurSamples,f.defines.VSM_SAMPLES=b.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),b.mapPass===null&&(b.mapPass=new Mn(s.x,s.y)),d.uniforms.shadow_pass.value=b.map.texture,d.uniforms.resolution.value=b.mapSize,d.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(E,null,R,d,m,null),f.uniforms.shadow_pass.value=b.mapPass.texture,f.uniforms.resolution.value=b.mapSize,f.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(E,null,R,f,m,null)}function S(b,E,R,w){let v=null;const C=R.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(C!==void 0)v=C;else if(v=R.isPointLight===!0?c:a,i.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0){const F=v.uuid,U=E.uuid;let O=l[F];O===void 0&&(O={},l[F]=O);let z=O[U];z===void 0&&(z=v.clone(),O[U]=z,E.addEventListener("dispose",_)),v=z}if(v.visible=E.visible,v.wireframe=E.wireframe,w===On?v.side=E.shadowSide!==null?E.shadowSide:E.side:v.side=E.shadowSide!==null?E.shadowSide:u[E.side],v.alphaMap=E.alphaMap,v.alphaTest=E.alphaTest,v.map=E.map,v.clipShadows=E.clipShadows,v.clippingPlanes=E.clippingPlanes,v.clipIntersection=E.clipIntersection,v.displacementMap=E.displacementMap,v.displacementScale=E.displacementScale,v.displacementBias=E.displacementBias,v.wireframeLinewidth=E.wireframeLinewidth,v.linewidth=E.linewidth,R.isPointLight===!0&&v.isMeshDistanceMaterial===!0){const F=i.properties.get(v);F.light=R}return v}function M(b,E,R,w,v){if(b.visible===!1)return;if(b.layers.test(E.layers)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&v===On)&&(!b.frustumCulled||n.intersectsObject(b))){b.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,b.matrixWorld);const U=t.update(b),O=b.material;if(Array.isArray(O)){const z=U.groups;for(let W=0,G=z.length;W<G;W++){const k=z[W],q=O[k.materialIndex];if(q&&q.visible){const j=S(b,q,w,v);b.onBeforeShadow(i,b,E,R,U,j,k),i.renderBufferDirect(R,null,U,j,b,k),b.onAfterShadow(i,b,E,R,U,j,k)}}}else if(O.visible){const z=S(b,O,w,v);b.onBeforeShadow(i,b,E,R,U,z,null),i.renderBufferDirect(R,null,U,z,b,null),b.onAfterShadow(i,b,E,R,U,z,null)}}const F=b.children;for(let U=0,O=F.length;U<O;U++)M(F[U],E,R,w,v)}function _(b){b.target.removeEventListener("dispose",_);for(const R in l){const w=l[R],v=b.target.uuid;v in w&&(w[v].dispose(),delete w[v])}}}const Cm={[Mr]:Sr,[wr]:Tr,[yr]:Er,[Ji]:br,[Sr]:Mr,[Tr]:wr,[Er]:yr,[br]:Ji};function Pm(i,t){function e(){let T=!1;const H=new Re;let N=null;const X=new Re(0,0,0,0);return{setMask:function($){N!==$&&!T&&(i.colorMask($,$,$,$),N=$)},setLocked:function($){T=$},setClear:function($,lt,pt,$t,Ct){Ct===!0&&($*=$t,lt*=$t,pt*=$t),H.set($,lt,pt,$t),X.equals(H)===!1&&(i.clearColor($,lt,pt,$t),X.copy(H))},reset:function(){T=!1,N=null,X.set(-1,0,0,0)}}}function n(){let T=!1,H=!1,N=null,X=null,$=null;return{setReversed:function(lt){if(H!==lt){const pt=t.get("EXT_clip_control");H?pt.clipControlEXT(pt.LOWER_LEFT_EXT,pt.ZERO_TO_ONE_EXT):pt.clipControlEXT(pt.LOWER_LEFT_EXT,pt.NEGATIVE_ONE_TO_ONE_EXT);const $t=$;$=null,this.setClear($t)}H=lt},getReversed:function(){return H},setTest:function(lt){lt?ot(i.DEPTH_TEST):yt(i.DEPTH_TEST)},setMask:function(lt){N!==lt&&!T&&(i.depthMask(lt),N=lt)},setFunc:function(lt){if(H&&(lt=Cm[lt]),X!==lt){switch(lt){case Mr:i.depthFunc(i.NEVER);break;case Sr:i.depthFunc(i.ALWAYS);break;case wr:i.depthFunc(i.LESS);break;case Ji:i.depthFunc(i.LEQUAL);break;case yr:i.depthFunc(i.EQUAL);break;case br:i.depthFunc(i.GEQUAL);break;case Tr:i.depthFunc(i.GREATER);break;case Er:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}X=lt}},setLocked:function(lt){T=lt},setClear:function(lt){$!==lt&&(H&&(lt=1-lt),i.clearDepth(lt),$=lt)},reset:function(){T=!1,N=null,X=null,$=null,H=!1}}}function s(){let T=!1,H=null,N=null,X=null,$=null,lt=null,pt=null,$t=null,Ct=null;return{setTest:function(Rt){T||(Rt?ot(i.STENCIL_TEST):yt(i.STENCIL_TEST))},setMask:function(Rt){H!==Rt&&!T&&(i.stencilMask(Rt),H=Rt)},setFunc:function(Rt,Yt,ie){(N!==Rt||X!==Yt||$!==ie)&&(i.stencilFunc(Rt,Yt,ie),N=Rt,X=Yt,$=ie)},setOp:function(Rt,Yt,ie){(lt!==Rt||pt!==Yt||$t!==ie)&&(i.stencilOp(Rt,Yt,ie),lt=Rt,pt=Yt,$t=ie)},setLocked:function(Rt){T=Rt},setClear:function(Rt){Ct!==Rt&&(i.clearStencil(Rt),Ct=Rt)},reset:function(){T=!1,H=null,N=null,X=null,$=null,lt=null,pt=null,$t=null,Ct=null}}}const o=new e,r=new n,a=new s,c=new WeakMap,l=new WeakMap;let h={},u={},d=new WeakMap,f=[],x=null,m=!1,g=null,p=null,y=null,S=null,M=null,_=null,b=null,E=new Ht(0,0,0),R=0,w=!1,v=null,C=null,F=null,U=null,O=null;const z=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let W=!1,G=0;const k=i.getParameter(i.VERSION);k.indexOf("WebGL")!==-1?(G=parseFloat(/^WebGL (\d)/.exec(k)[1]),W=G>=1):k.indexOf("OpenGL ES")!==-1&&(G=parseFloat(/^OpenGL ES (\d)/.exec(k)[1]),W=G>=2);let q=null,j={};const ut=i.getParameter(i.SCISSOR_BOX),Mt=i.getParameter(i.VIEWPORT),Et=new Re().fromArray(ut),J=new Re().fromArray(Mt);function ft(T,H,N,X){const $=new Uint8Array(4),lt=i.createTexture();i.bindTexture(T,lt),i.texParameteri(T,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(T,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let pt=0;pt<N;pt++)T===i.TEXTURE_3D||T===i.TEXTURE_2D_ARRAY?i.texImage3D(H,0,i.RGBA,1,1,X,0,i.RGBA,i.UNSIGNED_BYTE,$):i.texImage2D(H+pt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,$);return lt}const ht={};ht[i.TEXTURE_2D]=ft(i.TEXTURE_2D,i.TEXTURE_2D,1),ht[i.TEXTURE_CUBE_MAP]=ft(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),ht[i.TEXTURE_2D_ARRAY]=ft(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),ht[i.TEXTURE_3D]=ft(i.TEXTURE_3D,i.TEXTURE_3D,1,1),o.setClear(0,0,0,1),r.setClear(1),a.setClear(0),ot(i.DEPTH_TEST),r.setFunc(Ji),nt(!1),gt(Da),ot(i.CULL_FACE),L(Hn);function ot(T){h[T]!==!0&&(i.enable(T),h[T]=!0)}function yt(T){h[T]!==!1&&(i.disable(T),h[T]=!1)}function Pt(T,H){return u[T]!==H?(i.bindFramebuffer(T,H),u[T]=H,T===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=H),T===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=H),!0):!1}function Tt(T,H){let N=f,X=!1;if(T){N=d.get(H),N===void 0&&(N=[],d.set(H,N));const $=T.textures;if(N.length!==$.length||N[0]!==i.COLOR_ATTACHMENT0){for(let lt=0,pt=$.length;lt<pt;lt++)N[lt]=i.COLOR_ATTACHMENT0+lt;N.length=$.length,X=!0}}else N[0]!==i.BACK&&(N[0]=i.BACK,X=!0);X&&i.drawBuffers(N)}function zt(T){return x!==T?(i.useProgram(T),x=T,!0):!1}const et={[mi]:i.FUNC_ADD,[Xc]:i.FUNC_SUBTRACT,[Yc]:i.FUNC_REVERSE_SUBTRACT};et[qc]=i.MIN,et[Zc]=i.MAX;const st={[$c]:i.ZERO,[Kc]:i.ONE,[Jc]:i.SRC_COLOR,[vr]:i.SRC_ALPHA,[ih]:i.SRC_ALPHA_SATURATE,[eh]:i.DST_COLOR,[Qc]:i.DST_ALPHA,[jc]:i.ONE_MINUS_SRC_COLOR,[_r]:i.ONE_MINUS_SRC_ALPHA,[nh]:i.ONE_MINUS_DST_COLOR,[th]:i.ONE_MINUS_DST_ALPHA,[sh]:i.CONSTANT_COLOR,[oh]:i.ONE_MINUS_CONSTANT_COLOR,[rh]:i.CONSTANT_ALPHA,[ah]:i.ONE_MINUS_CONSTANT_ALPHA};function L(T,H,N,X,$,lt,pt,$t,Ct,Rt){if(T===Hn){m===!0&&(yt(i.BLEND),m=!1);return}if(m===!1&&(ot(i.BLEND),m=!0),T!==Wc){if(T!==g||Rt!==w){if((p!==mi||M!==mi)&&(i.blendEquation(i.FUNC_ADD),p=mi,M=mi),Rt)switch(T){case qi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case xr:i.blendFunc(i.ONE,i.ONE);break;case Ia:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case La:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",T);break}else switch(T){case qi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case xr:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Ia:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case La:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",T);break}y=null,S=null,_=null,b=null,E.set(0,0,0),R=0,g=T,w=Rt}return}$=$||H,lt=lt||N,pt=pt||X,(H!==p||$!==M)&&(i.blendEquationSeparate(et[H],et[$]),p=H,M=$),(N!==y||X!==S||lt!==_||pt!==b)&&(i.blendFuncSeparate(st[N],st[X],st[lt],st[pt]),y=N,S=X,_=lt,b=pt),($t.equals(E)===!1||Ct!==R)&&(i.blendColor($t.r,$t.g,$t.b,Ct),E.copy($t),R=Ct),g=T,w=!1}function Lt(T,H){T.side===we?yt(i.CULL_FACE):ot(i.CULL_FACE);let N=T.side===Qe;H&&(N=!N),nt(N),T.blending===qi&&T.transparent===!1?L(Hn):L(T.blending,T.blendEquation,T.blendSrc,T.blendDst,T.blendEquationAlpha,T.blendSrcAlpha,T.blendDstAlpha,T.blendColor,T.blendAlpha,T.premultipliedAlpha),r.setFunc(T.depthFunc),r.setTest(T.depthTest),r.setMask(T.depthWrite),o.setMask(T.colorWrite);const X=T.stencilWrite;a.setTest(X),X&&(a.setMask(T.stencilWriteMask),a.setFunc(T.stencilFunc,T.stencilRef,T.stencilFuncMask),a.setOp(T.stencilFail,T.stencilZFail,T.stencilZPass)),At(T.polygonOffset,T.polygonOffsetFactor,T.polygonOffsetUnits),T.alphaToCoverage===!0?ot(i.SAMPLE_ALPHA_TO_COVERAGE):yt(i.SAMPLE_ALPHA_TO_COVERAGE)}function nt(T){v!==T&&(T?i.frontFace(i.CW):i.frontFace(i.CCW),v=T)}function gt(T){T!==Gc?(ot(i.CULL_FACE),T!==C&&(T===Da?i.cullFace(i.BACK):T===Vc?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):yt(i.CULL_FACE),C=T}function at(T){T!==F&&(W&&i.lineWidth(T),F=T)}function At(T,H,N){T?(ot(i.POLYGON_OFFSET_FILL),(U!==H||O!==N)&&(i.polygonOffset(H,N),U=H,O=N)):yt(i.POLYGON_OFFSET_FILL)}function vt(T){T?ot(i.SCISSOR_TEST):yt(i.SCISSOR_TEST)}function I(T){T===void 0&&(T=i.TEXTURE0+z-1),q!==T&&(i.activeTexture(T),q=T)}function A(T,H,N){N===void 0&&(q===null?N=i.TEXTURE0+z-1:N=q);let X=j[N];X===void 0&&(X={type:void 0,texture:void 0},j[N]=X),(X.type!==T||X.texture!==H)&&(q!==N&&(i.activeTexture(N),q=N),i.bindTexture(T,H||ht[T]),X.type=T,X.texture=H)}function Y(){const T=j[q];T!==void 0&&T.type!==void 0&&(i.bindTexture(T.type,null),T.type=void 0,T.texture=void 0)}function it(){try{i.compressedTexImage2D.apply(i,arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function ct(){try{i.compressedTexImage3D.apply(i,arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function rt(){try{i.texSubImage2D.apply(i,arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function Dt(){try{i.texSubImage3D.apply(i,arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function wt(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function bt(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function Kt(){try{i.texStorage2D.apply(i,arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function mt(){try{i.texStorage3D.apply(i,arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function It(){try{i.texImage2D.apply(i,arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function Gt(){try{i.texImage3D.apply(i,arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function Bt(T){Et.equals(T)===!1&&(i.scissor(T.x,T.y,T.z,T.w),Et.copy(T))}function Ut(T){J.equals(T)===!1&&(i.viewport(T.x,T.y,T.z,T.w),J.copy(T))}function Jt(T,H){let N=l.get(H);N===void 0&&(N=new WeakMap,l.set(H,N));let X=N.get(T);X===void 0&&(X=i.getUniformBlockIndex(H,T.name),N.set(T,X))}function Xt(T,H){const X=l.get(H).get(T);c.get(H)!==X&&(i.uniformBlockBinding(H,X,T.__bindingPointIndex),c.set(H,X))}function _t(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),r.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},q=null,j={},u={},d=new WeakMap,f=[],x=null,m=!1,g=null,p=null,y=null,S=null,M=null,_=null,b=null,E=new Ht(0,0,0),R=0,w=!1,v=null,C=null,F=null,U=null,O=null,Et.set(0,0,i.canvas.width,i.canvas.height),J.set(0,0,i.canvas.width,i.canvas.height),o.reset(),r.reset(),a.reset()}return{buffers:{color:o,depth:r,stencil:a},enable:ot,disable:yt,bindFramebuffer:Pt,drawBuffers:Tt,useProgram:zt,setBlending:L,setMaterial:Lt,setFlipSided:nt,setCullFace:gt,setLineWidth:at,setPolygonOffset:At,setScissorTest:vt,activeTexture:I,bindTexture:A,unbindTexture:Y,compressedTexImage2D:it,compressedTexImage3D:ct,texImage2D:It,texImage3D:Gt,updateUBOMapping:Jt,uniformBlockBinding:Xt,texStorage2D:Kt,texStorage3D:mt,texSubImage2D:rt,texSubImage3D:Dt,compressedTexSubImage2D:wt,compressedTexSubImage3D:bt,scissor:Bt,viewport:Ut,reset:_t}}function Dm(i,t,e,n,s,o,r){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new xt,h=new WeakMap;let u;const d=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function x(I,A){return f?new OffscreenCanvas(I,A):Ts("canvas")}function m(I,A,Y){let it=1;const ct=vt(I);if((ct.width>Y||ct.height>Y)&&(it=Y/Math.max(ct.width,ct.height)),it<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){const rt=Math.floor(it*ct.width),Dt=Math.floor(it*ct.height);u===void 0&&(u=x(rt,Dt));const wt=A?x(rt,Dt):u;return wt.width=rt,wt.height=Dt,wt.getContext("2d").drawImage(I,0,0,rt,Dt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ct.width+"x"+ct.height+") to ("+rt+"x"+Dt+")."),wt}else return"data"in I&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ct.width+"x"+ct.height+")."),I;return I}function g(I){return I.generateMipmaps}function p(I){i.generateMipmap(I)}function y(I){return I.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?i.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function S(I,A,Y,it,ct=!1){if(I!==null){if(i[I]!==void 0)return i[I];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let rt=A;if(A===i.RED&&(Y===i.FLOAT&&(rt=i.R32F),Y===i.HALF_FLOAT&&(rt=i.R16F),Y===i.UNSIGNED_BYTE&&(rt=i.R8)),A===i.RED_INTEGER&&(Y===i.UNSIGNED_BYTE&&(rt=i.R8UI),Y===i.UNSIGNED_SHORT&&(rt=i.R16UI),Y===i.UNSIGNED_INT&&(rt=i.R32UI),Y===i.BYTE&&(rt=i.R8I),Y===i.SHORT&&(rt=i.R16I),Y===i.INT&&(rt=i.R32I)),A===i.RG&&(Y===i.FLOAT&&(rt=i.RG32F),Y===i.HALF_FLOAT&&(rt=i.RG16F),Y===i.UNSIGNED_BYTE&&(rt=i.RG8)),A===i.RG_INTEGER&&(Y===i.UNSIGNED_BYTE&&(rt=i.RG8UI),Y===i.UNSIGNED_SHORT&&(rt=i.RG16UI),Y===i.UNSIGNED_INT&&(rt=i.RG32UI),Y===i.BYTE&&(rt=i.RG8I),Y===i.SHORT&&(rt=i.RG16I),Y===i.INT&&(rt=i.RG32I)),A===i.RGB_INTEGER&&(Y===i.UNSIGNED_BYTE&&(rt=i.RGB8UI),Y===i.UNSIGNED_SHORT&&(rt=i.RGB16UI),Y===i.UNSIGNED_INT&&(rt=i.RGB32UI),Y===i.BYTE&&(rt=i.RGB8I),Y===i.SHORT&&(rt=i.RGB16I),Y===i.INT&&(rt=i.RGB32I)),A===i.RGBA_INTEGER&&(Y===i.UNSIGNED_BYTE&&(rt=i.RGBA8UI),Y===i.UNSIGNED_SHORT&&(rt=i.RGBA16UI),Y===i.UNSIGNED_INT&&(rt=i.RGBA32UI),Y===i.BYTE&&(rt=i.RGBA8I),Y===i.SHORT&&(rt=i.RGBA16I),Y===i.INT&&(rt=i.RGBA32I)),A===i.RGB&&Y===i.UNSIGNED_INT_5_9_9_9_REV&&(rt=i.RGB9_E5),A===i.RGBA){const Dt=ct?Eo:ue.getTransfer(it);Y===i.FLOAT&&(rt=i.RGBA32F),Y===i.HALF_FLOAT&&(rt=i.RGBA16F),Y===i.UNSIGNED_BYTE&&(rt=Dt===Me?i.SRGB8_ALPHA8:i.RGBA8),Y===i.UNSIGNED_SHORT_4_4_4_4&&(rt=i.RGBA4),Y===i.UNSIGNED_SHORT_5_5_5_1&&(rt=i.RGB5_A1)}return(rt===i.R16F||rt===i.R32F||rt===i.RG16F||rt===i.RG32F||rt===i.RGBA16F||rt===i.RGBA32F)&&t.get("EXT_color_buffer_float"),rt}function M(I,A){let Y;return I?A===null||A===_i||A===ts?Y=i.DEPTH24_STENCIL8:A===Cn?Y=i.DEPTH32F_STENCIL8:A===ys&&(Y=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===_i||A===ts?Y=i.DEPTH_COMPONENT24:A===Cn?Y=i.DEPTH_COMPONENT32F:A===ys&&(Y=i.DEPTH_COMPONENT16),Y}function _(I,A){return g(I)===!0||I.isFramebufferTexture&&I.minFilter!==ln&&I.minFilter!==Rn?Math.log2(Math.max(A.width,A.height))+1:I.mipmaps!==void 0&&I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?A.mipmaps.length:1}function b(I){const A=I.target;A.removeEventListener("dispose",b),R(A),A.isVideoTexture&&h.delete(A)}function E(I){const A=I.target;A.removeEventListener("dispose",E),v(A)}function R(I){const A=n.get(I);if(A.__webglInit===void 0)return;const Y=I.source,it=d.get(Y);if(it){const ct=it[A.__cacheKey];ct.usedTimes--,ct.usedTimes===0&&w(I),Object.keys(it).length===0&&d.delete(Y)}n.remove(I)}function w(I){const A=n.get(I);i.deleteTexture(A.__webglTexture);const Y=I.source,it=d.get(Y);delete it[A.__cacheKey],r.memory.textures--}function v(I){const A=n.get(I);if(I.depthTexture&&(I.depthTexture.dispose(),n.remove(I.depthTexture)),I.isWebGLCubeRenderTarget)for(let it=0;it<6;it++){if(Array.isArray(A.__webglFramebuffer[it]))for(let ct=0;ct<A.__webglFramebuffer[it].length;ct++)i.deleteFramebuffer(A.__webglFramebuffer[it][ct]);else i.deleteFramebuffer(A.__webglFramebuffer[it]);A.__webglDepthbuffer&&i.deleteRenderbuffer(A.__webglDepthbuffer[it])}else{if(Array.isArray(A.__webglFramebuffer))for(let it=0;it<A.__webglFramebuffer.length;it++)i.deleteFramebuffer(A.__webglFramebuffer[it]);else i.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&i.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&i.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let it=0;it<A.__webglColorRenderbuffer.length;it++)A.__webglColorRenderbuffer[it]&&i.deleteRenderbuffer(A.__webglColorRenderbuffer[it]);A.__webglDepthRenderbuffer&&i.deleteRenderbuffer(A.__webglDepthRenderbuffer)}const Y=I.textures;for(let it=0,ct=Y.length;it<ct;it++){const rt=n.get(Y[it]);rt.__webglTexture&&(i.deleteTexture(rt.__webglTexture),r.memory.textures--),n.remove(Y[it])}n.remove(I)}let C=0;function F(){C=0}function U(){const I=C;return I>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+I+" texture units while this GPU supports only "+s.maxTextures),C+=1,I}function O(I){const A=[];return A.push(I.wrapS),A.push(I.wrapT),A.push(I.wrapR||0),A.push(I.magFilter),A.push(I.minFilter),A.push(I.anisotropy),A.push(I.internalFormat),A.push(I.format),A.push(I.type),A.push(I.generateMipmaps),A.push(I.premultiplyAlpha),A.push(I.flipY),A.push(I.unpackAlignment),A.push(I.colorSpace),A.join()}function z(I,A){const Y=n.get(I);if(I.isVideoTexture&&at(I),I.isRenderTargetTexture===!1&&I.version>0&&Y.__version!==I.version){const it=I.image;if(it===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(it.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{J(Y,I,A);return}}e.bindTexture(i.TEXTURE_2D,Y.__webglTexture,i.TEXTURE0+A)}function W(I,A){const Y=n.get(I);if(I.version>0&&Y.__version!==I.version){J(Y,I,A);return}e.bindTexture(i.TEXTURE_2D_ARRAY,Y.__webglTexture,i.TEXTURE0+A)}function G(I,A){const Y=n.get(I);if(I.version>0&&Y.__version!==I.version){J(Y,I,A);return}e.bindTexture(i.TEXTURE_3D,Y.__webglTexture,i.TEXTURE0+A)}function k(I,A){const Y=n.get(I);if(I.version>0&&Y.__version!==I.version){ft(Y,I,A);return}e.bindTexture(i.TEXTURE_CUBE_MAP,Y.__webglTexture,i.TEXTURE0+A)}const q={[Pn]:i.REPEAT,[Bn]:i.CLAMP_TO_EDGE,[Cr]:i.MIRRORED_REPEAT},j={[ln]:i.NEAREST,[uh]:i.NEAREST_MIPMAP_NEAREST,[Bs]:i.NEAREST_MIPMAP_LINEAR,[Rn]:i.LINEAR,[Fo]:i.LINEAR_MIPMAP_NEAREST,[xi]:i.LINEAR_MIPMAP_LINEAR},ut={[mh]:i.NEVER,[Sh]:i.ALWAYS,[gh]:i.LESS,[lc]:i.LEQUAL,[xh]:i.EQUAL,[Mh]:i.GEQUAL,[vh]:i.GREATER,[_h]:i.NOTEQUAL};function Mt(I,A){if(A.type===Cn&&t.has("OES_texture_float_linear")===!1&&(A.magFilter===Rn||A.magFilter===Fo||A.magFilter===Bs||A.magFilter===xi||A.minFilter===Rn||A.minFilter===Fo||A.minFilter===Bs||A.minFilter===xi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(I,i.TEXTURE_WRAP_S,q[A.wrapS]),i.texParameteri(I,i.TEXTURE_WRAP_T,q[A.wrapT]),(I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY)&&i.texParameteri(I,i.TEXTURE_WRAP_R,q[A.wrapR]),i.texParameteri(I,i.TEXTURE_MAG_FILTER,j[A.magFilter]),i.texParameteri(I,i.TEXTURE_MIN_FILTER,j[A.minFilter]),A.compareFunction&&(i.texParameteri(I,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(I,i.TEXTURE_COMPARE_FUNC,ut[A.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===ln||A.minFilter!==Bs&&A.minFilter!==xi||A.type===Cn&&t.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||n.get(A).__currentAnisotropy){const Y=t.get("EXT_texture_filter_anisotropic");i.texParameterf(I,Y.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,s.getMaxAnisotropy())),n.get(A).__currentAnisotropy=A.anisotropy}}}function Et(I,A){let Y=!1;I.__webglInit===void 0&&(I.__webglInit=!0,A.addEventListener("dispose",b));const it=A.source;let ct=d.get(it);ct===void 0&&(ct={},d.set(it,ct));const rt=O(A);if(rt!==I.__cacheKey){ct[rt]===void 0&&(ct[rt]={texture:i.createTexture(),usedTimes:0},r.memory.textures++,Y=!0),ct[rt].usedTimes++;const Dt=ct[I.__cacheKey];Dt!==void 0&&(ct[I.__cacheKey].usedTimes--,Dt.usedTimes===0&&w(A)),I.__cacheKey=rt,I.__webglTexture=ct[rt].texture}return Y}function J(I,A,Y){let it=i.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&(it=i.TEXTURE_2D_ARRAY),A.isData3DTexture&&(it=i.TEXTURE_3D);const ct=Et(I,A),rt=A.source;e.bindTexture(it,I.__webglTexture,i.TEXTURE0+Y);const Dt=n.get(rt);if(rt.version!==Dt.__version||ct===!0){e.activeTexture(i.TEXTURE0+Y);const wt=ue.getPrimaries(ue.workingColorSpace),bt=A.colorSpace===zn?null:ue.getPrimaries(A.colorSpace),Kt=A.colorSpace===zn||wt===bt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,A.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,A.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Kt);let mt=m(A.image,!1,s.maxTextureSize);mt=At(A,mt);const It=o.convert(A.format,A.colorSpace),Gt=o.convert(A.type);let Bt=S(A.internalFormat,It,Gt,A.colorSpace,A.isVideoTexture);Mt(it,A);let Ut;const Jt=A.mipmaps,Xt=A.isVideoTexture!==!0,_t=Dt.__version===void 0||ct===!0,T=rt.dataReady,H=_(A,mt);if(A.isDepthTexture)Bt=M(A.format===es,A.type),_t&&(Xt?e.texStorage2D(i.TEXTURE_2D,1,Bt,mt.width,mt.height):e.texImage2D(i.TEXTURE_2D,0,Bt,mt.width,mt.height,0,It,Gt,null));else if(A.isDataTexture)if(Jt.length>0){Xt&&_t&&e.texStorage2D(i.TEXTURE_2D,H,Bt,Jt[0].width,Jt[0].height);for(let N=0,X=Jt.length;N<X;N++)Ut=Jt[N],Xt?T&&e.texSubImage2D(i.TEXTURE_2D,N,0,0,Ut.width,Ut.height,It,Gt,Ut.data):e.texImage2D(i.TEXTURE_2D,N,Bt,Ut.width,Ut.height,0,It,Gt,Ut.data);A.generateMipmaps=!1}else Xt?(_t&&e.texStorage2D(i.TEXTURE_2D,H,Bt,mt.width,mt.height),T&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,mt.width,mt.height,It,Gt,mt.data)):e.texImage2D(i.TEXTURE_2D,0,Bt,mt.width,mt.height,0,It,Gt,mt.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){Xt&&_t&&e.texStorage3D(i.TEXTURE_2D_ARRAY,H,Bt,Jt[0].width,Jt[0].height,mt.depth);for(let N=0,X=Jt.length;N<X;N++)if(Ut=Jt[N],A.format!==_n)if(It!==null)if(Xt){if(T)if(A.layerUpdates.size>0){const $=pl(Ut.width,Ut.height,A.format,A.type);for(const lt of A.layerUpdates){const pt=Ut.data.subarray(lt*$/Ut.data.BYTES_PER_ELEMENT,(lt+1)*$/Ut.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,N,0,0,lt,Ut.width,Ut.height,1,It,pt)}A.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,N,0,0,0,Ut.width,Ut.height,mt.depth,It,Ut.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,N,Bt,Ut.width,Ut.height,mt.depth,0,Ut.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Xt?T&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,N,0,0,0,Ut.width,Ut.height,mt.depth,It,Gt,Ut.data):e.texImage3D(i.TEXTURE_2D_ARRAY,N,Bt,Ut.width,Ut.height,mt.depth,0,It,Gt,Ut.data)}else{Xt&&_t&&e.texStorage2D(i.TEXTURE_2D,H,Bt,Jt[0].width,Jt[0].height);for(let N=0,X=Jt.length;N<X;N++)Ut=Jt[N],A.format!==_n?It!==null?Xt?T&&e.compressedTexSubImage2D(i.TEXTURE_2D,N,0,0,Ut.width,Ut.height,It,Ut.data):e.compressedTexImage2D(i.TEXTURE_2D,N,Bt,Ut.width,Ut.height,0,Ut.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Xt?T&&e.texSubImage2D(i.TEXTURE_2D,N,0,0,Ut.width,Ut.height,It,Gt,Ut.data):e.texImage2D(i.TEXTURE_2D,N,Bt,Ut.width,Ut.height,0,It,Gt,Ut.data)}else if(A.isDataArrayTexture)if(Xt){if(_t&&e.texStorage3D(i.TEXTURE_2D_ARRAY,H,Bt,mt.width,mt.height,mt.depth),T)if(A.layerUpdates.size>0){const N=pl(mt.width,mt.height,A.format,A.type);for(const X of A.layerUpdates){const $=mt.data.subarray(X*N/mt.data.BYTES_PER_ELEMENT,(X+1)*N/mt.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,X,mt.width,mt.height,1,It,Gt,$)}A.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,mt.width,mt.height,mt.depth,It,Gt,mt.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Bt,mt.width,mt.height,mt.depth,0,It,Gt,mt.data);else if(A.isData3DTexture)Xt?(_t&&e.texStorage3D(i.TEXTURE_3D,H,Bt,mt.width,mt.height,mt.depth),T&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,mt.width,mt.height,mt.depth,It,Gt,mt.data)):e.texImage3D(i.TEXTURE_3D,0,Bt,mt.width,mt.height,mt.depth,0,It,Gt,mt.data);else if(A.isFramebufferTexture){if(_t)if(Xt)e.texStorage2D(i.TEXTURE_2D,H,Bt,mt.width,mt.height);else{let N=mt.width,X=mt.height;for(let $=0;$<H;$++)e.texImage2D(i.TEXTURE_2D,$,Bt,N,X,0,It,Gt,null),N>>=1,X>>=1}}else if(Jt.length>0){if(Xt&&_t){const N=vt(Jt[0]);e.texStorage2D(i.TEXTURE_2D,H,Bt,N.width,N.height)}for(let N=0,X=Jt.length;N<X;N++)Ut=Jt[N],Xt?T&&e.texSubImage2D(i.TEXTURE_2D,N,0,0,It,Gt,Ut):e.texImage2D(i.TEXTURE_2D,N,Bt,It,Gt,Ut);A.generateMipmaps=!1}else if(Xt){if(_t){const N=vt(mt);e.texStorage2D(i.TEXTURE_2D,H,Bt,N.width,N.height)}T&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,It,Gt,mt)}else e.texImage2D(i.TEXTURE_2D,0,Bt,It,Gt,mt);g(A)&&p(it),Dt.__version=rt.version,A.onUpdate&&A.onUpdate(A)}I.__version=A.version}function ft(I,A,Y){if(A.image.length!==6)return;const it=Et(I,A),ct=A.source;e.bindTexture(i.TEXTURE_CUBE_MAP,I.__webglTexture,i.TEXTURE0+Y);const rt=n.get(ct);if(ct.version!==rt.__version||it===!0){e.activeTexture(i.TEXTURE0+Y);const Dt=ue.getPrimaries(ue.workingColorSpace),wt=A.colorSpace===zn?null:ue.getPrimaries(A.colorSpace),bt=A.colorSpace===zn||Dt===wt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,A.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,A.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,bt);const Kt=A.isCompressedTexture||A.image[0].isCompressedTexture,mt=A.image[0]&&A.image[0].isDataTexture,It=[];for(let X=0;X<6;X++)!Kt&&!mt?It[X]=m(A.image[X],!0,s.maxCubemapSize):It[X]=mt?A.image[X].image:A.image[X],It[X]=At(A,It[X]);const Gt=It[0],Bt=o.convert(A.format,A.colorSpace),Ut=o.convert(A.type),Jt=S(A.internalFormat,Bt,Ut,A.colorSpace),Xt=A.isVideoTexture!==!0,_t=rt.__version===void 0||it===!0,T=ct.dataReady;let H=_(A,Gt);Mt(i.TEXTURE_CUBE_MAP,A);let N;if(Kt){Xt&&_t&&e.texStorage2D(i.TEXTURE_CUBE_MAP,H,Jt,Gt.width,Gt.height);for(let X=0;X<6;X++){N=It[X].mipmaps;for(let $=0;$<N.length;$++){const lt=N[$];A.format!==_n?Bt!==null?Xt?T&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,$,0,0,lt.width,lt.height,Bt,lt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,$,Jt,lt.width,lt.height,0,lt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Xt?T&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,$,0,0,lt.width,lt.height,Bt,Ut,lt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,$,Jt,lt.width,lt.height,0,Bt,Ut,lt.data)}}}else{if(N=A.mipmaps,Xt&&_t){N.length>0&&H++;const X=vt(It[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,H,Jt,X.width,X.height)}for(let X=0;X<6;X++)if(mt){Xt?T&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,0,0,0,It[X].width,It[X].height,Bt,Ut,It[X].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,0,Jt,It[X].width,It[X].height,0,Bt,Ut,It[X].data);for(let $=0;$<N.length;$++){const pt=N[$].image[X].image;Xt?T&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,$+1,0,0,pt.width,pt.height,Bt,Ut,pt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,$+1,Jt,pt.width,pt.height,0,Bt,Ut,pt.data)}}else{Xt?T&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,0,0,0,Bt,Ut,It[X]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,0,Jt,Bt,Ut,It[X]);for(let $=0;$<N.length;$++){const lt=N[$];Xt?T&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,$+1,0,0,Bt,Ut,lt.image[X]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,$+1,Jt,Bt,Ut,lt.image[X])}}}g(A)&&p(i.TEXTURE_CUBE_MAP),rt.__version=ct.version,A.onUpdate&&A.onUpdate(A)}I.__version=A.version}function ht(I,A,Y,it,ct,rt){const Dt=o.convert(Y.format,Y.colorSpace),wt=o.convert(Y.type),bt=S(Y.internalFormat,Dt,wt,Y.colorSpace),Kt=n.get(A),mt=n.get(Y);if(mt.__renderTarget=A,!Kt.__hasExternalTextures){const It=Math.max(1,A.width>>rt),Gt=Math.max(1,A.height>>rt);ct===i.TEXTURE_3D||ct===i.TEXTURE_2D_ARRAY?e.texImage3D(ct,rt,bt,It,Gt,A.depth,0,Dt,wt,null):e.texImage2D(ct,rt,bt,It,Gt,0,Dt,wt,null)}e.bindFramebuffer(i.FRAMEBUFFER,I),gt(A)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,it,ct,mt.__webglTexture,0,nt(A)):(ct===i.TEXTURE_2D||ct>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ct<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,it,ct,mt.__webglTexture,rt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function ot(I,A,Y){if(i.bindRenderbuffer(i.RENDERBUFFER,I),A.depthBuffer){const it=A.depthTexture,ct=it&&it.isDepthTexture?it.type:null,rt=M(A.stencilBuffer,ct),Dt=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,wt=nt(A);gt(A)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,wt,rt,A.width,A.height):Y?i.renderbufferStorageMultisample(i.RENDERBUFFER,wt,rt,A.width,A.height):i.renderbufferStorage(i.RENDERBUFFER,rt,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Dt,i.RENDERBUFFER,I)}else{const it=A.textures;for(let ct=0;ct<it.length;ct++){const rt=it[ct],Dt=o.convert(rt.format,rt.colorSpace),wt=o.convert(rt.type),bt=S(rt.internalFormat,Dt,wt,rt.colorSpace),Kt=nt(A);Y&&gt(A)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Kt,bt,A.width,A.height):gt(A)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Kt,bt,A.width,A.height):i.renderbufferStorage(i.RENDERBUFFER,bt,A.width,A.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function yt(I,A){if(A&&A.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,I),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const it=n.get(A.depthTexture);it.__renderTarget=A,(!it.__webglTexture||A.depthTexture.image.width!==A.width||A.depthTexture.image.height!==A.height)&&(A.depthTexture.image.width=A.width,A.depthTexture.image.height=A.height,A.depthTexture.needsUpdate=!0),z(A.depthTexture,0);const ct=it.__webglTexture,rt=nt(A);if(A.depthTexture.format===Zi)gt(A)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ct,0,rt):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ct,0);else if(A.depthTexture.format===es)gt(A)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ct,0,rt):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ct,0);else throw new Error("Unknown depthTexture format")}function Pt(I){const A=n.get(I),Y=I.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==I.depthTexture){const it=I.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),it){const ct=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,it.removeEventListener("dispose",ct)};it.addEventListener("dispose",ct),A.__depthDisposeCallback=ct}A.__boundDepthTexture=it}if(I.depthTexture&&!A.__autoAllocateDepthBuffer){if(Y)throw new Error("target.depthTexture not supported in Cube render targets");yt(A.__webglFramebuffer,I)}else if(Y){A.__webglDepthbuffer=[];for(let it=0;it<6;it++)if(e.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer[it]),A.__webglDepthbuffer[it]===void 0)A.__webglDepthbuffer[it]=i.createRenderbuffer(),ot(A.__webglDepthbuffer[it],I,!1);else{const ct=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,rt=A.__webglDepthbuffer[it];i.bindRenderbuffer(i.RENDERBUFFER,rt),i.framebufferRenderbuffer(i.FRAMEBUFFER,ct,i.RENDERBUFFER,rt)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=i.createRenderbuffer(),ot(A.__webglDepthbuffer,I,!1);else{const it=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ct=A.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ct),i.framebufferRenderbuffer(i.FRAMEBUFFER,it,i.RENDERBUFFER,ct)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Tt(I,A,Y){const it=n.get(I);A!==void 0&&ht(it.__webglFramebuffer,I,I.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),Y!==void 0&&Pt(I)}function zt(I){const A=I.texture,Y=n.get(I),it=n.get(A);I.addEventListener("dispose",E);const ct=I.textures,rt=I.isWebGLCubeRenderTarget===!0,Dt=ct.length>1;if(Dt||(it.__webglTexture===void 0&&(it.__webglTexture=i.createTexture()),it.__version=A.version,r.memory.textures++),rt){Y.__webglFramebuffer=[];for(let wt=0;wt<6;wt++)if(A.mipmaps&&A.mipmaps.length>0){Y.__webglFramebuffer[wt]=[];for(let bt=0;bt<A.mipmaps.length;bt++)Y.__webglFramebuffer[wt][bt]=i.createFramebuffer()}else Y.__webglFramebuffer[wt]=i.createFramebuffer()}else{if(A.mipmaps&&A.mipmaps.length>0){Y.__webglFramebuffer=[];for(let wt=0;wt<A.mipmaps.length;wt++)Y.__webglFramebuffer[wt]=i.createFramebuffer()}else Y.__webglFramebuffer=i.createFramebuffer();if(Dt)for(let wt=0,bt=ct.length;wt<bt;wt++){const Kt=n.get(ct[wt]);Kt.__webglTexture===void 0&&(Kt.__webglTexture=i.createTexture(),r.memory.textures++)}if(I.samples>0&&gt(I)===!1){Y.__webglMultisampledFramebuffer=i.createFramebuffer(),Y.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,Y.__webglMultisampledFramebuffer);for(let wt=0;wt<ct.length;wt++){const bt=ct[wt];Y.__webglColorRenderbuffer[wt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,Y.__webglColorRenderbuffer[wt]);const Kt=o.convert(bt.format,bt.colorSpace),mt=o.convert(bt.type),It=S(bt.internalFormat,Kt,mt,bt.colorSpace,I.isXRRenderTarget===!0),Gt=nt(I);i.renderbufferStorageMultisample(i.RENDERBUFFER,Gt,It,I.width,I.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+wt,i.RENDERBUFFER,Y.__webglColorRenderbuffer[wt])}i.bindRenderbuffer(i.RENDERBUFFER,null),I.depthBuffer&&(Y.__webglDepthRenderbuffer=i.createRenderbuffer(),ot(Y.__webglDepthRenderbuffer,I,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(rt){e.bindTexture(i.TEXTURE_CUBE_MAP,it.__webglTexture),Mt(i.TEXTURE_CUBE_MAP,A);for(let wt=0;wt<6;wt++)if(A.mipmaps&&A.mipmaps.length>0)for(let bt=0;bt<A.mipmaps.length;bt++)ht(Y.__webglFramebuffer[wt][bt],I,A,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+wt,bt);else ht(Y.__webglFramebuffer[wt],I,A,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+wt,0);g(A)&&p(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Dt){for(let wt=0,bt=ct.length;wt<bt;wt++){const Kt=ct[wt],mt=n.get(Kt);e.bindTexture(i.TEXTURE_2D,mt.__webglTexture),Mt(i.TEXTURE_2D,Kt),ht(Y.__webglFramebuffer,I,Kt,i.COLOR_ATTACHMENT0+wt,i.TEXTURE_2D,0),g(Kt)&&p(i.TEXTURE_2D)}e.unbindTexture()}else{let wt=i.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(wt=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(wt,it.__webglTexture),Mt(wt,A),A.mipmaps&&A.mipmaps.length>0)for(let bt=0;bt<A.mipmaps.length;bt++)ht(Y.__webglFramebuffer[bt],I,A,i.COLOR_ATTACHMENT0,wt,bt);else ht(Y.__webglFramebuffer,I,A,i.COLOR_ATTACHMENT0,wt,0);g(A)&&p(wt),e.unbindTexture()}I.depthBuffer&&Pt(I)}function et(I){const A=I.textures;for(let Y=0,it=A.length;Y<it;Y++){const ct=A[Y];if(g(ct)){const rt=y(I),Dt=n.get(ct).__webglTexture;e.bindTexture(rt,Dt),p(rt),e.unbindTexture()}}}const st=[],L=[];function Lt(I){if(I.samples>0){if(gt(I)===!1){const A=I.textures,Y=I.width,it=I.height;let ct=i.COLOR_BUFFER_BIT;const rt=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Dt=n.get(I),wt=A.length>1;if(wt)for(let bt=0;bt<A.length;bt++)e.bindFramebuffer(i.FRAMEBUFFER,Dt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,Dt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,Dt.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Dt.__webglFramebuffer);for(let bt=0;bt<A.length;bt++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(ct|=i.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(ct|=i.STENCIL_BUFFER_BIT)),wt){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Dt.__webglColorRenderbuffer[bt]);const Kt=n.get(A[bt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Kt,0)}i.blitFramebuffer(0,0,Y,it,0,0,Y,it,ct,i.NEAREST),c===!0&&(st.length=0,L.length=0,st.push(i.COLOR_ATTACHMENT0+bt),I.depthBuffer&&I.resolveDepthBuffer===!1&&(st.push(rt),L.push(rt),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,L)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,st))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),wt)for(let bt=0;bt<A.length;bt++){e.bindFramebuffer(i.FRAMEBUFFER,Dt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.RENDERBUFFER,Dt.__webglColorRenderbuffer[bt]);const Kt=n.get(A[bt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,Dt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.TEXTURE_2D,Kt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Dt.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.resolveDepthBuffer===!1&&c){const A=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[A])}}}function nt(I){return Math.min(s.maxSamples,I.samples)}function gt(I){const A=n.get(I);return I.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function at(I){const A=r.render.frame;h.get(I)!==A&&(h.set(I,A),I.update())}function At(I,A){const Y=I.colorSpace,it=I.format,ct=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||Y!==ns&&Y!==zn&&(ue.getTransfer(Y)===Me?(it!==_n||ct!==Xn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",Y)),A}function vt(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(l.width=I.naturalWidth||I.width,l.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(l.width=I.displayWidth,l.height=I.displayHeight):(l.width=I.width,l.height=I.height),l}this.allocateTextureUnit=U,this.resetTextureUnits=F,this.setTexture2D=z,this.setTexture2DArray=W,this.setTexture3D=G,this.setTextureCube=k,this.rebindTextures=Tt,this.setupRenderTarget=zt,this.updateRenderTargetMipmap=et,this.updateMultisampleRenderTarget=Lt,this.setupDepthRenderbuffer=Pt,this.setupFrameBufferTexture=ht,this.useMultisampledRTT=gt}function Im(i,t){function e(n,s=zn){let o;const r=ue.getTransfer(s);if(n===Xn)return i.UNSIGNED_BYTE;if(n===ua)return i.UNSIGNED_SHORT_4_4_4_4;if(n===da)return i.UNSIGNED_SHORT_5_5_5_1;if(n===tc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===jl)return i.BYTE;if(n===Ql)return i.SHORT;if(n===ys)return i.UNSIGNED_SHORT;if(n===ha)return i.INT;if(n===_i)return i.UNSIGNED_INT;if(n===Cn)return i.FLOAT;if(n===Gn)return i.HALF_FLOAT;if(n===ec)return i.ALPHA;if(n===nc)return i.RGB;if(n===_n)return i.RGBA;if(n===ic)return i.LUMINANCE;if(n===sc)return i.LUMINANCE_ALPHA;if(n===Zi)return i.DEPTH_COMPONENT;if(n===es)return i.DEPTH_STENCIL;if(n===fa)return i.RED;if(n===pa)return i.RED_INTEGER;if(n===oc)return i.RG;if(n===ma)return i.RG_INTEGER;if(n===ga)return i.RGBA_INTEGER;if(n===_o||n===Mo||n===So||n===wo)if(r===Me)if(o=t.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(n===_o)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Mo)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===So)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===wo)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=t.get("WEBGL_compressed_texture_s3tc"),o!==null){if(n===_o)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Mo)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===So)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===wo)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Pr||n===Dr||n===Ir||n===Lr)if(o=t.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(n===Pr)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Dr)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ir)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Lr)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ur||n===Nr||n===Fr)if(o=t.get("WEBGL_compressed_texture_etc"),o!==null){if(n===Ur||n===Nr)return r===Me?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(n===Fr)return r===Me?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Or||n===zr||n===Br||n===kr||n===Hr||n===Gr||n===Vr||n===Wr||n===Xr||n===Yr||n===qr||n===Zr||n===$r||n===Kr)if(o=t.get("WEBGL_compressed_texture_astc"),o!==null){if(n===Or)return r===Me?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===zr)return r===Me?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Br)return r===Me?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===kr)return r===Me?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Hr)return r===Me?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Gr)return r===Me?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Vr)return r===Me?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Wr)return r===Me?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Xr)return r===Me?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Yr)return r===Me?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===qr)return r===Me?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Zr)return r===Me?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===$r)return r===Me?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Kr)return r===Me?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===yo||n===Jr||n===jr)if(o=t.get("EXT_texture_compression_bptc"),o!==null){if(n===yo)return r===Me?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Jr)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===jr)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===rc||n===Qr||n===ta||n===ea)if(o=t.get("EXT_texture_compression_rgtc"),o!==null){if(n===yo)return o.COMPRESSED_RED_RGTC1_EXT;if(n===Qr)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ta)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===ea)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ts?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}const Lm={type:"move"};class fr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new pe,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new pe,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new V,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new V),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new pe,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new V,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new V),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,o=null,r=null;const a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){r=!0;for(const m of t.hand.values()){const g=e.getJointPose(m,n),p=this._getHandJoint(l,m);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}const h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,x=.005;l.inputState.pinching&&d>f+x?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&d<=f-x&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(o=e.getPose(t.gripSpace,n),o!==null&&(c.matrix.fromArray(o.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,o.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(o.linearVelocity)):c.hasLinearVelocity=!1,o.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(o.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&o!==null&&(s=o),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Lm)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=o!==null),l!==null&&(l.visible=r!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new pe;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const Um=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Nm=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class Fm{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const s=new Ve,o=t.properties.get(s);o.__webglTexture=e.texture,(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new Ze({vertexShader:Um,fragmentShader:Nm,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new P(new Wt(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Om extends os{constructor(t,e){super();const n=this;let s=null,o=1,r=null,a="local-floor",c=1,l=null,h=null,u=null,d=null,f=null,x=null;const m=new Fm,g=e.getContextAttributes();let p=null,y=null;const S=[],M=[],_=new xt;let b=null;const E=new dn;E.viewport=new Re;const R=new dn;R.viewport=new Re;const w=[E,R],v=new nd;let C=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(J){let ft=S[J];return ft===void 0&&(ft=new fr,S[J]=ft),ft.getTargetRaySpace()},this.getControllerGrip=function(J){let ft=S[J];return ft===void 0&&(ft=new fr,S[J]=ft),ft.getGripSpace()},this.getHand=function(J){let ft=S[J];return ft===void 0&&(ft=new fr,S[J]=ft),ft.getHandSpace()};function U(J){const ft=M.indexOf(J.inputSource);if(ft===-1)return;const ht=S[ft];ht!==void 0&&(ht.update(J.inputSource,J.frame,l||r),ht.dispatchEvent({type:J.type,data:J.inputSource}))}function O(){s.removeEventListener("select",U),s.removeEventListener("selectstart",U),s.removeEventListener("selectend",U),s.removeEventListener("squeeze",U),s.removeEventListener("squeezestart",U),s.removeEventListener("squeezeend",U),s.removeEventListener("end",O),s.removeEventListener("inputsourceschange",z);for(let J=0;J<S.length;J++){const ft=M[J];ft!==null&&(M[J]=null,S[J].disconnect(ft))}C=null,F=null,m.reset(),t.setRenderTarget(p),f=null,d=null,u=null,s=null,y=null,Et.stop(),n.isPresenting=!1,t.setPixelRatio(b),t.setSize(_.width,_.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(J){o=J,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(J){a=J,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||r},this.setReferenceSpace=function(J){l=J},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u},this.getFrame=function(){return x},this.getSession=function(){return s},this.setSession=async function(J){if(s=J,s!==null){if(p=t.getRenderTarget(),s.addEventListener("select",U),s.addEventListener("selectstart",U),s.addEventListener("selectend",U),s.addEventListener("squeeze",U),s.addEventListener("squeezestart",U),s.addEventListener("squeezeend",U),s.addEventListener("end",O),s.addEventListener("inputsourceschange",z),g.xrCompatible!==!0&&await e.makeXRCompatible(),b=t.getPixelRatio(),t.getSize(_),s.enabledFeatures!==void 0&&s.enabledFeatures.includes("layers")){let ht=null,ot=null,yt=null;g.depth&&(yt=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,ht=g.stencil?es:Zi,ot=g.stencil?ts:_i);const Pt={colorFormat:e.RGBA8,depthFormat:yt,scaleFactor:o};u=new XRWebGLBinding(s,e),d=u.createProjectionLayer(Pt),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),y=new Mn(d.textureWidth,d.textureHeight,{format:_n,type:Xn,depthTexture:new Mc(d.textureWidth,d.textureHeight,ot,void 0,void 0,void 0,void 0,void 0,void 0,ht),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}else{const ht={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:o};f=new XRWebGLLayer(s,e,ht),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new Mn(f.framebufferWidth,f.framebufferHeight,{format:_n,type:Xn,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil})}y.isXRRenderTarget=!0,this.setFoveation(c),l=null,r=await s.requestReferenceSpace(a),Et.setContext(s),Et.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function z(J){for(let ft=0;ft<J.removed.length;ft++){const ht=J.removed[ft],ot=M.indexOf(ht);ot>=0&&(M[ot]=null,S[ot].disconnect(ht))}for(let ft=0;ft<J.added.length;ft++){const ht=J.added[ft];let ot=M.indexOf(ht);if(ot===-1){for(let Pt=0;Pt<S.length;Pt++)if(Pt>=M.length){M.push(ht),ot=Pt;break}else if(M[Pt]===null){M[Pt]=ht,ot=Pt;break}if(ot===-1)break}const yt=S[ot];yt&&yt.connect(ht)}}const W=new V,G=new V;function k(J,ft,ht){W.setFromMatrixPosition(ft.matrixWorld),G.setFromMatrixPosition(ht.matrixWorld);const ot=W.distanceTo(G),yt=ft.projectionMatrix.elements,Pt=ht.projectionMatrix.elements,Tt=yt[14]/(yt[10]-1),zt=yt[14]/(yt[10]+1),et=(yt[9]+1)/yt[5],st=(yt[9]-1)/yt[5],L=(yt[8]-1)/yt[0],Lt=(Pt[8]+1)/Pt[0],nt=Tt*L,gt=Tt*Lt,at=ot/(-L+Lt),At=at*-L;if(ft.matrixWorld.decompose(J.position,J.quaternion,J.scale),J.translateX(At),J.translateZ(at),J.matrixWorld.compose(J.position,J.quaternion,J.scale),J.matrixWorldInverse.copy(J.matrixWorld).invert(),yt[10]===-1)J.projectionMatrix.copy(ft.projectionMatrix),J.projectionMatrixInverse.copy(ft.projectionMatrixInverse);else{const vt=Tt+at,I=zt+at,A=nt-At,Y=gt+(ot-At),it=et*zt/I*vt,ct=st*zt/I*vt;J.projectionMatrix.makePerspective(A,Y,it,ct,vt,I),J.projectionMatrixInverse.copy(J.projectionMatrix).invert()}}function q(J,ft){ft===null?J.matrixWorld.copy(J.matrix):J.matrixWorld.multiplyMatrices(ft.matrixWorld,J.matrix),J.matrixWorldInverse.copy(J.matrixWorld).invert()}this.updateCamera=function(J){if(s===null)return;let ft=J.near,ht=J.far;m.texture!==null&&(m.depthNear>0&&(ft=m.depthNear),m.depthFar>0&&(ht=m.depthFar)),v.near=R.near=E.near=ft,v.far=R.far=E.far=ht,(C!==v.near||F!==v.far)&&(s.updateRenderState({depthNear:v.near,depthFar:v.far}),C=v.near,F=v.far),E.layers.mask=J.layers.mask|2,R.layers.mask=J.layers.mask|4,v.layers.mask=E.layers.mask|R.layers.mask;const ot=J.parent,yt=v.cameras;q(v,ot);for(let Pt=0;Pt<yt.length;Pt++)q(yt[Pt],ot);yt.length===2?k(v,E,R):v.projectionMatrix.copy(E.projectionMatrix),j(J,v,ot)};function j(J,ft,ht){ht===null?J.matrix.copy(ft.matrixWorld):(J.matrix.copy(ht.matrixWorld),J.matrix.invert(),J.matrix.multiply(ft.matrixWorld)),J.matrix.decompose(J.position,J.quaternion,J.scale),J.updateMatrixWorld(!0),J.projectionMatrix.copy(ft.projectionMatrix),J.projectionMatrixInverse.copy(ft.projectionMatrixInverse),J.isPerspectiveCamera&&(J.fov=bs*2*Math.atan(1/J.projectionMatrix.elements[5]),J.zoom=1)}this.getCamera=function(){return v},this.getFoveation=function(){if(!(d===null&&f===null))return c},this.setFoveation=function(J){c=J,d!==null&&(d.fixedFoveation=J),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=J)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(v)};let ut=null;function Mt(J,ft){if(h=ft.getViewerPose(l||r),x=ft,h!==null){const ht=h.views;f!==null&&(t.setRenderTargetFramebuffer(y,f.framebuffer),t.setRenderTarget(y));let ot=!1;ht.length!==v.cameras.length&&(v.cameras.length=0,ot=!0);for(let Pt=0;Pt<ht.length;Pt++){const Tt=ht[Pt];let zt=null;if(f!==null)zt=f.getViewport(Tt);else{const st=u.getViewSubImage(d,Tt);zt=st.viewport,Pt===0&&(t.setRenderTargetTextures(y,st.colorTexture,d.ignoreDepthValues?void 0:st.depthStencilTexture),t.setRenderTarget(y))}let et=w[Pt];et===void 0&&(et=new dn,et.layers.enable(Pt),et.viewport=new Re,w[Pt]=et),et.matrix.fromArray(Tt.transform.matrix),et.matrix.decompose(et.position,et.quaternion,et.scale),et.projectionMatrix.fromArray(Tt.projectionMatrix),et.projectionMatrixInverse.copy(et.projectionMatrix).invert(),et.viewport.set(zt.x,zt.y,zt.width,zt.height),Pt===0&&(v.matrix.copy(et.matrix),v.matrix.decompose(v.position,v.quaternion,v.scale)),ot===!0&&v.cameras.push(et)}const yt=s.enabledFeatures;if(yt&&yt.includes("depth-sensing")){const Pt=u.getDepthInformation(ht[0]);Pt&&Pt.isValid&&Pt.texture&&m.init(t,Pt,s.renderState)}}for(let ht=0;ht<S.length;ht++){const ot=M[ht],yt=S[ht];ot!==null&&yt!==void 0&&yt.update(ot,ft,l||r)}ut&&ut(J,ft),ft.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ft}),x=null}const Et=new Cc;Et.setAnimationLoop(Mt),this.setAnimationLoop=function(J){ut=J},this.dispose=function(){}}}const hi=new Sn,zm=new ye;function Bm(i,t){function e(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function n(g,p){p.color.getRGB(g.fogColor.value,gc(i)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function s(g,p,y,S,M){p.isMeshBasicMaterial||p.isMeshLambertMaterial?o(g,p):p.isMeshToonMaterial?(o(g,p),u(g,p)):p.isMeshPhongMaterial?(o(g,p),h(g,p)):p.isMeshStandardMaterial?(o(g,p),d(g,p),p.isMeshPhysicalMaterial&&f(g,p,M)):p.isMeshMatcapMaterial?(o(g,p),x(g,p)):p.isMeshDepthMaterial?o(g,p):p.isMeshDistanceMaterial?(o(g,p),m(g,p)):p.isMeshNormalMaterial?o(g,p):p.isLineBasicMaterial?(r(g,p),p.isLineDashedMaterial&&a(g,p)):p.isPointsMaterial?c(g,p,y,S):p.isSpriteMaterial?l(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function o(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,e(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===Qe&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,e(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===Qe&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,e(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,e(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);const y=t.get(p),S=y.envMap,M=y.envMapRotation;S&&(g.envMap.value=S,hi.copy(M),hi.x*=-1,hi.y*=-1,hi.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(hi.y*=-1,hi.z*=-1),g.envMapRotation.value.setFromMatrix4(zm.makeRotationFromEuler(hi)),g.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,g.aoMapTransform))}function r(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform))}function a(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function c(g,p,y,S){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*y,g.scale.value=S*.5,p.map&&(g.map.value=p.map,e(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function l(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function h(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function u(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function d(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function f(g,p,y){g.ior.value=p.ior,p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Qe&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,g.specularIntensityMapTransform))}function x(g,p){p.matcap&&(g.matcap.value=p.matcap)}function m(g,p){const y=t.get(p).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function km(i,t,e,n){let s={},o={},r=[];const a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(y,S){const M=S.program;n.uniformBlockBinding(y,M)}function l(y,S){let M=s[y.id];M===void 0&&(x(y),M=h(y),s[y.id]=M,y.addEventListener("dispose",g));const _=S.program;n.updateUBOMapping(y,_);const b=t.render.frame;o[y.id]!==b&&(d(y),o[y.id]=b)}function h(y){const S=u();y.__bindingPointIndex=S;const M=i.createBuffer(),_=y.__size,b=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,M),i.bufferData(i.UNIFORM_BUFFER,_,b),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,S,M),M}function u(){for(let y=0;y<a;y++)if(r.indexOf(y)===-1)return r.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(y){const S=s[y.id],M=y.uniforms,_=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,S);for(let b=0,E=M.length;b<E;b++){const R=Array.isArray(M[b])?M[b]:[M[b]];for(let w=0,v=R.length;w<v;w++){const C=R[w];if(f(C,b,w,_)===!0){const F=C.__offset,U=Array.isArray(C.value)?C.value:[C.value];let O=0;for(let z=0;z<U.length;z++){const W=U[z],G=m(W);typeof W=="number"||typeof W=="boolean"?(C.__data[0]=W,i.bufferSubData(i.UNIFORM_BUFFER,F+O,C.__data)):W.isMatrix3?(C.__data[0]=W.elements[0],C.__data[1]=W.elements[1],C.__data[2]=W.elements[2],C.__data[3]=0,C.__data[4]=W.elements[3],C.__data[5]=W.elements[4],C.__data[6]=W.elements[5],C.__data[7]=0,C.__data[8]=W.elements[6],C.__data[9]=W.elements[7],C.__data[10]=W.elements[8],C.__data[11]=0):(W.toArray(C.__data,O),O+=G.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,F,C.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(y,S,M,_){const b=y.value,E=S+"_"+M;if(_[E]===void 0)return typeof b=="number"||typeof b=="boolean"?_[E]=b:_[E]=b.clone(),!0;{const R=_[E];if(typeof b=="number"||typeof b=="boolean"){if(R!==b)return _[E]=b,!0}else if(R.equals(b)===!1)return R.copy(b),!0}return!1}function x(y){const S=y.uniforms;let M=0;const _=16;for(let E=0,R=S.length;E<R;E++){const w=Array.isArray(S[E])?S[E]:[S[E]];for(let v=0,C=w.length;v<C;v++){const F=w[v],U=Array.isArray(F.value)?F.value:[F.value];for(let O=0,z=U.length;O<z;O++){const W=U[O],G=m(W),k=M%_,q=k%G.boundary,j=k+q;M+=q,j!==0&&_-j<G.storage&&(M+=_-j),F.__data=new Float32Array(G.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=M,M+=G.storage}}}const b=M%_;return b>0&&(M+=_-b),y.__size=M,y.__cache={},this}function m(y){const S={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(S.boundary=4,S.storage=4):y.isVector2?(S.boundary=8,S.storage=8):y.isVector3||y.isColor?(S.boundary=16,S.storage=12):y.isVector4?(S.boundary=16,S.storage=16):y.isMatrix3?(S.boundary=48,S.storage=48):y.isMatrix4?(S.boundary=64,S.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),S}function g(y){const S=y.target;S.removeEventListener("dispose",g);const M=r.indexOf(S.__bindingPointIndex);r.splice(M,1),i.deleteBuffer(s[S.id]),delete s[S.id],delete o[S.id]}function p(){for(const y in s)i.deleteBuffer(s[y]);r=[],s={},o={}}return{bind:c,update:l,dispose:p}}class Hm{constructor(t={}){const{canvas:e=zh(),context:n=null,depth:s=!0,stencil:o=!1,alpha:r=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=r;const x=new Uint32Array(4),m=new Int32Array(4);let g=null,p=null;const y=[],S=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=te,this.toneMapping=Qn,this.toneMappingExposure=1;const M=this;let _=!1,b=0,E=0,R=null,w=-1,v=null;const C=new Re,F=new Re;let U=null;const O=new Ht(0);let z=0,W=e.width,G=e.height,k=1,q=null,j=null;const ut=new Re(0,0,W,G),Mt=new Re(0,0,W,G);let Et=!1;const J=new _a;let ft=!1,ht=!1;this.transmissionResolutionScale=1;const ot=new ye,yt=new ye,Pt=new V,Tt=new Re,zt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let et=!1;function st(){return R===null?k:1}let L=n;function Lt(D,Z){return e.getContext(D,Z)}try{const D={alpha:!0,depth:s,stencil:o,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${la}`),e.addEventListener("webglcontextlost",X,!1),e.addEventListener("webglcontextrestored",$,!1),e.addEventListener("webglcontextcreationerror",lt,!1),L===null){const Z="webgl2";if(L=Lt(Z,D),L===null)throw Lt(Z)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(D){throw console.error("THREE.WebGLRenderer: "+D.message),D}let nt,gt,at,At,vt,I,A,Y,it,ct,rt,Dt,wt,bt,Kt,mt,It,Gt,Bt,Ut,Jt,Xt,_t,T;function H(){nt=new Kp(L),nt.init(),Xt=new Im(L,nt),gt=new Wp(L,nt,t,Xt),at=new Pm(L,nt),gt.reverseDepthBuffer&&d&&at.buffers.depth.setReversed(!0),At=new Qp(L),vt=new xm,I=new Dm(L,nt,at,vt,gt,Xt,At),A=new Yp(M),Y=new $p(M),it=new od(L),_t=new Gp(L,it),ct=new Jp(L,it,At,_t),rt=new e0(L,ct,it,At),Bt=new t0(L,gt,I),mt=new Xp(vt),Dt=new gm(M,A,Y,nt,gt,_t,mt),wt=new Bm(M,vt),bt=new _m,Kt=new Tm(nt),Gt=new Hp(M,A,Y,at,rt,f,c),It=new Rm(M,rt,gt),T=new km(L,At,gt,at),Ut=new Vp(L,nt,At),Jt=new jp(L,nt,At),At.programs=Dt.programs,M.capabilities=gt,M.extensions=nt,M.properties=vt,M.renderLists=bt,M.shadowMap=It,M.state=at,M.info=At}H();const N=new Om(M,L);this.xr=N,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){const D=nt.get("WEBGL_lose_context");D&&D.loseContext()},this.forceContextRestore=function(){const D=nt.get("WEBGL_lose_context");D&&D.restoreContext()},this.getPixelRatio=function(){return k},this.setPixelRatio=function(D){D!==void 0&&(k=D,this.setSize(W,G,!1))},this.getSize=function(D){return D.set(W,G)},this.setSize=function(D,Z,Q=!0){if(N.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}W=D,G=Z,e.width=Math.floor(D*k),e.height=Math.floor(Z*k),Q===!0&&(e.style.width=D+"px",e.style.height=Z+"px"),this.setViewport(0,0,D,Z)},this.getDrawingBufferSize=function(D){return D.set(W*k,G*k).floor()},this.setDrawingBufferSize=function(D,Z,Q){W=D,G=Z,k=Q,e.width=Math.floor(D*Q),e.height=Math.floor(Z*Q),this.setViewport(0,0,D,Z)},this.getCurrentViewport=function(D){return D.copy(C)},this.getViewport=function(D){return D.copy(ut)},this.setViewport=function(D,Z,Q,tt){D.isVector4?ut.set(D.x,D.y,D.z,D.w):ut.set(D,Z,Q,tt),at.viewport(C.copy(ut).multiplyScalar(k).round())},this.getScissor=function(D){return D.copy(Mt)},this.setScissor=function(D,Z,Q,tt){D.isVector4?Mt.set(D.x,D.y,D.z,D.w):Mt.set(D,Z,Q,tt),at.scissor(F.copy(Mt).multiplyScalar(k).round())},this.getScissorTest=function(){return Et},this.setScissorTest=function(D){at.setScissorTest(Et=D)},this.setOpaqueSort=function(D){q=D},this.setTransparentSort=function(D){j=D},this.getClearColor=function(D){return D.copy(Gt.getClearColor())},this.setClearColor=function(){Gt.setClearColor.apply(Gt,arguments)},this.getClearAlpha=function(){return Gt.getClearAlpha()},this.setClearAlpha=function(){Gt.setClearAlpha.apply(Gt,arguments)},this.clear=function(D=!0,Z=!0,Q=!0){let tt=0;if(D){let K=!1;if(R!==null){const St=R.texture.format;K=St===ga||St===ma||St===pa}if(K){const St=R.texture.type,Ft=St===Xn||St===_i||St===ys||St===ts||St===ua||St===da,Ot=Gt.getClearColor(),kt=Gt.getClearAlpha(),Qt=Ot.r,ee=Ot.g,qt=Ot.b;Ft?(x[0]=Qt,x[1]=ee,x[2]=qt,x[3]=kt,L.clearBufferuiv(L.COLOR,0,x)):(m[0]=Qt,m[1]=ee,m[2]=qt,m[3]=kt,L.clearBufferiv(L.COLOR,0,m))}else tt|=L.COLOR_BUFFER_BIT}Z&&(tt|=L.DEPTH_BUFFER_BIT),Q&&(tt|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),L.clear(tt)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",X,!1),e.removeEventListener("webglcontextrestored",$,!1),e.removeEventListener("webglcontextcreationerror",lt,!1),Gt.dispose(),bt.dispose(),Kt.dispose(),vt.dispose(),A.dispose(),Y.dispose(),rt.dispose(),_t.dispose(),T.dispose(),Dt.dispose(),N.dispose(),N.removeEventListener("sessionstart",se),N.removeEventListener("sessionend",ne),de.stop()};function X(D){D.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),_=!0}function $(){console.log("THREE.WebGLRenderer: Context Restored."),_=!1;const D=At.autoReset,Z=It.enabled,Q=It.autoUpdate,tt=It.needsUpdate,K=It.type;H(),At.autoReset=D,It.enabled=Z,It.autoUpdate=Q,It.needsUpdate=tt,It.type=K}function lt(D){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",D.statusMessage)}function pt(D){const Z=D.target;Z.removeEventListener("dispose",pt),$t(Z)}function $t(D){Ct(D),vt.remove(D)}function Ct(D){const Z=vt.get(D).programs;Z!==void 0&&(Z.forEach(function(Q){Dt.releaseProgram(Q)}),D.isShaderMaterial&&Dt.releaseShaderCache(D))}this.renderBufferDirect=function(D,Z,Q,tt,K,St){Z===null&&(Z=zt);const Ft=K.isMesh&&K.matrixWorld.determinant()<0,Ot=nn(D,Z,Q,tt,K);at.setMaterial(tt,Ft);let kt=Q.index,Qt=1;if(tt.wireframe===!0){if(kt=ct.getWireframeAttribute(Q),kt===void 0)return;Qt=2}const ee=Q.drawRange,qt=Q.attributes.position;let he=ee.start*Qt,xe=(ee.start+ee.count)*Qt;St!==null&&(he=Math.max(he,St.start*Qt),xe=Math.min(xe,(St.start+St.count)*Qt)),kt!==null?(he=Math.max(he,0),xe=Math.min(xe,kt.count)):qt!=null&&(he=Math.max(he,0),xe=Math.min(xe,qt.count));const Le=xe-he;if(Le<0||Le===1/0)return;_t.setup(K,tt,Ot,Q,kt);let Ie,fe=Ut;if(kt!==null&&(Ie=it.get(kt),fe=Jt,fe.setIndex(Ie)),K.isMesh)tt.wireframe===!0?(at.setLineWidth(tt.wireframeLinewidth*st()),fe.setMode(L.LINES)):fe.setMode(L.TRIANGLES);else if(K.isLine){let Zt=tt.linewidth;Zt===void 0&&(Zt=1),at.setLineWidth(Zt*st()),K.isLineSegments?fe.setMode(L.LINES):K.isLineLoop?fe.setMode(L.LINE_LOOP):fe.setMode(L.LINE_STRIP)}else K.isPoints?fe.setMode(L.POINTS):K.isSprite&&fe.setMode(L.TRIANGLES);if(K.isBatchedMesh)if(K._multiDrawInstances!==null)fe.renderMultiDrawInstances(K._multiDrawStarts,K._multiDrawCounts,K._multiDrawCount,K._multiDrawInstances);else if(nt.get("WEBGL_multi_draw"))fe.renderMultiDraw(K._multiDrawStarts,K._multiDrawCounts,K._multiDrawCount);else{const Zt=K._multiDrawStarts,He=K._multiDrawCounts,ve=K._multiDrawCount,pn=kt?it.get(kt).bytesPerElement:1,bi=vt.get(tt).currentProgram.getUniforms();for(let sn=0;sn<ve;sn++)bi.setValue(L,"_gl_DrawID",sn),fe.render(Zt[sn]/pn,He[sn])}else if(K.isInstancedMesh)fe.renderInstances(he,Le,K.count);else if(Q.isInstancedBufferGeometry){const Zt=Q._maxInstanceCount!==void 0?Q._maxInstanceCount:1/0,He=Math.min(Q.instanceCount,Zt);fe.renderInstances(he,Le,He)}else fe.render(he,Le)};function Rt(D,Z,Q){D.transparent===!0&&D.side===we&&D.forceSinglePass===!1?(D.side=Qe,D.needsUpdate=!0,ze(D,Z,Q),D.side=ni,D.needsUpdate=!0,ze(D,Z,Q),D.side=we):ze(D,Z,Q)}this.compile=function(D,Z,Q=null){Q===null&&(Q=D),p=Kt.get(Q),p.init(Z),S.push(p),Q.traverseVisible(function(K){K.isLight&&K.layers.test(Z.layers)&&(p.pushLight(K),K.castShadow&&p.pushShadow(K))}),D!==Q&&D.traverseVisible(function(K){K.isLight&&K.layers.test(Z.layers)&&(p.pushLight(K),K.castShadow&&p.pushShadow(K))}),p.setupLights();const tt=new Set;return D.traverse(function(K){if(!(K.isMesh||K.isPoints||K.isLine||K.isSprite))return;const St=K.material;if(St)if(Array.isArray(St))for(let Ft=0;Ft<St.length;Ft++){const Ot=St[Ft];Rt(Ot,Q,K),tt.add(Ot)}else Rt(St,Q,K),tt.add(St)}),S.pop(),p=null,tt},this.compileAsync=function(D,Z,Q=null){const tt=this.compile(D,Z,Q);return new Promise(K=>{function St(){if(tt.forEach(function(Ft){vt.get(Ft).currentProgram.isReady()&&tt.delete(Ft)}),tt.size===0){K(D);return}setTimeout(St,10)}nt.get("KHR_parallel_shader_compile")!==null?St():setTimeout(St,10)})};let Yt=null;function ie(D){Yt&&Yt(D)}function se(){de.stop()}function ne(){de.start()}const de=new Cc;de.setAnimationLoop(ie),typeof self<"u"&&de.setContext(self),this.setAnimationLoop=function(D){Yt=D,N.setAnimationLoop(D),D===null?de.stop():de.start()},N.addEventListener("sessionstart",se),N.addEventListener("sessionend",ne),this.render=function(D,Z){if(Z!==void 0&&Z.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(_===!0)return;if(D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),Z.parent===null&&Z.matrixWorldAutoUpdate===!0&&Z.updateMatrixWorld(),N.enabled===!0&&N.isPresenting===!0&&(N.cameraAutoUpdate===!0&&N.updateCamera(Z),Z=N.getCamera()),D.isScene===!0&&D.onBeforeRender(M,D,Z,R),p=Kt.get(D,S.length),p.init(Z),S.push(p),yt.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),J.setFromProjectionMatrix(yt),ht=this.localClippingEnabled,ft=mt.init(this.clippingPlanes,ht),g=bt.get(D,y.length),g.init(),y.push(g),N.enabled===!0&&N.isPresenting===!0){const St=M.xr.getDepthSensingMesh();St!==null&&Se(St,Z,-1/0,M.sortObjects)}Se(D,Z,0,M.sortObjects),g.finish(),M.sortObjects===!0&&g.sort(q,j),et=N.enabled===!1||N.isPresenting===!1||N.hasDepthSensing()===!1,et&&Gt.addToRenderList(g,D),this.info.render.frame++,ft===!0&&mt.beginShadows();const Q=p.state.shadowsArray;It.render(Q,D,Z),ft===!0&&mt.endShadows(),this.info.autoReset===!0&&this.info.reset();const tt=g.opaque,K=g.transmissive;if(p.setupLights(),Z.isArrayCamera){const St=Z.cameras;if(K.length>0)for(let Ft=0,Ot=St.length;Ft<Ot;Ft++){const kt=St[Ft];ge(tt,K,D,kt)}et&&Gt.render(D);for(let Ft=0,Ot=St.length;Ft<Ot;Ft++){const kt=St[Ft];Vt(g,D,kt,kt.viewport)}}else K.length>0&&ge(tt,K,D,Z),et&&Gt.render(D),Vt(g,D,Z);R!==null&&E===0&&(I.updateMultisampleRenderTarget(R),I.updateRenderTargetMipmap(R)),D.isScene===!0&&D.onAfterRender(M,D,Z),_t.resetDefaultState(),w=-1,v=null,S.pop(),S.length>0?(p=S[S.length-1],ft===!0&&mt.setGlobalState(M.clippingPlanes,p.state.camera)):p=null,y.pop(),y.length>0?g=y[y.length-1]:g=null};function Se(D,Z,Q,tt){if(D.visible===!1)return;if(D.layers.test(Z.layers)){if(D.isGroup)Q=D.renderOrder;else if(D.isLOD)D.autoUpdate===!0&&D.update(Z);else if(D.isLight)p.pushLight(D),D.castShadow&&p.pushShadow(D);else if(D.isSprite){if(!D.frustumCulled||J.intersectsSprite(D)){tt&&Tt.setFromMatrixPosition(D.matrixWorld).applyMatrix4(yt);const Ft=rt.update(D),Ot=D.material;Ot.visible&&g.push(D,Ft,Ot,Q,Tt.z,null)}}else if((D.isMesh||D.isLine||D.isPoints)&&(!D.frustumCulled||J.intersectsObject(D))){const Ft=rt.update(D),Ot=D.material;if(tt&&(D.boundingSphere!==void 0?(D.boundingSphere===null&&D.computeBoundingSphere(),Tt.copy(D.boundingSphere.center)):(Ft.boundingSphere===null&&Ft.computeBoundingSphere(),Tt.copy(Ft.boundingSphere.center)),Tt.applyMatrix4(D.matrixWorld).applyMatrix4(yt)),Array.isArray(Ot)){const kt=Ft.groups;for(let Qt=0,ee=kt.length;Qt<ee;Qt++){const qt=kt[Qt],he=Ot[qt.materialIndex];he&&he.visible&&g.push(D,Ft,he,Q,Tt.z,qt)}}else Ot.visible&&g.push(D,Ft,Ot,Q,Tt.z,null)}}const St=D.children;for(let Ft=0,Ot=St.length;Ft<Ot;Ft++)Se(St[Ft],Z,Q,tt)}function Vt(D,Z,Q,tt){const K=D.opaque,St=D.transmissive,Ft=D.transparent;p.setupLightsView(Q),ft===!0&&mt.setGlobalState(M.clippingPlanes,Q),tt&&at.viewport(C.copy(tt)),K.length>0&&Te(K,Z,Q),St.length>0&&Te(St,Z,Q),Ft.length>0&&Te(Ft,Z,Q),at.buffers.depth.setTest(!0),at.buffers.depth.setMask(!0),at.buffers.color.setMask(!0),at.setPolygonOffset(!1)}function ge(D,Z,Q,tt){if((Q.isScene===!0?Q.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[tt.id]===void 0&&(p.state.transmissionRenderTarget[tt.id]=new Mn(1,1,{generateMipmaps:!0,type:nt.has("EXT_color_buffer_half_float")||nt.has("EXT_color_buffer_float")?Gn:Xn,minFilter:xi,samples:4,stencilBuffer:o,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ue.workingColorSpace}));const St=p.state.transmissionRenderTarget[tt.id],Ft=tt.viewport||C;St.setSize(Ft.z*M.transmissionResolutionScale,Ft.w*M.transmissionResolutionScale);const Ot=M.getRenderTarget();M.setRenderTarget(St),M.getClearColor(O),z=M.getClearAlpha(),z<1&&M.setClearColor(16777215,.5),M.clear(),et&&Gt.render(Q);const kt=M.toneMapping;M.toneMapping=Qn;const Qt=tt.viewport;if(tt.viewport!==void 0&&(tt.viewport=void 0),p.setupLightsView(tt),ft===!0&&mt.setGlobalState(M.clippingPlanes,tt),Te(D,Q,tt),I.updateMultisampleRenderTarget(St),I.updateRenderTargetMipmap(St),nt.has("WEBGL_multisampled_render_to_texture")===!1){let ee=!1;for(let qt=0,he=Z.length;qt<he;qt++){const xe=Z[qt],Le=xe.object,Ie=xe.geometry,fe=xe.material,Zt=xe.group;if(fe.side===we&&Le.layers.test(tt.layers)){const He=fe.side;fe.side=Qe,fe.needsUpdate=!0,be(Le,Q,tt,Ie,fe,Zt),fe.side=He,fe.needsUpdate=!0,ee=!0}}ee===!0&&(I.updateMultisampleRenderTarget(St),I.updateRenderTargetMipmap(St))}M.setRenderTarget(Ot),M.setClearColor(O,z),Qt!==void 0&&(tt.viewport=Qt),M.toneMapping=kt}function Te(D,Z,Q){const tt=Z.isScene===!0?Z.overrideMaterial:null;for(let K=0,St=D.length;K<St;K++){const Ft=D[K],Ot=Ft.object,kt=Ft.geometry,Qt=tt===null?Ft.material:tt,ee=Ft.group;Ot.layers.test(Q.layers)&&be(Ot,Z,Q,kt,Qt,ee)}}function be(D,Z,Q,tt,K,St){D.onBeforeRender(M,Z,Q,tt,K,St),D.modelViewMatrix.multiplyMatrices(Q.matrixWorldInverse,D.matrixWorld),D.normalMatrix.getNormalMatrix(D.modelViewMatrix),K.onBeforeRender(M,Z,Q,tt,D,St),K.transparent===!0&&K.side===we&&K.forceSinglePass===!1?(K.side=Qe,K.needsUpdate=!0,M.renderBufferDirect(Q,Z,tt,K,D,St),K.side=ni,K.needsUpdate=!0,M.renderBufferDirect(Q,Z,tt,K,D,St),K.side=we):M.renderBufferDirect(Q,Z,tt,K,D,St),D.onAfterRender(M,Z,Q,tt,K,St)}function ze(D,Z,Q){Z.isScene!==!0&&(Z=zt);const tt=vt.get(D),K=p.state.lights,St=p.state.shadowsArray,Ft=K.state.version,Ot=Dt.getParameters(D,K.state,St,Z,Q),kt=Dt.getProgramCacheKey(Ot);let Qt=tt.programs;tt.environment=D.isMeshStandardMaterial?Z.environment:null,tt.fog=Z.fog,tt.envMap=(D.isMeshStandardMaterial?Y:A).get(D.envMap||tt.environment),tt.envMapRotation=tt.environment!==null&&D.envMap===null?Z.environmentRotation:D.envMapRotation,Qt===void 0&&(D.addEventListener("dispose",pt),Qt=new Map,tt.programs=Qt);let ee=Qt.get(kt);if(ee!==void 0){if(tt.currentProgram===ee&&tt.lightsStateVersion===Ft)return We(D,Ot),ee}else Ot.uniforms=Dt.getUniforms(D),D.onBeforeCompile(Ot,M),ee=Dt.acquireProgram(Ot,kt),Qt.set(kt,ee),tt.uniforms=Ot.uniforms;const qt=tt.uniforms;return(!D.isShaderMaterial&&!D.isRawShaderMaterial||D.clipping===!0)&&(qt.clippingPlanes=mt.uniform),We(D,Ot),tt.needsLights=ls(D),tt.lightsStateVersion=Ft,tt.needsLights&&(qt.ambientLightColor.value=K.state.ambient,qt.lightProbe.value=K.state.probe,qt.directionalLights.value=K.state.directional,qt.directionalLightShadows.value=K.state.directionalShadow,qt.spotLights.value=K.state.spot,qt.spotLightShadows.value=K.state.spotShadow,qt.rectAreaLights.value=K.state.rectArea,qt.ltc_1.value=K.state.rectAreaLTC1,qt.ltc_2.value=K.state.rectAreaLTC2,qt.pointLights.value=K.state.point,qt.pointLightShadows.value=K.state.pointShadow,qt.hemisphereLights.value=K.state.hemi,qt.directionalShadowMap.value=K.state.directionalShadowMap,qt.directionalShadowMatrix.value=K.state.directionalShadowMatrix,qt.spotShadowMap.value=K.state.spotShadowMap,qt.spotLightMatrix.value=K.state.spotLightMatrix,qt.spotLightMap.value=K.state.spotLightMap,qt.pointShadowMap.value=K.state.pointShadowMap,qt.pointShadowMatrix.value=K.state.pointShadowMatrix),tt.currentProgram=ee,tt.uniformsList=null,ee}function Be(D){if(D.uniformsList===null){const Z=D.currentProgram.getUniforms();D.uniformsList=bo.seqWithValue(Z.seq,D.uniforms)}return D.uniformsList}function We(D,Z){const Q=vt.get(D);Q.outputColorSpace=Z.outputColorSpace,Q.batching=Z.batching,Q.batchingColor=Z.batchingColor,Q.instancing=Z.instancing,Q.instancingColor=Z.instancingColor,Q.instancingMorph=Z.instancingMorph,Q.skinning=Z.skinning,Q.morphTargets=Z.morphTargets,Q.morphNormals=Z.morphNormals,Q.morphColors=Z.morphColors,Q.morphTargetsCount=Z.morphTargetsCount,Q.numClippingPlanes=Z.numClippingPlanes,Q.numIntersection=Z.numClipIntersection,Q.vertexAlphas=Z.vertexAlphas,Q.vertexTangents=Z.vertexTangents,Q.toneMapping=Z.toneMapping}function nn(D,Z,Q,tt,K){Z.isScene!==!0&&(Z=zt),I.resetTextureUnits();const St=Z.fog,Ft=tt.isMeshStandardMaterial?Z.environment:null,Ot=R===null?M.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:ns,kt=(tt.isMeshStandardMaterial?Y:A).get(tt.envMap||Ft),Qt=tt.vertexColors===!0&&!!Q.attributes.color&&Q.attributes.color.itemSize===4,ee=!!Q.attributes.tangent&&(!!tt.normalMap||tt.anisotropy>0),qt=!!Q.morphAttributes.position,he=!!Q.morphAttributes.normal,xe=!!Q.morphAttributes.color;let Le=Qn;tt.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(Le=M.toneMapping);const Ie=Q.morphAttributes.position||Q.morphAttributes.normal||Q.morphAttributes.color,fe=Ie!==void 0?Ie.length:0,Zt=vt.get(tt),He=p.state.lights;if(ft===!0&&(ht===!0||D!==v)){const Ke=D===v&&tt.id===w;mt.setState(tt,D,Ke)}let ve=!1;tt.version===Zt.__version?(Zt.needsLights&&Zt.lightsStateVersion!==He.state.version||Zt.outputColorSpace!==Ot||K.isBatchedMesh&&Zt.batching===!1||!K.isBatchedMesh&&Zt.batching===!0||K.isBatchedMesh&&Zt.batchingColor===!0&&K.colorTexture===null||K.isBatchedMesh&&Zt.batchingColor===!1&&K.colorTexture!==null||K.isInstancedMesh&&Zt.instancing===!1||!K.isInstancedMesh&&Zt.instancing===!0||K.isSkinnedMesh&&Zt.skinning===!1||!K.isSkinnedMesh&&Zt.skinning===!0||K.isInstancedMesh&&Zt.instancingColor===!0&&K.instanceColor===null||K.isInstancedMesh&&Zt.instancingColor===!1&&K.instanceColor!==null||K.isInstancedMesh&&Zt.instancingMorph===!0&&K.morphTexture===null||K.isInstancedMesh&&Zt.instancingMorph===!1&&K.morphTexture!==null||Zt.envMap!==kt||tt.fog===!0&&Zt.fog!==St||Zt.numClippingPlanes!==void 0&&(Zt.numClippingPlanes!==mt.numPlanes||Zt.numIntersection!==mt.numIntersection)||Zt.vertexAlphas!==Qt||Zt.vertexTangents!==ee||Zt.morphTargets!==qt||Zt.morphNormals!==he||Zt.morphColors!==xe||Zt.toneMapping!==Le||Zt.morphTargetsCount!==fe)&&(ve=!0):(ve=!0,Zt.__version=tt.version);let pn=Zt.currentProgram;ve===!0&&(pn=ze(tt,Z,K));let bi=!1,sn=!1,hs=!1;const Ee=pn.getUniforms(),cn=Zt.uniforms;if(at.useProgram(pn.program)&&(bi=!0,sn=!0,hs=!0),tt.id!==w&&(w=tt.id,sn=!0),bi||v!==D){at.buffers.depth.getReversed()?(ot.copy(D.projectionMatrix),kh(ot),Hh(ot),Ee.setValue(L,"projectionMatrix",ot)):Ee.setValue(L,"projectionMatrix",D.projectionMatrix),Ee.setValue(L,"viewMatrix",D.matrixWorldInverse);const tn=Ee.map.cameraPosition;tn!==void 0&&tn.setValue(L,Pt.setFromMatrixPosition(D.matrixWorld)),gt.logarithmicDepthBuffer&&Ee.setValue(L,"logDepthBufFC",2/(Math.log(D.far+1)/Math.LN2)),(tt.isMeshPhongMaterial||tt.isMeshToonMaterial||tt.isMeshLambertMaterial||tt.isMeshBasicMaterial||tt.isMeshStandardMaterial||tt.isShaderMaterial)&&Ee.setValue(L,"isOrthographic",D.isOrthographicCamera===!0),v!==D&&(v=D,sn=!0,hs=!0)}if(K.isSkinnedMesh){Ee.setOptional(L,K,"bindMatrix"),Ee.setOptional(L,K,"bindMatrixInverse");const Ke=K.skeleton;Ke&&(Ke.boneTexture===null&&Ke.computeBoneTexture(),Ee.setValue(L,"boneTexture",Ke.boneTexture,I))}K.isBatchedMesh&&(Ee.setOptional(L,K,"batchingTexture"),Ee.setValue(L,"batchingTexture",K._matricesTexture,I),Ee.setOptional(L,K,"batchingIdTexture"),Ee.setValue(L,"batchingIdTexture",K._indirectTexture,I),Ee.setOptional(L,K,"batchingColorTexture"),K._colorsTexture!==null&&Ee.setValue(L,"batchingColorTexture",K._colorsTexture,I));const hn=Q.morphAttributes;if((hn.position!==void 0||hn.normal!==void 0||hn.color!==void 0)&&Bt.update(K,Q,pn),(sn||Zt.receiveShadow!==K.receiveShadow)&&(Zt.receiveShadow=K.receiveShadow,Ee.setValue(L,"receiveShadow",K.receiveShadow)),tt.isMeshGouraudMaterial&&tt.envMap!==null&&(cn.envMap.value=kt,cn.flipEnvMap.value=kt.isCubeTexture&&kt.isRenderTargetTexture===!1?-1:1),tt.isMeshStandardMaterial&&tt.envMap===null&&Z.environment!==null&&(cn.envMapIntensity.value=Z.environmentIntensity),sn&&(Ee.setValue(L,"toneMappingExposure",M.toneMappingExposure),Zt.needsLights&&ii(cn,hs),St&&tt.fog===!0&&wt.refreshFogUniforms(cn,St),wt.refreshMaterialUniforms(cn,tt,k,G,p.state.transmissionRenderTarget[D.id]),bo.upload(L,Be(Zt),cn,I)),tt.isShaderMaterial&&tt.uniformsNeedUpdate===!0&&(bo.upload(L,Be(Zt),cn,I),tt.uniformsNeedUpdate=!1),tt.isSpriteMaterial&&Ee.setValue(L,"center",K.center),Ee.setValue(L,"modelViewMatrix",K.modelViewMatrix),Ee.setValue(L,"normalMatrix",K.normalMatrix),Ee.setValue(L,"modelMatrix",K.matrixWorld),tt.isShaderMaterial||tt.isRawShaderMaterial){const Ke=tt.uniformsGroups;for(let tn=0,No=Ke.length;tn<No;tn++){const si=Ke[tn];T.update(si,pn),T.bind(si,pn)}}return pn}function ii(D,Z){D.ambientLightColor.needsUpdate=Z,D.lightProbe.needsUpdate=Z,D.directionalLights.needsUpdate=Z,D.directionalLightShadows.needsUpdate=Z,D.pointLights.needsUpdate=Z,D.pointLightShadows.needsUpdate=Z,D.spotLights.needsUpdate=Z,D.spotLightShadows.needsUpdate=Z,D.rectAreaLights.needsUpdate=Z,D.hemisphereLights.needsUpdate=Z}function ls(D){return D.isMeshLambertMaterial||D.isMeshToonMaterial||D.isMeshPhongMaterial||D.isMeshStandardMaterial||D.isShadowMaterial||D.isShaderMaterial&&D.lights===!0}this.getActiveCubeFace=function(){return b},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(D,Z,Q){vt.get(D.texture).__webglTexture=Z,vt.get(D.depthTexture).__webglTexture=Q;const tt=vt.get(D);tt.__hasExternalTextures=!0,tt.__autoAllocateDepthBuffer=Q===void 0,tt.__autoAllocateDepthBuffer||nt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),tt.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(D,Z){const Q=vt.get(D);Q.__webglFramebuffer=Z,Q.__useDefaultFramebuffer=Z===void 0};const yi=L.createFramebuffer();this.setRenderTarget=function(D,Z=0,Q=0){R=D,b=Z,E=Q;let tt=!0,K=null,St=!1,Ft=!1;if(D){const kt=vt.get(D);if(kt.__useDefaultFramebuffer!==void 0)at.bindFramebuffer(L.FRAMEBUFFER,null),tt=!1;else if(kt.__webglFramebuffer===void 0)I.setupRenderTarget(D);else if(kt.__hasExternalTextures)I.rebindTextures(D,vt.get(D.texture).__webglTexture,vt.get(D.depthTexture).__webglTexture);else if(D.depthBuffer){const qt=D.depthTexture;if(kt.__boundDepthTexture!==qt){if(qt!==null&&vt.has(qt)&&(D.width!==qt.image.width||D.height!==qt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");I.setupDepthRenderbuffer(D)}}const Qt=D.texture;(Qt.isData3DTexture||Qt.isDataArrayTexture||Qt.isCompressedArrayTexture)&&(Ft=!0);const ee=vt.get(D).__webglFramebuffer;D.isWebGLCubeRenderTarget?(Array.isArray(ee[Z])?K=ee[Z][Q]:K=ee[Z],St=!0):D.samples>0&&I.useMultisampledRTT(D)===!1?K=vt.get(D).__webglMultisampledFramebuffer:Array.isArray(ee)?K=ee[Q]:K=ee,C.copy(D.viewport),F.copy(D.scissor),U=D.scissorTest}else C.copy(ut).multiplyScalar(k).floor(),F.copy(Mt).multiplyScalar(k).floor(),U=Et;if(Q!==0&&(K=yi),at.bindFramebuffer(L.FRAMEBUFFER,K)&&tt&&at.drawBuffers(D,K),at.viewport(C),at.scissor(F),at.setScissorTest(U),St){const kt=vt.get(D.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+Z,kt.__webglTexture,Q)}else if(Ft){const kt=vt.get(D.texture),Qt=Z;L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,kt.__webglTexture,Q,Qt)}else if(D!==null&&Q!==0){const kt=vt.get(D.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,kt.__webglTexture,Q)}w=-1},this.readRenderTargetPixels=function(D,Z,Q,tt,K,St,Ft){if(!(D&&D.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ot=vt.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&Ft!==void 0&&(Ot=Ot[Ft]),Ot){at.bindFramebuffer(L.FRAMEBUFFER,Ot);try{const kt=D.texture,Qt=kt.format,ee=kt.type;if(!gt.textureFormatReadable(Qt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!gt.textureTypeReadable(ee)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}Z>=0&&Z<=D.width-tt&&Q>=0&&Q<=D.height-K&&L.readPixels(Z,Q,tt,K,Xt.convert(Qt),Xt.convert(ee),St)}finally{const kt=R!==null?vt.get(R).__webglFramebuffer:null;at.bindFramebuffer(L.FRAMEBUFFER,kt)}}},this.readRenderTargetPixelsAsync=async function(D,Z,Q,tt,K,St,Ft){if(!(D&&D.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ot=vt.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&Ft!==void 0&&(Ot=Ot[Ft]),Ot){const kt=D.texture,Qt=kt.format,ee=kt.type;if(!gt.textureFormatReadable(Qt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!gt.textureTypeReadable(ee))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(Z>=0&&Z<=D.width-tt&&Q>=0&&Q<=D.height-K){at.bindFramebuffer(L.FRAMEBUFFER,Ot);const qt=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,qt),L.bufferData(L.PIXEL_PACK_BUFFER,St.byteLength,L.STREAM_READ),L.readPixels(Z,Q,tt,K,Xt.convert(Qt),Xt.convert(ee),0);const he=R!==null?vt.get(R).__webglFramebuffer:null;at.bindFramebuffer(L.FRAMEBUFFER,he);const xe=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await Bh(L,xe,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,qt),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,St),L.deleteBuffer(qt),L.deleteSync(xe),St}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(D,Z=null,Q=0){D.isTexture!==!0&&(Vi("WebGLRenderer: copyFramebufferToTexture function signature has changed."),Z=arguments[0]||null,D=arguments[1]);const tt=Math.pow(2,-Q),K=Math.floor(D.image.width*tt),St=Math.floor(D.image.height*tt),Ft=Z!==null?Z.x:0,Ot=Z!==null?Z.y:0;I.setTexture2D(D,0),L.copyTexSubImage2D(L.TEXTURE_2D,Q,0,0,Ft,Ot,K,St),at.unbindTexture()};const cs=L.createFramebuffer(),zs=L.createFramebuffer();this.copyTextureToTexture=function(D,Z,Q=null,tt=null,K=0,St=null){D.isTexture!==!0&&(Vi("WebGLRenderer: copyTextureToTexture function signature has changed."),tt=arguments[0]||null,D=arguments[1],Z=arguments[2],St=arguments[3]||0,Q=null),St===null&&(K!==0?(Vi("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),St=K,K=0):St=0);let Ft,Ot,kt,Qt,ee,qt,he,xe,Le;const Ie=D.isCompressedTexture?D.mipmaps[St]:D.image;if(Q!==null)Ft=Q.max.x-Q.min.x,Ot=Q.max.y-Q.min.y,kt=Q.isBox3?Q.max.z-Q.min.z:1,Qt=Q.min.x,ee=Q.min.y,qt=Q.isBox3?Q.min.z:0;else{const hn=Math.pow(2,-K);Ft=Math.floor(Ie.width*hn),Ot=Math.floor(Ie.height*hn),D.isDataArrayTexture?kt=Ie.depth:D.isData3DTexture?kt=Math.floor(Ie.depth*hn):kt=1,Qt=0,ee=0,qt=0}tt!==null?(he=tt.x,xe=tt.y,Le=tt.z):(he=0,xe=0,Le=0);const fe=Xt.convert(Z.format),Zt=Xt.convert(Z.type);let He;Z.isData3DTexture?(I.setTexture3D(Z,0),He=L.TEXTURE_3D):Z.isDataArrayTexture||Z.isCompressedArrayTexture?(I.setTexture2DArray(Z,0),He=L.TEXTURE_2D_ARRAY):(I.setTexture2D(Z,0),He=L.TEXTURE_2D),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,Z.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,Z.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,Z.unpackAlignment);const ve=L.getParameter(L.UNPACK_ROW_LENGTH),pn=L.getParameter(L.UNPACK_IMAGE_HEIGHT),bi=L.getParameter(L.UNPACK_SKIP_PIXELS),sn=L.getParameter(L.UNPACK_SKIP_ROWS),hs=L.getParameter(L.UNPACK_SKIP_IMAGES);L.pixelStorei(L.UNPACK_ROW_LENGTH,Ie.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,Ie.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Qt),L.pixelStorei(L.UNPACK_SKIP_ROWS,ee),L.pixelStorei(L.UNPACK_SKIP_IMAGES,qt);const Ee=D.isDataArrayTexture||D.isData3DTexture,cn=Z.isDataArrayTexture||Z.isData3DTexture;if(D.isDepthTexture){const hn=vt.get(D),Ke=vt.get(Z),tn=vt.get(hn.__renderTarget),No=vt.get(Ke.__renderTarget);at.bindFramebuffer(L.READ_FRAMEBUFFER,tn.__webglFramebuffer),at.bindFramebuffer(L.DRAW_FRAMEBUFFER,No.__webglFramebuffer);for(let si=0;si<kt;si++)Ee&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,vt.get(D).__webglTexture,K,qt+si),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,vt.get(Z).__webglTexture,St,Le+si)),L.blitFramebuffer(Qt,ee,Ft,Ot,he,xe,Ft,Ot,L.DEPTH_BUFFER_BIT,L.NEAREST);at.bindFramebuffer(L.READ_FRAMEBUFFER,null),at.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(K!==0||D.isRenderTargetTexture||vt.has(D)){const hn=vt.get(D),Ke=vt.get(Z);at.bindFramebuffer(L.READ_FRAMEBUFFER,cs),at.bindFramebuffer(L.DRAW_FRAMEBUFFER,zs);for(let tn=0;tn<kt;tn++)Ee?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,hn.__webglTexture,K,qt+tn):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,hn.__webglTexture,K),cn?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Ke.__webglTexture,St,Le+tn):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Ke.__webglTexture,St),K!==0?L.blitFramebuffer(Qt,ee,Ft,Ot,he,xe,Ft,Ot,L.COLOR_BUFFER_BIT,L.NEAREST):cn?L.copyTexSubImage3D(He,St,he,xe,Le+tn,Qt,ee,Ft,Ot):L.copyTexSubImage2D(He,St,he,xe,Qt,ee,Ft,Ot);at.bindFramebuffer(L.READ_FRAMEBUFFER,null),at.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else cn?D.isDataTexture||D.isData3DTexture?L.texSubImage3D(He,St,he,xe,Le,Ft,Ot,kt,fe,Zt,Ie.data):Z.isCompressedArrayTexture?L.compressedTexSubImage3D(He,St,he,xe,Le,Ft,Ot,kt,fe,Ie.data):L.texSubImage3D(He,St,he,xe,Le,Ft,Ot,kt,fe,Zt,Ie):D.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,St,he,xe,Ft,Ot,fe,Zt,Ie.data):D.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,St,he,xe,Ie.width,Ie.height,fe,Ie.data):L.texSubImage2D(L.TEXTURE_2D,St,he,xe,Ft,Ot,fe,Zt,Ie);L.pixelStorei(L.UNPACK_ROW_LENGTH,ve),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,pn),L.pixelStorei(L.UNPACK_SKIP_PIXELS,bi),L.pixelStorei(L.UNPACK_SKIP_ROWS,sn),L.pixelStorei(L.UNPACK_SKIP_IMAGES,hs),St===0&&Z.generateMipmaps&&L.generateMipmap(He),at.unbindTexture()},this.copyTextureToTexture3D=function(D,Z,Q=null,tt=null,K=0){return D.isTexture!==!0&&(Vi("WebGLRenderer: copyTextureToTexture3D function signature has changed."),Q=arguments[0]||null,tt=arguments[1]||null,D=arguments[2],Z=arguments[3],K=arguments[4]||0),Vi('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(D,Z,Q,tt,K)},this.initRenderTarget=function(D){vt.get(D).__webglFramebuffer===void 0&&I.setupRenderTarget(D)},this.initTexture=function(D){D.isCubeTexture?I.setTextureCube(D,0):D.isData3DTexture?I.setTexture3D(D,0):D.isDataArrayTexture||D.isCompressedArrayTexture?I.setTexture2DArray(D,0):I.setTexture2D(D,0),at.unbindTexture()},this.resetState=function(){b=0,E=0,R=null,at.reset(),_t.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return kn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=ue._getDrawingBufferColorSpace(t),e.unpackColorSpace=ue._getUnpackColorSpace()}}const ui={dawn:{sunElevDeg:15,sunAzimDeg:102,sunColor:16760968,sunIntensity:2.95,hemiSky:8825046,hemiGround:4997689,hemiIntensity:.56,fillColor:8233174,fillIntensity:.34,zenith:new Ht(2643094),horizon:new Ht(15909544),groundTint:new Ht(4542045),sunGlowColor:new Ht(16763286),fogColor:14467252,fogDensity:56e-5,exposure:1.09,cloudTint:new Ht(16769483),cloudOpacity:.5,envIntensity:.48,bloomStrength:.2,nightFactor:.52},day:{sunElevDeg:33,sunAzimDeg:136,sunColor:16772048,sunIntensity:3.75,hemiSky:7777003,hemiGround:5195323,hemiIntensity:.58,fillColor:8893158,fillIntensity:.32,zenith:new Ht(2057412),horizon:new Ht(14478070),groundTint:new Ht(6189160),sunGlowColor:new Ht(16773583),fogColor:13623534,fogDensity:48e-5,exposure:1.08,cloudTint:new Ht(16777215),cloudOpacity:.62,envIntensity:.46,bloomStrength:.12,nightFactor:0},dusk:{sunElevDeg:12,sunAzimDeg:252,sunColor:16752212,sunIntensity:3.25,hemiSky:7308468,hemiGround:4537140,hemiIntensity:.58,fillColor:7244482,fillIntensity:.34,zenith:new Ht(1716315),horizon:new Ht(15241060),groundTint:new Ht(3356226),sunGlowColor:new Ht(16757094),fogColor:12749171,fogDensity:54e-5,exposure:1.14,cloudTint:new Ht(16760470),cloudOpacity:.56,envIntensity:.52,bloomStrength:.22,nightFactor:.88}};function Gm(i,t){const{scene:e,renderer:n,sunLight:s,hemiLight:o,fillLight:r,fog:a}=i,c=new oa(n);c.compileEquirectangularShader();let l=null;const h={uSunDir:{value:new V(.58,.54,.6).normalize()},uZenith:{value:ui.day.zenith.clone()},uHorizon:{value:ui.day.horizon.clone()},uGround:{value:ui.day.groundTint.clone()},uSunGlow:{value:ui.day.sunGlowColor.clone()},uCloudTint:{value:ui.day.cloudTint.clone()},uCloudOpacity:{value:ui.day.cloudOpacity},uTime:{value:0}},u=new Ds(2800,32,18),d=new Ze({side:Qe,depthWrite:!1,fog:!1,uniforms:h,vertexShader:`
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,fragmentShader:`
      uniform vec3 uSunDir;
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uGround;
      uniform vec3 uSunGlow;
      uniform vec3 uCloudTint;
      uniform float uCloudOpacity;
      uniform float uTime;
      varying vec3 vWorldDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = m * p * 2.08;
          a *= 0.48;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vWorldDir);
        float h = d.y;

        // Crisp Rayleigh sky gradient with warm luminous horizon haze
        float skyT = pow(clamp(h, 0.0, 1.0), 0.52);
        vec3 col = mix(uHorizon, uZenith, skyT);
        col = mix(col, uHorizon * 1.08, exp(-max(h, 0.0) * 14.0) * 0.42);
        if (h < 0.0) {
          col = mix(uHorizon, uGround, clamp(-h * 3.5, 0.0, 1.0));
        }

        // Mie forward scattering + sun disc
        float mu = max(dot(d, normalize(uSunDir)), 0.0);
        col += uSunGlow * pow(mu, 8.0) * 0.24;
        col += uSunGlow * pow(mu, 88.0) * 0.65;
        float disc = smoothstep(0.99935, 0.99972, mu);
        col = mix(col, vec3(1.0, 0.97, 0.90) * 2.2, disc * step(-0.02, h));

        // Crisp layered fair-weather cumulus clouds with bright sunlit edges
        if (h > 0.025) {
          vec2 uv = d.xz / (h + 0.19) * 1.75;
          float n1 = fbm(uv + vec2(uTime * 0.007, uTime * 0.003));
          float n2 = fbm(uv * 2.8 - vec2(uTime * 0.011, 0.0));
          float cov = smoothstep(0.51, 0.79, n1 * 0.72 + n2 * 0.28);
          float detail = smoothstep(0.35, 0.85, n2 + mu * 0.28);
          float horizonFade = smoothstep(0.025, 0.20, h);
          vec3 cloudShadow = mix(uHorizon * 0.84, vec3(0.76, 0.83, 0.92), 0.55);
          vec3 cloudLit = uCloudTint * (1.06 + pow(mu, 4.0) * 0.22);
          vec3 cloudCol = mix(cloudShadow, cloudLit, 0.38 + detail * 0.62);
          col = mix(col, cloudCol, cov * horizonFade * uCloudOpacity);
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `}),f=new P(u,d);f.frustumCulled=!1,e.add(f);let x="day",m=0;const g=new _c,p=new P(u,d);g.add(p);const y=()=>{l&&l.dispose(),l=c.fromScene(g,.024,.1,3500),e.environment=l.texture},S=M=>{x=M;const _=ui[M],b=qe.degToRad(_.sunElevDeg),E=qe.degToRad(_.sunAzimDeg),R=new V(Math.sin(E)*Math.cos(b),Math.sin(b),-Math.cos(E)*Math.cos(b)).normalize();h.uSunDir.value.copy(R),h.uZenith.value.copy(_.zenith),h.uHorizon.value.copy(_.horizon),h.uGround.value.copy(_.groundTint),h.uSunGlow.value.copy(_.sunGlowColor),h.uCloudTint.value.copy(_.cloudTint),h.uCloudOpacity.value=_.cloudOpacity,s.color.setHex(_.sunColor),s.intensity=_.sunIntensity,s.position.copy(s.target.position).addScaledVector(R,380),o.color.setHex(_.hemiSky),o.groundColor.setHex(_.hemiGround),o.intensity=_.hemiIntensity,r.color.setHex(_.fillColor),r.intensity=_.fillIntensity,a.color.setHex(_.fogColor),a.density=_.fogDensity,n.toneMappingExposure=_.exposure,e.environmentIntensity=_.envIntensity,i.setBloomStrength(_.bloomStrength),m=_.nightFactor,t?.(m),y()};return S("day"),{setTimeOfDay:S,update:(M,_)=>{h.uTime.value=M,f.position.copy(_)},getNightFactor:()=>m,getCurrentTod:()=>x}}const Uc={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class as{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const Vm=new Aa(-1,1,1,-1,0,1);class Wm extends De{constructor(){super(),this.setAttribute("position",new ce([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ce([0,2,0,0,2,0],2))}}const Xm=new Wm;class Ca{constructor(t){this._mesh=new P(Xm,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,Vm)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}}class Nc extends as{constructor(t,e){super(),this.textureID=e!==void 0?e:"tDiffuse",t instanceof Ze?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=Es.clone(t.uniforms),this.material=new Ze({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this.fsQuad=new Ca(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this.fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class zl extends as{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,n){const s=t.getContext(),o=t.state;o.buffers.color.setMask(!1),o.buffers.depth.setMask(!1),o.buffers.color.setLocked(!0),o.buffers.depth.setLocked(!0);let r,a;this.inverse?(r=0,a=1):(r=1,a=0),o.buffers.stencil.setTest(!0),o.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),o.buffers.stencil.setFunc(s.ALWAYS,r,4294967295),o.buffers.stencil.setClear(a),o.buffers.stencil.setLocked(!0),t.setRenderTarget(n),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),o.buffers.color.setLocked(!1),o.buffers.depth.setLocked(!1),o.buffers.color.setMask(!0),o.buffers.depth.setMask(!0),o.buffers.stencil.setLocked(!1),o.buffers.stencil.setFunc(s.EQUAL,1,4294967295),o.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),o.buffers.stencil.setLocked(!0)}}class Ym extends as{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}}class qm{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){const n=t.getSize(new xt);this._width=n.width,this._height=n.height,e=new Mn(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Gn}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Nc(Uc),this.copyPass.material.blending=Hn,this.clock=new id}swapBuffers(){const t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){const e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){t===void 0&&(t=this.clock.getDelta());const e=this.renderer.getRenderTarget();let n=!1;for(let s=0,o=this.passes.length;s<o;s++){const r=this.passes[s];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),r.render(this.renderer,this.writeBuffer,this.readBuffer,t,n),r.needsSwap){if(n){const a=this.renderer.getContext(),c=this.renderer.state.buffers.stencil;c.setFunc(a.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),c.setFunc(a.EQUAL,1,4294967295)}this.swapBuffers()}zl!==void 0&&(r instanceof zl?n=!0:r instanceof Ym&&(n=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){const e=this.renderer.getSize(new xt);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;const n=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(n,s),this.renderTarget2.setSize(n,s);for(let o=0;o<this.passes.length;o++)this.passes[o].setSize(n,s)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class Zm extends as{constructor(t,e,n=null,s=null,o=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=n,this.clearColor=s,this.clearAlpha=o,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new Ht}render(t,e,n){const s=t.autoClear;t.autoClear=!1;let o,r;this.overrideMaterial!==null&&(r=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(o=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(o),this.overrideMaterial!==null&&(this.scene.overrideMaterial=r),t.autoClear=s}}const $m={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Ht(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class ss extends as{constructor(t,e,n,s){super(),this.strength=e!==void 0?e:1,this.radius=n,this.threshold=s,this.resolution=t!==void 0?new xt(t.x,t.y):new xt(256,256),this.clearColor=new Ht(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let o=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);this.renderTargetBright=new Mn(o,r,{type:Gn}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let u=0;u<this.nMips;u++){const d=new Mn(o,r,{type:Gn});d.texture.name="UnrealBloomPass.h"+u,d.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(d);const f=new Mn(o,r,{type:Gn});f.texture.name="UnrealBloomPass.v"+u,f.texture.generateMipmaps=!1,this.renderTargetsVertical.push(f),o=Math.round(o/2),r=Math.round(r/2)}const a=$m;this.highPassUniforms=Es.clone(a.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Ze({uniforms:this.highPassUniforms,vertexShader:a.vertexShader,fragmentShader:a.fragmentShader}),this.separableBlurMaterials=[];const c=[3,5,7,9,11];o=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);for(let u=0;u<this.nMips;u++)this.separableBlurMaterials.push(this.getSeparableBlurMaterial(c[u])),this.separableBlurMaterials[u].uniforms.invSize.value=new xt(1/o,1/r),o=Math.round(o/2),r=Math.round(r/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;const l=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=l,this.bloomTintColors=[new V(1,1,1),new V(1,1,1),new V(1,1,1),new V(1,1,1),new V(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;const h=Uc;this.copyUniforms=Es.clone(h.uniforms),this.blendMaterial=new Ze({uniforms:this.copyUniforms,vertexShader:h.vertexShader,fragmentShader:h.fragmentShader,blending:xr,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new Ht,this.oldClearAlpha=1,this.basic=new wn,this.fsQuad=new Ca(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(t,e){let n=Math.round(t/2),s=Math.round(e/2);this.renderTargetBright.setSize(n,s);for(let o=0;o<this.nMips;o++)this.renderTargetsHorizontal[o].setSize(n,s),this.renderTargetsVertical[o].setSize(n,s),this.separableBlurMaterials[o].uniforms.invSize.value=new xt(1/n,1/s),n=Math.round(n/2),s=Math.round(s/2)}render(t,e,n,s,o){t.getClearColor(this._oldClearColor),this.oldClearAlpha=t.getClearAlpha();const r=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),o&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=n.texture,t.setRenderTarget(null),t.clear(),this.fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this.fsQuad.render(t);let a=this.renderTargetBright;for(let c=0;c<this.nMips;c++)this.fsQuad.material=this.separableBlurMaterials[c],this.separableBlurMaterials[c].uniforms.colorTexture.value=a.texture,this.separableBlurMaterials[c].uniforms.direction.value=ss.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[c]),t.clear(),this.fsQuad.render(t),this.separableBlurMaterials[c].uniforms.colorTexture.value=this.renderTargetsHorizontal[c].texture,this.separableBlurMaterials[c].uniforms.direction.value=ss.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[c]),t.clear(),this.fsQuad.render(t),a=this.renderTargetsVertical[c];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this.fsQuad.render(t),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,o&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(n),this.fsQuad.render(t)),t.setClearColor(this._oldClearColor,this.oldClearAlpha),t.autoClear=r}getSeparableBlurMaterial(t){const e=[];for(let n=0;n<t;n++)e.push(.39894*Math.exp(-.5*n*n/(t*t))/t);return new Ze({defines:{KERNEL_RADIUS:t},uniforms:{colorTexture:{value:null},invSize:{value:new xt(.5,.5)},direction:{value:new xt(.5,.5)},gaussianCoefficients:{value:e}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}getCompositeMaterial(t){return new Ze({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}}ss.BlurDirectionX=new xt(1,0);ss.BlurDirectionY=new xt(0,1);const Km={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`
	
		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};class Jm extends as{constructor(){super();const t=Km;this.uniforms=Es.clone(t.uniforms),this.material=new qu({name:t.name,uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader}),this.fsQuad=new Ca(this.material),this._outputColorSpace=null,this._toneMapping=null}render(t,e,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=t.toneMappingExposure,(this._outputColorSpace!==t.outputColorSpace||this._toneMapping!==t.toneMapping)&&(this._outputColorSpace=t.outputColorSpace,this._toneMapping=t.toneMapping,this.material.defines={},ue.getTransfer(this._outputColorSpace)===Me&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===Yl?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===ql?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===Zl?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===ca?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===$l?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===Kl&&(this.material.defines.NEUTRAL_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}const jm={uniforms:{tDiffuse:{value:null},uContrast:{value:1.04},uSaturation:{value:1.11},uVignette:{value:.11}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform float uContrast;
    uniform float uSaturation;
    uniform float uVignette;
    varying vec2 vUv;
    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 col = tex.rgb;

      // Subtle architectural warm-highlight / cool-shadow split tone
      float luma = dot(col, vec3(0.299, 0.587, 0.114));
      col += mix(vec3(-0.012, -0.004, 0.014), vec3(0.014, 0.006, -0.008), smoothstep(0.18, 0.85, luma));

      // Mild S-curve contrast around mid-grey without clipping whites
      col = clamp((col - 0.5) * uContrast + 0.5, 0.0, 1.0);

      // Gentle saturation boost for foliage, terracotta track & sky blue
      float g = dot(col, vec3(0.299, 0.587, 0.114));
      col = clamp(mix(vec3(g), col, uSaturation), 0.0, 1.0);

      // Subtle optical corner vignette
      vec2 p = vUv - 0.5;
      float vig = 1.0 - dot(p, p) * uVignette * 2.2;
      col *= clamp(vig, 0.82, 1.0);

      gl_FragColor = vec4(col, tex.a);
    }
  `};function Qm(i){const t=new Hm({canvas:i,antialias:!0,powerPreference:"high-performance"});t.outputColorSpace=te,t.toneMapping=ca,t.toneMappingExposure=1.08,t.shadowMap.enabled=!0,t.shadowMap.type=Wl;const e=new _c,n=new va(13623534,48e-5);e.fog=n;const s=new dn(56,window.innerWidth/window.innerHeight,.25,4200);let r=window.matchMedia?.("(pointer: coarse)").matches||"ontouchstart"in window?1.75:2;const a=Math.max(1,window.innerWidth),c=Math.max(1,window.innerHeight),l=new qm(t);l.addPass(new Zm(e,s));const h=new ss(new xt(Math.max(1,Math.floor(a*.5)),Math.max(1,Math.floor(c*.5))),.13,.32,.96);l.addPass(h),l.addPass(new Jm);const u=new Nc(jm);l.addPass(u);const d=()=>{const w=Math.max(1,window.innerWidth),v=Math.max(1,window.innerHeight),C=Math.min(window.devicePixelRatio||1,r);t.setPixelRatio(C),t.setSize(w,v,!1),l.setPixelRatio(C),l.setSize(w,v),h.resolution.set(Math.max(1,Math.floor(w*.5)),Math.max(1,Math.floor(v*.5)))};d();const f=new dl(16772048,3.85);f.castShadow=!0,f.shadow.mapSize.set(2048,2048),f.shadow.bias=-22e-5,f.shadow.normalBias=.032,f.shadow.radius=2,f.shadow.camera.near=10,f.shadow.camera.far=900;const x=82;f.shadow.camera.left=-x,f.shadow.camera.right=x,f.shadow.camera.top=x,f.shadow.camera.bottom=-x,e.add(f),e.add(f.target);const m=new Qu(7053542,4537394,.46);e.add(m);const g=new dl(8104158,.22);g.position.set(-220,120,-180),e.add(g),window.addEventListener("resize",()=>{s.aspect=window.innerWidth/window.innerHeight,s.updateProjectionMatrix(),d()});const p=new V(.58,.54,.6).normalize(),y=new V,S=new V,M=new V,_=(w,v)=>{p.copy(f.position).sub(f.target.position).normalize();const C=v==="walk"?78:185,F=f.shadow.camera;F.right!==C&&(F.left=-C,F.right=C,F.top=C,F.bottom=-C,F.updateProjectionMatrix());const U=C*2/2048;M.copy(p).negate(),S.set(0,1,0),y.crossVectors(S,M).normalize(),S.crossVectors(M,y).normalize();const O=Math.round(w.dot(y)/U)*U,z=Math.round(w.dot(S)/U)*U,W=w.dot(M),G=new V().addScaledVector(y,O).addScaledVector(S,z).addScaledVector(M,W);f.target.position.copy(G),f.position.copy(G).addScaledVector(p,380)},b=[];let E=0;const R=w=>{b.push(w),b.length>60&&b.shift();const v=performance.now();b.length===60&&v-E>4e3&&b.reduce((F,U)=>F+U,0)/b.length>30&&r>1.2&&(r=r>1.5?1.5:1.2,d(),E=v)};return{renderer:t,scene:e,camera:s,sunLight:f,hemiLight:m,fillLight:g,fog:n,maxAniso:Math.min(8,t.capabilities.getMaxAnisotropy()),updateShadowFollow:_,recordFrameMs:R,render:()=>l.render(),setBloomStrength:w=>{h.strength=w}}}const To=[{id:"gate",key:"1",name:"南门",mode:"walk",pos:[24,1.75,360],target:[24,8,290]},{id:"library",key:"2",name:"图书馆",mode:"walk",pos:[24.5,1.75,224],target:[24.5,11,152]},{id:"teaching",key:"3",name:"教学楼",mode:"drone",pos:[-58,10.5,272],target:[-16,9,270]},{id:"canteen",key:"4",name:"烹饪实训楼",mode:"walk",pos:[148,1.75,-34],target:[172,10,-76]},{id:"stadium",key:"5",name:"操场",mode:"drone",pos:[108,62,-108],target:[184,4,-188]},{id:"canyon",key:"6",name:"观峡",mode:"drone",pos:[-225,62,195],target:[-350,-25,110]}],tg=To[0];class eg{ctx=null;gain=null;enabled=!1;toggle(){if(!this.ctx){this.ctx=new AudioContext;const t=this.ctx.sampleRate*2,e=this.ctx.createBuffer(1,t,this.ctx.sampleRate),n=e.getChannelData(0);let s=0;for(let l=0;l<t;l++){const h=Math.random()*2-1;n[l]=(s+.025*h)/1.025,s=n[l]}const o=this.ctx.createBufferSource();o.buffer=e,o.loop=!0;const r=this.ctx.createBiquadFilter();r.type="bandpass",r.frequency.value=340,r.Q.value=.7;const a=this.ctx.createOscillator(),c=this.ctx.createGain();a.frequency.value=.14,c.gain.value=140,a.connect(c).connect(r.frequency),a.start(),this.gain=this.ctx.createGain(),this.gain.gain.value=0,o.connect(r).connect(this.gain).connect(this.ctx.destination),o.start()}return this.enabled=!this.enabled,this.ctx.state==="suspended"&&this.ctx.resume(),this.gain&&this.gain.gain.setTargetAtTime(this.enabled?.14:0,this.ctx.currentTime,.35),this.enabled}isEnabled(){return this.enabled}}const ei=[{id:"B01",label:"图书馆",x:24.5,z:153,w:63,d:53,rotDeg:0,height:22,floors:5,archetype:"library",collide:!0,signText:"图书馆"},{id:"B02",label:"酒店实训大楼",x:125,z:292,w:44,d:25,rotDeg:4,height:44.75,floors:13,archetype:"seTower",collide:!0},{id:"B03",label:"烹饪实训楼",x:171,z:-78,w:58,d:29,rotDeg:12,height:21,floors:5,archetype:"auditorium",collide:!0,extra:{hasCurvedDrum:!0,hasPergola:!0,hasEastAnnex:!0,wallSign:"烹饪实训楼"}},{id:"B04",label:"据德苑3栋",x:68,z:-128,w:56,d:22,rotDeg:15,height:19,floors:6,archetype:"dormBlue",collide:!0,solar:!0},{id:"B05",label:"据德苑2栋",x:60,z:-82,w:56,d:22,rotDeg:15,height:19,floors:6,archetype:"dormBlue",collide:!0,solar:!0},{id:"B06",label:"据德苑1栋",x:51,z:-36,w:56,d:22,rotDeg:15,height:19,floors:6,archetype:"dormBlue",collide:!0,solar:!0},{id:"B07",label:"学生活动中心·学生食堂",x:-50,z:36,w:66,d:36,rotDeg:-6,height:16,floors:3,archetype:"blueGym",collide:!0,extra:{wallSign:"学生食堂"}},{id:"B08a",label:"致远楼",x:126,z:111,w:58,d:22,rotDeg:0,height:20,floors:5,archetype:"academicPlain",collide:!0,marqueeRed:!0,extra:{wallSign:"致远楼"}},{id:"B08b",label:"行知楼",x:120,z:217,w:54,d:22,rotDeg:0,height:19,floors:5,archetype:"academicPlain",collide:!0,extra:{hasEastAnnex:!0,annexW:12,annexD:30,annexH:5,wallSign:"行知楼"}},{id:"B09",label:"依仁苑2栋",x:169,z:13,w:56,d:20,rotDeg:13,height:20,floors:6,archetype:"dormBlue",collide:!0,solar:!1},{id:"B10",label:"依仁苑1栋",x:161,z:58,w:56,d:20,rotDeg:13,height:20,floors:6,archetype:"dormBlue",collide:!0,solar:!0},{id:"B15",label:"志道苑",x:-58,z:-173,w:62,d:22,rotDeg:0,height:19,floors:6,archetype:"dorm",collide:!0,solar:!0},{id:"B11",label:"游艺苑2栋",x:-56,z:-135,w:60,d:22,rotDeg:0,height:19,floors:6,archetype:"dorm",collide:!0,solar:!0},{id:"B12",label:"游艺苑1栋",x:-56,z:-95,w:60,d:22,rotDeg:0,height:19,floors:6,archetype:"dorm",collide:!0,solar:!0},{id:"B13",label:"修己苑2栋",x:-56,z:-52,w:60,d:22,rotDeg:0,height:19,floors:6,archetype:"dorm",collide:!0,solar:!0},{id:"B14",label:"修己苑1栋",x:-56,z:-10,w:60,d:22,rotDeg:0,height:19,floors:6,archetype:"dorm",collide:!0,solar:!0},{id:"B16",label:"实训楼（北）",x:39,z:-319,w:92,d:24,rotDeg:2,height:10,floors:2,archetype:"blueShed",collide:!0,extra:{wallSign:"实训楼"}},{id:"B17",label:"实训楼（南）",x:35,z:-291,w:74,d:24,rotDeg:2,height:17,floors:4,archetype:"northTraining",collide:!0,extra:{wallSign:"实训楼"}},{id:"B18a",label:"实训楼A",x:-70,z:-314,w:18,d:50,rotDeg:0,height:17,floors:5,archetype:"dorm",collide:!0},{id:"B18c",label:"实训楼A附楼",x:-36,z:-327,w:34,d:12,rotDeg:0,height:11,floors:3,archetype:"northTraining",collide:!0},{id:"B18b",label:"实训楼B",x:-56,z:-264,w:58,d:20,rotDeg:0,height:17,floors:5,archetype:"dorm",collide:!0,solar:!0},{id:"B18d",label:"实训楼B附楼",x:-35,z:-288,w:14,d:34,rotDeg:0,height:17,floors:5,archetype:"dorm",collide:!0},{id:"B19",label:"主席台",x:241,z:-178,w:13,d:128,rotDeg:12,height:9.5,floors:2,archetype:"grandstand",collide:!0},{id:"B20a",label:"3教学楼",x:-82,z:208,w:56,d:16,rotDeg:0,height:19,floors:5,archetype:"teaching",collide:!0,solar:!0,extra:{hasPergola:!0,gableSign:"第三教学楼"}},{id:"B20ah",label:"民族技艺传承中心",x:-16,z:214,w:20,d:24,rotDeg:28,height:19,floors:5,archetype:"swTurret",collide:!0},{id:"B20b",label:"2教学楼",x:-40,z:248,w:72,d:18,rotDeg:5,height:19,floors:5,archetype:"teaching",collide:!0,solar:!0,extra:{hasPergola:!0,gableSign:"第二教学楼"}},{id:"B20bt",label:"民族技艺传承中心",x:-94,z:248,w:18,d:18,rotDeg:30,height:20,floors:5,archetype:"swTurret",collide:!0},{id:"B20c",label:"1教学楼",x:-36,z:292,w:70,d:18,rotDeg:5,height:18,floors:4,archetype:"teaching",collide:!0,solar:!0,extra:{hasPergola:!0,gableSign:"第一教学楼"}},{id:"B20ct",label:"民族技艺传承中心",x:-86,z:286,w:18,d:18,rotDeg:30,height:19,floors:4,archetype:"swTurret",collide:!0},{id:"B20br",label:"连廊端翼",x:-14,z:256,w:14,d:34,rotDeg:0,height:18,floors:4,archetype:"swCluster",collide:!0},{id:"B21a",label:"沸城时代(西)",x:-118,z:79,w:26,d:56,rotDeg:36,height:18,floors:5,archetype:"solarOffCampus",collide:!0},{id:"B21b",label:"沸城时代(南)",x:-110,z:127,w:30,d:58,rotDeg:36,height:18,floors:5,archetype:"solarOffCampus",collide:!0,extra:{bluePenthouses:!0}},{id:"U01a",x:113,z:-333,w:26,d:9,rotDeg:10,height:4.5,floors:1,archetype:"utilityShed",collide:!0},{id:"U01b",x:133,z:-319,w:36,d:12,rotDeg:12,height:5,floors:1,archetype:"utilityShed",collide:!0},{id:"U01c",label:"医务室",x:199,z:-22,w:10,d:20,rotDeg:12,height:4.5,floors:1,archetype:"utilityShed",collide:!0}],ng=[{id:"O01_1",x:286,z:-158,w:25,d:22,rotDeg:30,height:68,floors:22,archetype:"cityTower"},{id:"O01_2",x:260,z:-64,w:26,d:22,rotDeg:30,height:74,floors:24,archetype:"cityTower"},{id:"O01_3",x:248,z:-4,w:24,d:22,rotDeg:30,height:66,floors:21,archetype:"cityTower"},{id:"O01_4",x:325,z:-105,w:22,d:52,rotDeg:28,height:48,floors:16,archetype:"cityTower"},{id:"O01_p1",x:225,z:58,w:22,d:78,rotDeg:16,height:13,floors:3,archetype:"cityPodium"},{id:"O01_p2",x:202,z:166,w:22,d:88,rotDeg:10,height:13,floors:3,archetype:"cityPodium"},{id:"O01_s1",label:"贵丰公馆",x:262,z:328,w:24,d:68,rotDeg:10,height:34,floors:11,archetype:"citySlab"},{id:"O01_r1",x:332,z:145,w:22,d:72,rotDeg:16,height:32,floors:10,archetype:"citySlab"},{id:"O01_r2",x:374,z:158,w:22,d:72,rotDeg:16,height:32,floors:10,archetype:"citySlab"},{id:"O01_r3",x:416,z:170,w:22,d:72,rotDeg:16,height:32,floors:10,archetype:"citySlab"},{id:"O01_r4",x:316,z:240,w:22,d:74,rotDeg:16,height:32,floors:10,archetype:"citySlab"},{id:"O01_r5",x:358,z:252,w:22,d:74,rotDeg:16,height:32,floors:10,archetype:"citySlab"},{id:"O01_r6",x:400,z:264,w:22,d:74,rotDeg:16,height:32,floors:10,archetype:"citySlab"},{id:"O01_r7",x:300,z:332,w:22,d:68,rotDeg:16,height:30,floors:10,archetype:"citySlab"},{id:"O01_r8",x:342,z:344,w:22,d:68,rotDeg:16,height:30,floors:10,archetype:"citySlab"},{id:"XG_5",label:"峡谷美地 5栋",x:14,z:412,w:11,d:28,rotDeg:15,height:28,floors:9,archetype:"citySlab"},{id:"XG_6",label:"峡谷美地 6栋",x:22,z:448,w:11,d:28,rotDeg:15,height:28,floors:9,archetype:"citySlab"},{id:"XG_7",label:"峡谷美地 7栋",x:30,z:484,w:11,d:28,rotDeg:15,height:28,floors:9,archetype:"citySlab"},{id:"XG_8",label:"峡谷美地 8栋",x:58,z:408,w:32,d:12,rotDeg:0,height:30,floors:10,archetype:"citySlab"},{id:"XG_9",label:"峡谷美地 9栋",x:58,z:438,w:32,d:12,rotDeg:0,height:30,floors:10,archetype:"citySlab"},{id:"XG_10",label:"峡谷美地 10栋",x:58,z:468,w:32,d:12,rotDeg:0,height:30,floors:10,archetype:"citySlab"},{id:"XG_11",label:"峡谷美地 11栋",x:58,z:498,w:32,d:12,rotDeg:0,height:30,floors:10,archetype:"citySlab"},{id:"O01_n1",x:368,z:-378,w:58,d:20,rotDeg:34,height:34,floors:11,archetype:"citySlab"},{id:"O01_n2",x:398,z:-338,w:58,d:20,rotDeg:34,height:34,floors:11,archetype:"citySlab"},{id:"O01_n3",x:428,z:-298,w:58,d:20,rotDeg:34,height:34,floors:11,archetype:"citySlab"}],Ro=[{id:"G02",label:"西门",x:-78,z:184,rotDeg:40,width:12},{id:"G03",label:"东门人行通道",x:188,z:86,rotDeg:102,width:10}],oe={id:"G01",x:24,z:342,wallW:17.5,wallH:3.7,wallD:1,pierW:1.6,pierH:3.3,openingW:11.5},Co=[{id:"S01",x:177,z:-184,w:90,d:158,rotDeg:12,kind:"track"},{id:"S02",x:49,z:8,w:56,d:66,rotDeg:12,kind:"badminton",cols:2,rows:2},{id:"S03",x:110,z:10,w:34,d:96,rotDeg:13,kind:"basketballDark",cols:1,rows:3},{id:"S04",x:91,z:-187,w:36,d:80,rotDeg:12,kind:"droneField"},{id:"S05",x:-56,z:11,w:38,d:16,rotDeg:0,kind:"badminton",cols:2,rows:1}],Fc=[{id:"P01",x:24,z:97,w:58,d:52,rotDeg:0,kind:"granite"},{id:"P02",x:24,z:262,w:46,d:154,rotDeg:0,kind:"southAxis"},{id:"P03_main",x:11,z:6,w:18,d:62,rotDeg:4,kind:"diamond"},{id:"P03_c1",x:64,z:-105,w:58,d:25,rotDeg:15,kind:"diamond"},{id:"P03_c2",x:56,z:-59,w:58,d:25,rotDeg:15,kind:"diamond"},{id:"P04",x:14,z:-203,w:28,d:44,rotDeg:25,kind:"oval"},{id:"PK_SE",x:122,z:332,w:62,d:24,rotDeg:0,kind:"parking"},{id:"P3_park",x:122,z:189,w:54,d:24,rotDeg:0,kind:"parking"},{id:"P12_park",x:-10,z:444,w:18,d:64,rotDeg:15,kind:"parking"},{id:"PK_AUD",x:158,z:-40,w:56,d:26,rotDeg:12,kind:"granite"},{id:"PK_NE",x:122,z:-286,w:68,d:46,rotDeg:10,kind:"granite"}],Pa=[{id:"R_west_spine",width:7.2,kind:"campusAsphalt",points:[[-18,-280],[-20,-230],[-20,-175],[-19,-110],[-18,-45],[-10,15],[-9,44],[-18,72],[-30,108],[-44,152],[-72,185],[-108,198]]},{id:"R_north_loop",width:6.4,kind:"campusAsphalt",points:[[-18,-225],[-8,-246],[16,-254],[56,-254],[96,-252],[134,-252]]},{id:"R_east_spine",width:7.2,kind:"campusAsphalt",points:[[152,-310],[142,-260],[122,-195],[104,-135],[88,-68],[76,-8],[67,46],[62,100],[63,175],[64,260],[66,342]]},{id:"R_mid_cross",width:6.6,kind:"campusAsphalt",points:[[-9,48],[10,50],[42,54],[70,55],[116,68],[160,82],[190,92]]},{id:"R_se_service",width:5.8,kind:"campusAsphalt",points:[[188,92],[184,132],[174,200],[162,275],[156,342]]},{id:"R_south_west",width:6.8,kind:"campusAsphalt",points:[[-70,336],[-2,336]]},{id:"R_south_east",width:6.8,kind:"campusAsphalt",points:[[50,336],[156,336]]},{id:"R_sw_connector",width:6.2,kind:"campusAsphalt",points:[[-22,72],[-48,98],[-82,145],[-108,198]]},{id:"W_audit_teach",width:4.5,kind:"campusWalk",points:[[88,-56],[128,-56],[162,-52]]}];class ig{boxes=[];constructor(){for(const t of ei){if(!t.collide)continue;const e=-t.rotDeg*Math.PI/180;this.boxes.push({cx:t.x,cz:t.z,hw:t.w*.5,hd:t.d*.5,cos:Math.cos(e),sin:Math.sin(e)})}this.boxes.push({cx:oe.x,cz:oe.z,hw:oe.wallW*.5+.8,hd:oe.wallD*.5+.4,cos:1,sin:0})}resolve(t,e,n=.65){let s=Math.max(-560,Math.min(540,t)),o=Math.max(-560,Math.min(540,e));for(const r of this.boxes){const a=s-r.cx,c=o-r.cz,l=a*r.cos-c*r.sin,h=a*r.sin+c*r.cos,u=r.hw+n-Math.abs(l),d=r.hd+n-Math.abs(h);if(u>0&&d>0){let f=l,x=h;u<d?f+=l>=0?u:-u:x+=h>=0?d:-d,s=r.cx+f*r.cos+x*r.sin,o=r.cz-f*r.sin+x*r.cos}}return[s,o]}}class sg{camera;canvas;hf;collision;getSurfaceY;mode="walk";touchDragMode="look";pos=new V;yaw=0;pitch=0;velY=0;grounded=!0;bobTime=0;joyX=0;joyY=0;yawVel=0;pitchVel=0;lastTouchTs=0;keys=new Set;dragMode="none";lastX=0;lastY=0;lastPinchDist=0;lastPinchMidX=0;lastPinchMidY=0;glideActive=!1;glideT=0;glideDur=1.15;gStartPos=new V;gEndPos=new V;gStartYaw=0;gEndYaw=0;gStartPitch=0;gEndPitch=0;onModeChange;onTouchModeChange;onLandmarkKey;constructor(t,e,n,s,o){this.camera=t,this.canvas=e,this.hf=n,this.collision=s,this.getSurfaceY=o??((r,a)=>n.getHeight(r,a)),this.canvas.setAttribute("tabindex","0"),this.jumpToLandmark(tg,!0),this.bindEvents()}setTouchDragMode(t){this.touchDragMode=t,t!=="look"&&(this.yawVel=0,this.pitchVel=0),this.onTouchModeChange?.(t)}toggleTouchDragMode(){const t=this.touchDragMode==="pan"?"look":"pan";return this.setTouchDragMode(t),t}setJoystick(t,e){this.joyX=Math.max(-1,Math.min(1,t)),this.joyY=Math.max(-1,Math.min(1,e))}computeLookAngles(t,e){const n=e.x-t.x,s=e.y-t.y,o=e.z-t.z,r=Math.hypot(n,o)||1e-5,a=Math.atan2(-n,-o),c=Math.max(-1.42,Math.min(1.42,Math.atan2(s,r)));return[a,c]}shortestAngleDelta(t,e){let n=(e-t)%(Math.PI*2);return n>Math.PI&&(n-=Math.PI*2),n<-Math.PI&&(n+=Math.PI*2),n}jumpToLandmark(t,e=!1){this.mode=t.mode,this.yawVel=0,this.pitchVel=0,this.onModeChange?.(this.mode);const n=(t.mode==="walk"?this.getSurfaceY(t.pos[0],t.pos[2]):this.hf.getHeight(t.pos[0],t.pos[2]))+t.pos[1],s=this.hf.getHeight(t.target[0],t.target[2])+t.target[1],o=new V(t.pos[0],n,t.pos[2]),r=new V(t.target[0],s,t.target[2]),[a,c]=this.computeLookAngles(o,r);if(e){this.pos.copy(o),this.yaw=a,this.pitch=c,this.glideActive=!1,this.velY=0,this.grounded=!0,this.applyCamera();return}this.gStartPos.copy(this.pos),this.gEndPos.copy(o),this.gStartYaw=this.yaw,this.gEndYaw=this.yaw+this.shortestAngleDelta(this.yaw,a),this.gStartPitch=this.pitch,this.gEndPitch=c,this.glideT=0,this.glideActive=!0}jumpToPoint(t,e){const n=Math.max(-540,Math.min(540,t)),s=Math.max(-540,Math.min(540,e)),o=this.hf.getHeight(this.pos.x,this.pos.z),r=this.pos.y-o,a=this.mode==="drone"?Math.max(22,Math.min(120,r)):32;this.mode="drone",this.yawVel=0,this.pitchVel=0,this.onModeChange?.("drone"),document.pointerLockElement===this.canvas&&document.exitPointerLock?.();const c=this.getSurfaceY(n,s),l=new V(n-Math.sin(this.yaw)*-28,c+a,s-Math.cos(this.yaw)*-28),h=new V(n,c+4,s),[u,d]=this.computeLookAngles(l,h);this.gStartPos.copy(this.pos),this.gEndPos.copy(l),this.gStartYaw=this.yaw,this.gEndYaw=this.yaw+this.shortestAngleDelta(this.yaw,u),this.gStartPitch=this.pitch,this.gEndPitch=d,this.glideT=0,this.glideActive=!0}setRawView(t,e,n){n&&(this.mode=n,this.onModeChange?.(this.mode)),this.glideActive=!1,this.yawVel=0,this.pitchVel=0,this.pos.set(t[0],t[1],t[2]);const[s,o]=this.computeLookAngles(this.pos,new V(e[0],e[1],e[2]));this.yaw=s,this.pitch=o,this.applyCamera()}toggleMode(){if(this.glideActive=!1,this.mode==="walk")this.mode="drone",this.pos.y=Math.max(this.pos.y+38,this.getSurfaceY(this.pos.x,this.pos.z)+42),this.pitch=Math.min(this.pitch,-.45),document.pointerLockElement===this.canvas&&document.exitPointerLock?.();else{this.mode="walk";const[t,e]=this.collision.resolve(this.pos.x,this.pos.z);this.pos.x=t,this.pos.z=e,this.pos.y=this.getSurfaceY(t,e)+1.68,this.pitch=Math.max(-.4,Math.min(.4,this.pitch)),this.velY=0,this.grounded=!0}this.onModeChange?.(this.mode)}zoomBy(t,e=120){this.glideActive=!1;const n=Math.max(1.5,this.pos.y-this.hf.getHeight(this.pos.x,this.pos.z)),s=Math.max(2,Math.min(72,n*.0045*e)),o=new V(0,0,-1).applyEuler(new Sn(this.pitch,this.yaw,0,"YXZ"));if(this.mode==="walk")if(t<0){this.mode="drone",this.onModeChange?.("drone"),document.pointerLockElement===this.canvas&&document.exitPointerLock?.();const a=new V(-Math.sin(this.yaw),0,-Math.cos(this.yaw));this.pos.addScaledVector(a,-Math.max(6,s)),this.pos.y+=Math.max(3.5,s*.55),this.pitch=Math.max(-1.2,Math.min(.4,this.pitch-.08))}else{const a=new V(-Math.sin(this.yaw),0,-Math.cos(this.yaw)),c=this.pos.x+a.x*Math.min(8,s),l=this.pos.z+a.z*Math.min(8,s),[h,u]=this.collision.resolve(c,l,.65);this.pos.x=h,this.pos.z=u,this.pos.y=Math.max(this.hf.getHeight(h,u)+1.68,this.pos.y)}else if(t<0&&this.pitch>-.18){const a=new V(Math.sin(this.yaw),.35,Math.cos(this.yaw)).normalize();this.pos.addScaledVector(a,s),this.pitch=Math.max(-.55,this.pitch-.03)}else this.pos.addScaledVector(o,t*s);this.pos.x=Math.max(-760,Math.min(760,this.pos.x)),this.pos.z=Math.max(-760,Math.min(760,this.pos.z));const r=this.hf.getHeight(this.pos.x,this.pos.z)+(this.mode==="walk"?1.68:1.5);this.pos.y=Math.max(r,Math.min(620,this.pos.y)),this.applyCamera()}panByPixels(t,e,n=!1){this.glideActive=!1;const s=new V(Math.cos(this.yaw),0,-Math.sin(this.yaw)),o=new V(-Math.sin(this.yaw),0,-Math.cos(this.yaw));if(this.mode==="walk"&&n){const h=Math.max(-760,Math.min(760,this.pos.x-s.x*t*.068+o.x*e*.068)),u=Math.max(-760,Math.min(760,this.pos.z-s.z*t*.068+o.z*e*.068)),[d,f]=this.collision.resolve(h,u,.65);this.pos.x=d,this.pos.z=f,this.pos.y=this.getSurfaceY(d,f)+1.68,this.velY=0,this.grounded=!0,this.applyCamera();return}this.mode==="walk"&&(this.mode="drone",this.onModeChange?.("drone"));const r=Math.max(4,this.pos.y-this.hf.getHeight(this.pos.x,this.pos.z)),a=Math.max(.035,Math.min(.65,r*.0022));this.pos.addScaledVector(s,-t*a),this.pos.addScaledVector(o,e*a),this.pos.x=Math.max(-760,Math.min(760,this.pos.x)),this.pos.z=Math.max(-760,Math.min(760,this.pos.z));const c=this.hf.getHeight(this.pos.x,this.pos.z)+1.5;this.pos.y=Math.max(c,Math.min(620,this.pos.y)),this.applyCamera()}bindEvents(){window.addEventListener("keydown",n=>{const s=n.code;if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(s)&&n.preventDefault(),this.keys.add(s),s==="KeyV")this.toggleMode();else if(s==="Equal"||s==="NumpadAdd")this.zoomBy(1,140);else if(s==="Minus"||s==="NumpadSubtract")this.zoomBy(-1,140);else if(s>="Digit1"&&s<="Digit6"){const o=parseInt(s.slice(5),10)-1;this.onLandmarkKey?.(o)}else s==="Space"&&this.mode==="walk"&&this.grounded&&(this.velY=5.6,this.grounded=!1)}),window.addEventListener("keyup",n=>this.keys.delete(n.code)),window.addEventListener("blur",()=>this.keys.clear()),this.canvas.addEventListener("contextmenu",n=>n.preventDefault()),this.canvas.addEventListener("mousedown",n=>{this.canvas.focus({preventScroll:!0}),this.dragMode=n.button===1||n.button===2||n.shiftKey?"pan":"look",this.lastX=n.clientX,this.lastY=n.clientY}),window.addEventListener("mouseup",()=>{this.dragMode="none"}),window.addEventListener("mousemove",n=>{let s=0,o=0;if(document.pointerLockElement===this.canvas){s=n.movementX,o=n.movementY,this.glideActive=!1;const r=.0028;this.yaw-=s*r,this.pitch=Math.max(-1.42,Math.min(1.42,this.pitch-o*r));return}if(this.dragMode!=="none")if(s=n.clientX-this.lastX,o=n.clientY-this.lastY,this.lastX=n.clientX,this.lastY=n.clientY,this.dragMode==="pan")this.panByPixels(s,o);else{this.glideActive=!1;const r=.0032;this.yaw-=s*r,this.pitch=Math.max(-1.42,Math.min(1.42,this.pitch-o*r))}});let t=null;this.canvas.addEventListener("touchstart",n=>{if(this.canvas.focus({preventScroll:!0}),this.yawVel=0,this.pitchVel=0,this.lastTouchTs=performance.now(),n.targetTouches.length===1){n.preventDefault();const s=n.targetTouches[0];t=s.identifier,this.lastX=s.clientX,this.lastY=s.clientY}else if(n.targetTouches.length===2){n.preventDefault(),t=null;const s=n.targetTouches[0],o=n.targetTouches[1];this.lastPinchDist=Math.hypot(o.clientX-s.clientX,o.clientY-s.clientY),this.lastPinchMidX=(s.clientX+o.clientX)*.5,this.lastPinchMidY=(s.clientY+o.clientY)*.5}},{passive:!1}),this.canvas.addEventListener("touchmove",n=>{if(n.preventDefault(),n.targetTouches.length===2){const c=n.targetTouches[0],l=n.targetTouches[1],h=Math.hypot(l.clientX-c.clientX,l.clientY-c.clientY),u=(c.clientX+l.clientX)*.5,d=(c.clientY+l.clientY)*.5,f=h-this.lastPinchDist;Math.abs(f)>.5&&this.zoomBy(f>0?1:-1,Math.abs(f)*2.2),this.panByPixels(u-this.lastPinchMidX,d-this.lastPinchMidY,!1),this.lastPinchDist=h,this.lastPinchMidX=u,this.lastPinchMidY=d;return}const s=performance.now(),o=Math.max(.012,(s-this.lastTouchTs)/1e3);this.lastTouchTs=s;const r=Math.min(.0052,Math.max(.0038,Math.PI*1.15/Math.max(760,window.innerWidth*1.9))),a=r*.7;for(let c=0;c<n.targetTouches.length;c++){const l=n.targetTouches[c];if(l.identifier===t){const h=l.clientX-this.lastX,u=l.clientY-this.lastY;if(this.lastX=l.clientX,this.lastY=l.clientY,this.touchDragMode==="pan")this.panByPixels(h,u,!0);else{this.glideActive=!1;const d=-h*r,f=-u*a;this.yaw+=d,this.pitch=Math.max(-1.48,Math.min(1.48,this.pitch+f));const x=Math.max(-3.2,Math.min(3.2,d/o)),m=Math.max(-2,Math.min(2,f/o));this.yawVel=this.yawVel*.65+x*.35,this.pitchVel=this.pitchVel*.65+m*.35,this.applyCamera()}}}},{passive:!1});const e=n=>{n.targetTouches.length===1?(t=n.targetTouches[0].identifier,this.lastX=n.targetTouches[0].clientX,this.lastY=n.targetTouches[0].clientY):(t=null,performance.now()-this.lastTouchTs>90&&(this.yawVel=0,this.pitchVel=0))};this.canvas.addEventListener("touchend",e),this.canvas.addEventListener("touchcancel",e),this.canvas.addEventListener("wheel",n=>{if(n.preventDefault(),Math.abs(n.deltaY)<.01)return;const s=Math.min(280,Math.abs(n.deltaY)*(n.deltaMode===1?24:1));this.zoomBy(n.deltaY<0?1:-1,s)},{passive:!1}),this.canvas.addEventListener("dblclick",()=>{this.mode==="walk"&&document.pointerLockElement!==this.canvas&&this.canvas.requestPointerLock?.()})}applyCamera(t=0){this.camera.position.set(this.pos.x,this.pos.y+t,this.pos.z),this.camera.rotation.order="YXZ",this.camera.rotation.y=this.yaw,this.camera.rotation.x=this.pitch,this.camera.rotation.z=0}update(t){if(this.glideActive){this.yawVel=0,this.pitchVel=0,this.glideT=Math.min(1,this.glideT+t/this.glideDur);const c=1-Math.pow(1-this.glideT,3);return this.pos.lerpVectors(this.gStartPos,this.gEndPos,c),this.yaw=this.gStartYaw+(this.gEndYaw-this.gStartYaw)*c,this.pitch=this.gStartPitch+(this.gEndPitch-this.gStartPitch)*c,this.glideT>=1&&(this.glideActive=!1),this.applyCamera(),this.pos}if(Math.abs(this.yawVel)>.015||Math.abs(this.pitchVel)>.015){this.yaw+=this.yawVel*t,this.pitch=Math.max(-1.48,Math.min(1.48,this.pitch+this.pitchVel*t));const c=Math.exp(-7.5*t);this.yawVel*=c,this.pitchVel*=c,Math.abs(this.yawVel)<=.015&&(this.yawVel=0),Math.abs(this.pitchVel)<=.015&&(this.pitchVel=0)}const e=new V(-Math.sin(this.yaw),0,-Math.cos(this.yaw)),n=new V(Math.cos(this.yaw),0,-Math.sin(this.yaw)),s=new V;(this.keys.has("KeyW")||this.keys.has("ArrowUp"))&&s.add(e),(this.keys.has("KeyS")||this.keys.has("ArrowDown"))&&s.sub(e),(this.keys.has("KeyD")||this.keys.has("ArrowRight"))&&s.add(n),(this.keys.has("KeyA")||this.keys.has("ArrowLeft"))&&s.sub(n);const o=Math.hypot(this.joyX,this.joyY);if(o>.08){const c=Math.min(1,o);s.addScaledVector(n,this.joyX/o*c),s.addScaledVector(e,this.joyY/o*c)}const r=this.keys.has("ShiftLeft")||this.keys.has("ShiftRight"),a=s.length();if(a>0&&(this.keys.has("KeyW")||this.keys.has("KeyS")||this.keys.has("KeyA")||this.keys.has("KeyD")||o>.08)&&(this.glideActive=!1),this.mode==="walk"){const c=r?11.5:6.2;if(a>.001){const u=Math.min(1,a);s.divideScalar(a).multiplyScalar(u);const d=this.pos.x+s.x*c*t,f=this.pos.z+s.z*c*t,[x,m]=this.collision.resolve(d,f,.65);this.pos.x=x,this.pos.z=m,this.bobTime+=t*(r?12.5:8.5)*u}const l=this.getSurfaceY(this.pos.x,this.pos.z)+1.68;!this.grounded||this.pos.y>l+.05?(this.velY-=15.5*t,this.pos.y+=this.velY*t,this.pos.y<=l&&(this.pos.y=l,this.velY=0,this.grounded=!0)):(this.pos.y+=(l-this.pos.y)*Math.min(1,t*14),this.grounded=!0);const h=this.grounded&&a>.05?Math.sin(this.bobTime)*.04:0;this.applyCamera(h)}else{const c=r?92:44;if(a>.001){const h=Math.min(1,a);s.divideScalar(a).multiplyScalar(h),this.pos.x=Math.max(-760,Math.min(760,this.pos.x+s.x*c*t)),this.pos.z=Math.max(-760,Math.min(760,this.pos.z+s.z*c*t))}(this.keys.has("KeyE")||this.keys.has("Space"))&&(this.pos.y+=c*.65*t),this.keys.has("KeyQ")&&(this.pos.y-=c*.65*t);const l=this.hf.getHeight(this.pos.x,this.pos.z)+1.5;this.pos.y=Math.max(l,Math.min(620,this.pos.y)),this.applyCamera()}return this.pos}}function me(i,t){const e=document.createElement("canvas");e.width=i,e.height=t;const n=e.getContext("2d");return[e,n]}function fn(i){let t=i>>>0;return()=>(t=t*1664525+1013904223>>>0,t/4294967296)}function yn(i,t=1.6){const e=i.width,n=i.height,o=i.getContext("2d").getImageData(0,0,e,n).data,[r,a]=me(e,n),c=a.createImageData(e,n),l=c.data,h=(d,f)=>{const x=(d+e)%e,m=(f+n)%n;return o[(m*e+x)*4]/255};for(let d=0;d<n;d++)for(let f=0;f<e;f++){const x=(h(f+1,d)-h(f-1,d))*t,m=(h(f,d+1)-h(f,d-1))*t,g=1,p=1/Math.hypot(-x,-m,g),y=(d*e+f)*4;l[y]=Math.round((-x*p*.5+.5)*255),l[y+1]=Math.round((m*p*.5+.5)*255),l[y+2]=Math.round((g*p*.5+.5)*255),l[y+3]=255}a.putImageData(c,0,0);const u=new _e(r);return u.wrapS=u.wrapT=Pn,u}function $e(i,t,e=!0,n=1,s=1){const o=new _e(i);return o.wrapS=o.wrapT=Pn,o.repeat.set(n,s),o.anisotropy=t,o.colorSpace=e?te:zn,o}function ki(i,t,e,n,s,o,r,a=1.5){const[c,l]=me(256,256),[h,u]=me(256,256),d=fn(o);l.fillStyle=`rgb(${t[0]},${t[1]},${t[2]})`,l.fillRect(0,0,256,256),u.fillStyle="#505050",u.fillRect(0,0,256,256);const f=256/e,x=256/n,m=Math.max(1,Math.min(2,Math.round(f*.08)));for(let y=0;y<n;y++)for(let S=0;S<e;S++){const M=(d()-.5)*s,_=Math.max(0,Math.min(255,Math.round(i[0]+M))),b=Math.max(0,Math.min(255,Math.round(i[1]+M))),E=Math.max(0,Math.min(255,Math.round(i[2]+M)));l.fillStyle=`rgb(${_},${b},${E})`,l.fillRect(S*f+m/2,y*x+m/2,f-m,x-m);const R=Math.round(180+(d()-.5)*40);u.fillStyle=`rgb(${R},${R},${R})`,u.fillRect(S*f+m/2,y*x+m/2,f-m,x-m)}const g=$e(c,r,!0),p=yn(h,a);return p.anisotropy=r,{map:g,normalMap:p}}function jn(i){const[n,s]=me(512,512),[o,r]=me(512,512),[a,c]=me(512,512),l=fn(i.seed);s.fillStyle=i.wallRgb,s.fillRect(0,0,512,512),r.fillStyle="#c8c8c8",r.fillRect(0,0,512,512),c.fillStyle="#000000",c.fillRect(0,0,512,512);for(let m=0;m<65;m++){const g=l()*512,p=4+l()*20,y=.015+l()*.03;s.fillStyle=l()>.5?`rgba(255,255,255,${y})`:`rgba(20,24,30,${y})`,s.fillRect(g,0,p,512)}const h=512/i.bays,u=512/i.floors;for(let m=0;m<i.floors;m++){const g=m*u;i.bandRgb&&(s.fillStyle=i.bandRgb,s.fillRect(0,g+u*.04,512,u*.14),r.fillStyle="#e0e0e0",r.fillRect(0,g+u*.04,512,u*.14)),i.spandrelRgb&&(s.fillStyle=i.spandrelRgb,s.fillRect(0,g,512,u*.06),r.fillStyle="#f2f2f2",r.fillRect(0,g,512,u*.06));for(let p=0;p<i.bays;p++){const y=p*h,S=h*i.winW,M=u*i.winH,_=y+(h-S)*.5,b=g+u*(i.bandRgb?.25:.22),E=s.createLinearGradient(_,b,_,b+M),R=(l()-.5)*14;E.addColorStop(0,`rgb(${44+R},${64+R},${84+R})`),E.addColorStop(.55,`rgb(${26+R},${38+R},${50+R})`),E.addColorStop(1,`rgb(${36+R},${48+R},${60+R})`),s.fillStyle=E,s.fillRect(_,b,S,M),l()>.45&&(s.fillStyle=`rgba(210, 214, 218, ${.12+l()*.16})`,s.fillRect(_+2,b+2,S*(.18+l()*.25),M-4));const w=i.mullionRgb||"#e4e7eb";if(s.strokeStyle=w,s.lineWidth=Math.max(2,h*.032),s.strokeRect(_,b,S,M),s.lineWidth=Math.max(1.5,h*.02),s.beginPath(),s.moveTo(_+S/3,b),s.lineTo(_+S/3,b+M),s.moveTo(_+S*2/3,b),s.lineTo(_+S*2/3,b+M),s.moveTo(_,b+M*.52),s.lineTo(_+S,b+M*.52),s.stroke(),r.fillStyle="#383838",r.fillRect(_,b,S,M),r.strokeStyle="#f5f5f5",r.lineWidth=3,r.strokeRect(_-2,b-2,S+4,M+4),i.balcony){const v=b+M*.62;s.fillStyle="rgba(220, 224, 228, 0.72)",s.fillRect(y+h*.06,v,h*.88,u*.26),s.strokeStyle="#9aa1a8",s.lineWidth=2;for(let C=y+h*.1;C<y+h*.92;C+=7)s.beginPath(),s.moveTo(C,v),s.lineTo(C,v+u*.26),s.stroke();s.fillStyle="rgba(18, 22, 26, 0.35)",s.fillRect(y+h*.06,g+u*.1,h*.88,u*.12)}if(l()<(i.litRatio??.32)){const v=l()>.3?"rgba(255, 220, 155, 0.92)":"rgba(235, 240, 255, 0.78)";c.fillStyle=v,c.fillRect(_+3,b+3,S-6,M-6)}}}if(i.verticalRib)for(let m=0;m<512;m+=8)s.fillStyle="rgba(255,255,255,0.06)",s.fillRect(m,0,2,512),s.fillStyle="rgba(0,0,0,0.05)",s.fillRect(m+2,0,2,512);const d=$e(n,i.aniso,!0),f=yn(o,2);f.anisotropy=i.aniso;const x=$e(a,i.aniso,!0);return{map:d,normalMap:f,emissiveMap:x}}function og(i){const[e,n]=me(512,512),[s,o]=me(512,512);n.fillStyle="#ddd0b3",n.fillRect(0,0,512,512),o.fillStyle="#c8c8c8",o.fillRect(0,0,512,512);const r=fn(77);for(let c=0;c<512;c+=32)for(let l=0;l<512;l+=32){const h=(r()-.5)*14;n.fillStyle=`rgb(${220+h},${205+h},${175+h})`,n.fillRect(l+1,c+1,30,30)}o.strokeStyle="#606060",o.lineWidth=2;for(let c=0;c<=512;c+=32)o.beginPath(),o.moveTo(c,0),o.lineTo(c,512),o.stroke(),o.beginPath(),o.moveTo(0,c),o.lineTo(512,c),o.stroke();n.strokeStyle="#b4745c",n.lineWidth=26,n.beginPath(),n.moveTo(0,0),n.lineTo(512,512),n.moveTo(512,0),n.lineTo(0,512),n.moveTo(0,512/2),n.lineTo(512,512/2),n.moveTo(512/2,0),n.lineTo(512/2,512),n.stroke();const a=(c,l,h)=>{n.fillStyle="#6fa2c3",n.beginPath(),n.moveTo(c,l-h),n.lineTo(c+h,l),n.lineTo(c,l+h),n.lineTo(c-h,l),n.closePath(),n.fill()};return a(512*.25,512*.25,22),a(512*.75,512*.25,22),a(512*.25,512*.75,22),a(512*.75,512*.75,22),a(512*.5,512*.5,28),{map:$e(e,i,!0),normalMap:yn(s,1.3)}}function rg(i){const[n,s]=me(1024,1024);s.fillStyle="#8b3e33",s.fillRect(0,0,1024,1024);const o=fn(204);for(let a=0;a<6500;a++){const c=.05+o()*.08;s.fillStyle=o()>.5?`rgba(255,190,170,${c})`:`rgba(60,20,15,${c})`,s.fillRect(o()*1024,o()*1024,2,2)}s.strokeStyle="rgba(246,248,250,0.9)",s.lineWidth=4;for(let a=0;a<=8;a++){const c=28+a*26,l=1024/2-c,u=1024*.34/2;s.beginPath(),s.arc(1024/2,1024/2-u,l,Math.PI,0,!1),s.lineTo(1024/2+l,1024/2+u),s.arc(1024/2,1024/2+u,l,0,Math.PI,!1),s.closePath(),s.stroke()}const r=new _e(n);return r.colorSpace=te,r.anisotropy=i,r}function ag(i){const[n,s]=me(512,1024),o=14;for(let c=0;c<o;c++)s.fillStyle=c%2===0?"#4d7c3f":"#588948",s.fillRect(0,c*1024/o,512,1024/o+1);const r=fn(99);for(let c=0;c<4500;c++)s.fillStyle=r()>.5?"rgba(255,255,255,0.035)":"rgba(20,38,16,0.05)",s.fillRect(r()*512,r()*1024,3,2);s.strokeStyle="rgba(250,252,250,0.92)",s.lineWidth=5,s.strokeRect(20,22,472,980),s.beginPath(),s.moveTo(20,1024/2),s.lineTo(492,1024/2),s.stroke(),s.beginPath(),s.arc(512/2,1024/2,74,0,Math.PI*2),s.stroke(),s.strokeRect(512/2-140,22,280,130),s.strokeRect(512/2-64,22,128,48),s.strokeRect(512/2-140,872,280,130),s.strokeRect(512/2-64,954,128,48);const a=new _e(n);return a.colorSpace=te,a.anisotropy=i,a}function ho(i,t,e,n,s,o){const[c,l]=me(512,512);l.fillStyle=i,l.fillRect(0,0,512,512);const h=fn(303+e*7);for(let m=0;m<2e3;m++)l.fillStyle=h()>.5?"rgba(255,255,255,0.03)":"rgba(0,0,0,0.04)",l.fillRect(h()*512,h()*512,2,2);const u=512/e,d=512/n,f=18;for(let m=0;m<n;m++)for(let g=0;g<e;g++){const p=g*u+f,y=m*d+f,S=u-f*2,M=d-f*2;l.strokeStyle="rgba(248,250,252,0.92)",l.lineWidth=4,s==="basketball"?(l.fillStyle=t,l.fillRect(p,y,S,M),l.fillStyle=i,l.fillRect(p+6,y+6,S-12,M-12),l.fillStyle=t,l.beginPath(),l.arc(p+S/2,y+M/2,Math.min(S,M)*.13,0,Math.PI*2),l.fill(),l.fillRect(p+S*.34,y+6,S*.32,M*.18),l.fillRect(p+S*.34,y+M-6-M*.18,S*.32,M*.18),l.strokeRect(p+6,y+6,S-12,M-12),l.beginPath(),l.moveTo(p+6,y+M/2),l.lineTo(p+S-6,y+M/2),l.stroke(),l.beginPath(),l.arc(p+S/2,y+M/2,Math.min(S,M)*.13,0,Math.PI*2),l.stroke(),l.beginPath(),l.arc(p+S/2,y+18,S*.38,.15*Math.PI,.85*Math.PI),l.stroke(),l.beginPath(),l.arc(p+S/2,y+M-18,S*.38,1.15*Math.PI,1.85*Math.PI),l.stroke()):s==="tennis"?(l.fillStyle=t,l.fillRect(p,y,S,M),l.strokeRect(p+6,y+6,S-12,M-12),l.beginPath(),l.moveTo(p+6,y+M/2),l.lineTo(p+S-6,y+M/2),l.stroke(),l.strokeRect(p+S*.18,y+M*.25,S*.64,M*.5),l.beginPath(),l.moveTo(p+S/2,y+M*.25),l.lineTo(p+S/2,y+M*.75),l.stroke()):(l.fillStyle=t,l.fillRect(p,y,S,M),l.strokeRect(p+12,y+14,S-24,M-28),l.beginPath(),l.moveTo(p+12,y+M/2),l.lineTo(p+S-12,y+M/2),l.stroke())}const x=new _e(c);return x.colorSpace=te,x.anisotropy=o,x}function lg(i){const[e,n]=me(256,256),[s,o]=me(256,256);n.fillStyle="#40454b",n.fillRect(0,0,256,256),o.fillStyle="#808080",o.fillRect(0,0,256,256);const r=fn(555);for(let a=0;a<6500;a++){const c=56+Math.round((r()-.5)*18);n.fillStyle=`rgb(${c},${c+2},${c+4})`,n.fillRect(r()*256,r()*256,2,2);const l=104+Math.round(r()*48);o.fillStyle=`rgb(${l},${l},${l})`,o.fillRect(r()*256,r()*256,2,2)}return{map:$e(e,i,!0),normalMap:yn(s,.7)}}function cg(i){const[e,n]=me(256,256),[s,o]=me(256,256);n.fillStyle="#3f444a",n.fillRect(0,0,256,256),o.fillStyle="#808080",o.fillRect(0,0,256,256);const r=fn(557);for(let a=0;a<6e3;a++){const c=56+Math.round((r()-.5)*16);n.fillStyle=`rgb(${c},${c+2},${c+4})`,n.fillRect(r()*256,r()*256,2,2);const l=106+Math.round(r()*44);o.fillStyle=`rgb(${l},${l},${l})`,o.fillRect(r()*256,r()*256,2,2)}return n.fillStyle="rgba(26,28,32,0.22)",n.fillRect(256*.23,0,26,256),n.fillRect(256*.67,0,26,256),n.fillStyle="rgba(238,238,232,0.78)",n.fillRect(6,0,6,256),n.fillRect(244,0,6,256),n.fillStyle="rgba(242,216,138,0.82)",n.fillRect(256/2-3.5,18,7,90),n.fillRect(256/2-3.5,146,7,90),{map:$e(e,i,!0),normalMap:yn(s,.72)}}function hg(i){const[e,n]=me(256,256),[s,o]=me(256,256);n.fillStyle="#6f6c64",n.fillRect(0,0,256,256),o.fillStyle="#404040",o.fillRect(0,0,256,256);const r=fn(611),a=8,c=256/a;for(let l=0;l<a;l++){let h=l%2*-18;for(;h<256;){const u=28+Math.round(r()*24),d=128+Math.round((r()-.5)*42);n.fillStyle=`rgb(${d+4},${d+2},${d-6})`,n.fillRect(h+2,l*c+2,u-3,c-3);const f=140+Math.round(r()*80);o.fillStyle=`rgb(${f},${f},${f})`,o.fillRect(h+2,l*c+2,u-3,c-3),h+=u}}return{map:$e(e,i,!0),normalMap:yn(s,1.8)}}function ug(i){const[e,n]=me(256,256),[s,o]=me(256,256);n.fillStyle="#5c3f34",n.fillRect(0,0,256,256),o.fillStyle="#555555",o.fillRect(0,0,256,256);for(let r=0;r<256;r+=8)n.fillStyle="rgba(20,12,10,0.48)",n.fillRect(0,r,256,3),n.fillStyle="rgba(195,152,122,0.22)",n.fillRect(0,r+3,256,2),o.fillStyle="#d8d8d8",o.fillRect(0,r+3,256,4);for(let r=0;r<=256;r+=64)n.fillStyle="#472e26",n.fillRect(r-3,0,6,256),n.fillStyle="rgba(220,175,140,0.18)",n.fillRect(r+3,0,2,256);for(let r=0;r<=256;r+=64)n.fillStyle="#442b23",n.fillRect(0,r-3,256,6);return{map:$e(e,i,!0),normalMap:yn(s,1.4)}}function Bl(i,t,e){const[s,o]=me(256,256),[r,a]=me(256,256),c=fn(t);o.fillStyle=i[0],o.fillRect(0,0,256,256),a.fillStyle="#606060",a.fillRect(0,0,256,256);for(let l=0;l<1800;l++){const h=c()*256,u=c()*256,d=3+c()*6;o.fillStyle=i[Math.floor(c()*i.length)],o.beginPath(),o.ellipse(h,u,d,d*.72,c()*Math.PI,0,Math.PI*2),o.fill();const f=80+Math.round(c()*140);a.fillStyle=`rgb(${f},${f},${f})`,a.fillRect(h-2,u-2,4,4)}return{map:$e(s,e,!0),normalMap:yn(r,1.6)}}function di(i,t,e=!0){const[s,o]=me(256,256),[r,a]=me(256,256);o.fillStyle=`rgb(${i[0]},${i[1]},${i[2]})`,o.fillRect(0,0,256,256),a.fillStyle="#888888",a.fillRect(0,0,256,256);const c=fn(808+i[0]);for(let l=0;l<3200;l++){const h=(c()-.5)*26;o.fillStyle=`rgb(${Math.min(255,Math.max(0,i[0]+h))},${Math.min(255,Math.max(0,i[1]+h))},${Math.min(255,Math.max(0,i[2]+h))})`,o.fillRect(c()*256,c()*256,3,3);const u=Math.round(110+(c()-.5)*60);a.fillStyle=`rgb(${u},${u},${u})`,a.fillRect(c()*256,c()*256,3,3)}if(e){o.strokeStyle="rgba(0,0,0,0.08)",o.lineWidth=2;for(let h=0;h<256;h+=64)o.beginPath(),o.moveTo(0,h),o.lineTo(256,h),o.stroke();const l=o.createLinearGradient(0,0,0,256);l.addColorStop(0,"rgba(0,0,0,0.04)"),l.addColorStop(.75,"rgba(0,0,0,0)"),l.addColorStop(1,"rgba(22,30,22,0.18)"),o.fillStyle=l,o.fillRect(0,0,256,256)}return{map:$e(s,t,!0),normalMap:yn(r,1.1)}}function uo(i,t,e,n,s){const[r,a]=me(256,256),[c,l]=me(256,256);a.fillStyle=i,a.fillRect(0,0,256,256),l.fillStyle="#808080",l.fillRect(0,0,256,256);for(let h=0;h<256;h+=n)a.fillStyle=t,a.fillRect(h,0,Math.max(1,n*.3),256),a.fillStyle=e,a.fillRect(h+n*.3,0,Math.max(1,n*.2),256),l.fillStyle="#e0e0e0",l.fillRect(h,0,Math.max(1,n*.35),256),l.fillStyle="#404040",l.fillRect(h+n*.5,0,Math.max(1,n*.35),256);return{map:$e(r,s,!0),normalMap:yn(c,1.8)}}function dg(i){const[e,n]=me(256,256);n.fillStyle="#0e1928",n.fillRect(0,0,256,256);const s=8,o=4;n.strokeStyle="#6c859e",n.lineWidth=2;for(let r=0;r<=256;r+=256/s)n.beginPath(),n.moveTo(r,0),n.lineTo(r,256),n.stroke();for(let r=0;r<=256;r+=256/o)n.beginPath(),n.moveTo(0,r),n.lineTo(256,r),n.stroke();n.strokeStyle="rgba(180,205,230,0.22)",n.lineWidth=1;for(let r=8;r<256;r+=16)n.beginPath(),n.moveTo(r,0),n.lineTo(r,256),n.stroke();return $e(e,i,!0)}function fg(i){const t=ki([84,34,40],[54,22,26],16,24,18,11,i,1.1);t.map.repeat.set(3.5,3),t.normalMap.repeat.set(3.5,3);const e=new dt({map:t.map,normalMap:t.normalMap,normalScale:new xt(.32,.32),roughness:.38,metalness:.08}),n=ki([212,213,216],[164,167,172],16,16,10,22,i,1);n.map.repeat.set(2.5,2.5),n.normalMap.repeat.set(2.5,2.5);const s=new dt({map:n.map,normalMap:n.normalMap,normalScale:new xt(.32,.32),roughness:.56,metalness:.03,envMapIntensity:.36}),o=ki([178,183,190],[140,146,154],8,12,8,29,i,.55);o.map.repeat.set(2.5,2.5),o.normalMap.repeat.set(2.5,2.5);const r=new dt({map:o.map,normalMap:o.normalMap,normalScale:new xt(.24,.24),roughness:.58,metalness:.08}),a=[],c=(Vt,ge=.56,Te=.14)=>{const be=new dt({map:Vt.map,normalMap:Vt.normalMap,normalScale:new xt(.55,.55),roughness:ge,metalness:Te,emissive:new Ht(16769456),emissiveMap:Vt.emissiveMap,emissiveIntensity:0});return a.push(be),be},l=c(jn({wallRgb:"#b4bac0",bandRgb:"#5a232a",spandrelRgb:"#e8eaed",bays:6,floors:5,winW:.62,winH:.52,verticalRib:!1,seed:101,aniso:i,litRatio:.42}),.48,.16),h=c(jn({wallRgb:"#cfc9bf",spandrelRgb:"#eae6de",bays:6,floors:6,winW:.72,winH:.6,balcony:!0,seed:202,aniso:i,litRatio:.36}),.66,.06),u=c(jn({wallRgb:"#b4c0cc",bandRgb:"#6f859c",spandrelRgb:"#eaecef",bays:6,floors:6,winW:.72,winH:.58,balcony:!0,seed:209,aniso:i,litRatio:.36}),.64,.08),d=c(jn({wallRgb:"#b9b5ae",bandRgb:"#6a3338",spandrelRgb:"#e3e0da",bays:6,floors:6,winW:.7,winH:.58,balcony:!0,seed:215,aniso:i,litRatio:.38}),.64,.06),f=ki([188,92,82],[142,68,60],12,18,16,33,i,1);f.map.repeat.set(3,2.5),f.normalMap.repeat.set(3,2.5);const x=new dt({map:f.map,normalMap:f.normalMap,normalScale:new xt(.32,.32),roughness:.52,metalness:.04}),m=c(jn({wallRgb:"#b8b1a9",bandRgb:"#7c3f38",spandrelRgb:"#e6e2dc",bays:6,floors:5,winW:.6,winH:.52,seed:225,aniso:i,litRatio:.32}),.6,.08),g=c(jn({wallRgb:"#cfd5dc",spandrelRgb:"#f1f3f5",mullionRgb:"#dce2e8",bays:8,floors:14,winW:.78,winH:.56,seed:303,aniso:i,litRatio:.44}),.34,.32),p=c(jn({wallRgb:"#dfd2b4",spandrelRgb:"#f0e7d4",bays:5,floors:10,winW:.62,winH:.54,balcony:!0,seed:401,aniso:i,litRatio:.3}),.68,.06),y=c(jn({wallRgb:"#7d838b",spandrelRgb:"#a6adb5",bays:5,floors:12,winW:.68,winH:.56,seed:402,aniso:i,litRatio:.34}),.58,.16),S=ug(i);S.map.repeat.set(1.5,2.5),S.normalMap.repeat.set(1.5,2.5);const M=new dt({map:S.map,normalMap:S.normalMap,normalScale:new xt(.85,.85),roughness:.44,metalness:.48}),_=uo("#b4bcc4","rgba(255,255,255,0.34)","rgba(35,48,64,0.42)",10,i),b=new dt({map:_.map,normalMap:_.normalMap,normalScale:new xt(1,1),roughness:.38,metalness:.48}),E=new Wn({color:2508897,roughness:.08,metalness:.78,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:2.25,transparent:!0,opacity:.9}),R=new Wn({color:1452345,roughness:.12,metalness:.72,clearcoat:.9,clearcoatRoughness:.06,envMapIntensity:2}),w=di([206,206,202],i,!1),v=new dt({map:w.map,normalMap:w.normalMap,roughness:.86,metalness:.02}),C=di([160,158,150],i,!1),F=new dt({map:C.map,normalMap:C.normalMap,roughness:.9,metalness:.02}),U=di([168,165,156],i,!0),O=new dt({map:U.map,normalMap:U.normalMap,roughness:.88,metalness:.03}),z=uo("#5f87b8","rgba(255,255,255,0.2)","rgba(20,40,72,0.25)",12,i),W=new dt({map:z.map,normalMap:z.normalMap,roughness:.38,metalness:.48}),G=new dt({map:dg(i),roughness:.18,metalness:.45}),k=new dt({color:3883080,roughness:.56,metalness:.36}),q=di([74,78,84],i,!1),j=new dt({map:q.map,normalMap:q.normalMap,roughness:.32,metalness:.12}),[ut,Mt]=me(256,256),[Et,J]=me(256,256),ft=fn(712);Mt.fillStyle="#4c4640",Mt.fillRect(0,0,256,256),J.fillStyle="#383838",J.fillRect(0,0,256,256);for(let Vt=0;Vt<14;Vt++){const ge=Vt*18.285714285714285,Te=256/14-2.5,be=Vt%2===0;let ze=Vt%2*-22;for(;ze<256;){const Be=44+Math.round(ft()*34),We=Math.round((ft()-.5)*18);be?Mt.fillStyle=`rgb(${178+We},${158+We},${128+We})`:Mt.fillStyle=`rgb(${98+We},${88+We},${78+We})`,Mt.fillRect(ze+1,ge+1,Be-2,Te);const nn=be?185+We%20:135+We%20;J.fillStyle=`rgb(${nn},${nn},${nn})`,J.fillRect(ze+1,ge+1,Be-2,Te),ze+=Be}}const ht=new dt({map:$e(ut,i,!0),normalMap:yn(Et,1.5),normalScale:new xt(.7,.7),roughness:.74,metalness:.03}),ot=new dt({color:13686492,roughness:.28,metalness:.78}),yt=og(i),Pt=new dt({map:yt.map,normalMap:yt.normalMap,roughness:.78,metalness:.02,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),Tt=ki([194,189,179],[160,155,145],8,8,16,66,i,1);Tt.map.repeat.set(6,6),Tt.normalMap.repeat.set(6,6);const zt=new dt({map:Tt.map,normalMap:Tt.normalMap,roughness:.84,metalness:.02,envMapIntensity:.3,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),et=ki([166,122,92],[122,86,62],6,6,14,72,i,1);et.map.repeat.set(4,2),et.normalMap.repeat.set(4,2);const st=new dt({map:et.map,normalMap:et.normalMap,roughness:.84,metalness:.02,envMapIntensity:.28,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-3}),L=lg(i),Lt=new dt({map:L.map,normalMap:L.normalMap,roughness:.78,metalness:.04,envMapIntensity:.45,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),nt=cg(i),gt=new dt({map:nt.map,normalMap:nt.normalMap,roughness:.76,metalness:.04,envMapIntensity:.45,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-3}),at=di([192,190,184],i,!1),At=new dt({map:at.map,normalMap:at.normalMap,roughness:.82,metalness:.02}),vt=new dt({color:2237996,roughness:.42,metalness:.65}),I=di([230,232,230],i,!1),A=new dt({map:I.map,normalMap:I.normalMap,normalScale:new xt(.4,.4),roughness:.84,metalness:.02}),Y=hg(i);Y.map.repeat.set(8,2),Y.normalMap.repeat.set(8,2);const it=new dt({map:Y.map,normalMap:Y.normalMap,normalScale:new xt(.9,.9),roughness:.92,metalness:.02}),ct=uo("rgba(205,226,232,0.58)","rgba(255,255,255,0.45)","rgba(130,170,185,0.35)",16,i),rt=new dt({map:ct.map,color:13361896,roughness:.18,metalness:.15,transparent:!0,opacity:.72,side:we}),Dt=Bl(["#2f5228","#3c6632","#4c793e","#24401e"],811,i);Dt.map.repeat.set(3,1),Dt.normalMap.repeat.set(3,1);const wt=new dt({map:Dt.map,normalMap:Dt.normalMap,normalScale:new xt(.9,.9),roughness:.94,metalness:0}),bt=Bl(["#52242d","#692d38","#7d3844","#3f1c24"],822,i);bt.map.repeat.set(3,1),bt.normalMap.repeat.set(3,1);const Kt=new dt({map:bt.map,normalMap:bt.normalMap,normalScale:new xt(.9,.9),roughness:.92,metalness:0}),mt=uo("#8c5f3b","rgba(205,155,105,0.2)","rgba(55,32,16,0.45)",32,i),It=new dt({map:mt.map,normalMap:mt.normalMap,roughness:.72,metalness:.04}),Gt=new dt({color:13028820,roughness:.36,metalness:.58}),Bt=new dt({color:3894834,roughness:.88,metalness:0}),Ut=new dt({map:rg(i),roughness:.86,metalness:.02,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),Jt=new dt({map:ag(i),roughness:.94,metalness:0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-3}),Xt=new dt({map:ho("#6ca691","#b66956",3,1,"basketball",i),roughness:.78,metalness:.02,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),_t=new dt({map:ho("#3f6c58","#52826c",1,3,"basketball",i),roughness:.78,metalness:.02,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),T=new dt({map:ho("#5f8f74","#a46453",2,2,"tennis",i),roughness:.8,metalness:.02,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),H=new dt({map:ho("#a46453","#5f8f74",2,1,"volleyball",i),roughness:.8,metalness:.02,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),N=di([88,72,56],i,!0),X=new dt({map:N.map,normalMap:N.normalMap,roughness:.95,metalness:0}),$=new dt({color:6059337,roughness:.94,metalness:0}),[lt,pt]=me(64,64);pt.clearRect(0,0,64,64),pt.strokeStyle="rgba(205,216,214,0.88)",pt.lineWidth=3,pt.beginPath(),pt.moveTo(0,0),pt.lineTo(64,64),pt.moveTo(64,0),pt.lineTo(0,64),pt.moveTo(-32,32),pt.lineTo(32,96),pt.moveTo(32,-32),pt.lineTo(96,32),pt.moveTo(32,-32),pt.lineTo(-32,32),pt.moveTo(96,32),pt.lineTo(32,96),pt.stroke();const $t=$e(lt,i,!0,12,5),Ct=new dt({map:$t,alphaTest:.35,side:we,roughness:.45,metalness:.65}),[Rt,Yt]=me(256,32);Yt.fillStyle="#f2f3f5",Yt.fillRect(0,0,256,32),Yt.fillStyle="#d1342f";for(let Vt=-32;Vt<288;Vt+=44)Yt.beginPath(),Yt.moveTo(Vt,32),Yt.lineTo(Vt+22,32),Yt.lineTo(Vt+38,0),Yt.lineTo(Vt+16,0),Yt.closePath(),Yt.fill();const ie=new dt({map:$e(Rt,i,!0,2,1),roughness:.35,metalness:.08}),[se,ne]=me(256,32);ne.fillStyle="#e5b935",ne.fillRect(0,0,256,32),ne.fillStyle="#202428";for(let Vt=-32;Vt<288;Vt+=44)ne.beginPath(),ne.moveTo(Vt,32),ne.lineTo(Vt+22,32),ne.lineTo(Vt+38,0),ne.lineTo(Vt+16,0),ne.closePath(),ne.fill();const de=new dt({map:$e(se,i,!0,4,1),roughness:.72,metalness:.04}),Se=Vt=>{const ge=Vt*1.15;for(const Te of a)Te.emissiveIntensity=ge};e.envMapIntensity=.55,r.envMapIntensity=.36,x.envMapIntensity=.34,M.envMapIntensity=1.25,b.envMapIntensity=1.15,v.envMapIntensity=.28,F.envMapIntensity=.26,O.envMapIntensity=.24,W.envMapIntensity=1.25,G.envMapIntensity=1.75,k.envMapIntensity=1.1,j.envMapIntensity=.75,ht.envMapIntensity=.28,ot.envMapIntensity=1.65,Pt.envMapIntensity=.32,At.envMapIntensity=.28,vt.envMapIntensity=1.25,A.envMapIntensity=.3,it.envMapIntensity=.22,rt.envMapIntensity=1.65,wt.envMapIntensity=.2,Kt.envMapIntensity=.2,It.envMapIntensity=.28,Gt.envMapIntensity=1.15,Bt.envMapIntensity=.22,Ut.envMapIntensity=.28,Jt.envMapIntensity=.22,Xt.envMapIntensity=.28,_t.envMapIntensity=.28,T.envMapIntensity=.28,H.envMapIntensity=.28,X.envMapIntensity=.18,$.envMapIntensity=.22,Ct.envMapIntensity=1.15,ie.envMapIntensity=.45,de.envMapIntensity=.28;for(const Vt of a)Vt.envMapIntensity=Vt===g?1.05:.52;return{maroonTile:e,whiteCornice:s,coolGreyWall:r,teachingFacade:l,dormFacade:h,dormBlueFacade:u,dormEastFacade:d,academicRedFacade:m,coralEndWall:x,towerFacade:g,cityFacade:p,cityDarkFacade:y,bronzeLouver:M,libraryLouver:b,glassCurtain:E,glassAtrium:R,concreteFlat:v,concreteRoof:F,retainingWall:O,blueMetalRoof:W,solarPanel:G,darkRoofMetal:k,graniteMonument:j,stripedPier:ht,steelRailing:ot,plazaDiamond:Pt,plazaGranite:zt,plazaTerracotta:st,asphaltRoad:Lt,asphaltLane:gt,curbStone:At,blackIronFence:vt,whiteRetainingWall:A,stoneEmbankment:it,greenhouseGlass:rt,hedgeGreen:wt,hedgeBurgundy:Kt,woodBench:It,trussGrey:Gt,pottedPlant:Bt,epdmTrack:Ut,turfStripes:Jt,courtMint:Xt,courtDark:_t,courtTennis:T,courtVolley:H,bark:X,greenRoof:$,chainLinkMesh:Ct,barrierStripe:ie,hazardCurb:de,windowGlowMats:a,setNightFactor:Se}}class pg{minimap;mctx;tipEl;coordsEl;modeLabelEl;touchModeBtnEl;touchModeLabelEl;labelsBtnEl;reticleEl;lmButtons;todButtons;audioIcon;originElevASL;minX=-170;maxX=270;minZ=-360;maxZ=370;constructor(t,e){this.originElevASL=t,this.minimap=document.getElementById("minimap"),this.mctx=this.minimap.getContext("2d"),this.tipEl=document.getElementById("minimap-tip"),this.coordsEl=document.getElementById("hud-coords"),this.modeLabelEl=document.getElementById("mode-label"),this.touchModeBtnEl=document.getElementById("btn-touch-mode"),this.touchModeLabelEl=document.getElementById("touch-mode-label"),this.labelsBtnEl=document.getElementById("btn-labels"),this.reticleEl=document.getElementById("reticle"),this.lmButtons=document.querySelectorAll("#landmark-bar .lm-btn"),this.todButtons=document.querySelectorAll("[data-tod]"),this.audioIcon=document.getElementById("audio-icon"),this.todButtons.forEach(r=>{r.addEventListener("click",()=>{const a=r.dataset.tod;this.setActiveTod(a),e.onTod(a)})}),this.labelsBtnEl?.addEventListener("click",()=>{const r=e.onToggleLabels();this.setLabelsVisible(r)}),this.touchModeBtnEl?.addEventListener("click",()=>{this.setTouchDragMode(e.onToggleTouchMode())}),document.getElementById("btn-mode")?.addEventListener("click",e.onToggleMode),document.getElementById("btn-zoom-in")?.addEventListener("click",()=>e.onZoom(1)),document.getElementById("btn-zoom-out")?.addEventListener("click",()=>e.onZoom(-1));const n=document.getElementById("touch-joystick"),s=document.getElementById("joystick-knob");if(n&&s){let r=null;const a=30,c=(u,d)=>{const f=n.getBoundingClientRect(),x=f.left+f.width*.5,m=f.top+f.height*.5;let g=u-x,p=d-m;const y=Math.hypot(g,p);y>a&&(g=g/y*a,p=p/y*a),s.style.transform=`translate(${g}px, ${p}px)`,e.onJoystick(g/a,-p/a)},l=()=>{r=null,n.classList.remove("dragging"),s.style.transform="translate(0px, 0px)",e.onJoystick(0,0)};n.addEventListener("touchstart",u=>{if(u.preventDefault(),u.stopPropagation(),r!==null)return;const d=u.changedTouches[0];r=d.identifier,n.classList.add("dragging"),c(d.clientX,d.clientY)},{passive:!1}),n.addEventListener("touchmove",u=>{u.preventDefault(),u.stopPropagation();for(let d=0;d<u.touches.length;d++)u.touches[d].identifier===r&&c(u.touches[d].clientX,u.touches[d].clientY)},{passive:!1}),n.addEventListener("touchend",u=>{for(let d=0;d<u.changedTouches.length;d++)u.changedTouches[d].identifier===r&&l()}),n.addEventListener("touchcancel",l);let h=!1;n.addEventListener("mousedown",u=>{u.preventDefault(),u.stopPropagation(),h=!0,n.classList.add("dragging"),c(u.clientX,u.clientY)}),window.addEventListener("mousemove",u=>{h&&c(u.clientX,u.clientY)}),window.addEventListener("mouseup",()=>{h&&(h=!1,l())})}document.getElementById("btn-audio")?.addEventListener("click",()=>{const r=e.onToggleAudio();this.audioIcon.innerHTML=r?'<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>':'<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>'});const o=document.getElementById("help-panel");document.getElementById("btn-help")?.addEventListener("click",()=>{o.classList.toggle("hidden")}),this.lmButtons.forEach(r=>{r.addEventListener("click",()=>{const a=parseInt(r.dataset.lm||"0",10);this.setActiveLandmark(a),e.onLandmark(a)})}),this.minimap.addEventListener("mousemove",r=>{const a=this.minimap.getBoundingClientRect(),c=this.minX+(r.clientX-a.left)/a.width*(this.maxX-this.minX),l=this.minZ+(r.clientY-a.top)/a.height*(this.maxZ-this.minZ);let h="";Math.hypot(oe.x-c,oe.z-l)<22&&(h="南门（正门）");for(const u of Ro)Math.hypot(u.x-c,u.z-l)<20&&(h=u.label);if(!h&&Math.abs(c-122)<34&&Math.abs(l+286)<23&&(h="陀螺无人机训练基地"),!h&&Math.abs(c-122)<27&&Math.abs(l-152)<21&&(h="乒乓球场 · 羽毛球场"),!h&&Math.abs(c-122)<27&&Math.abs(l-189)<12&&(h="P3 停车区"),!h)for(const u of Co){const d=-u.rotDeg*Math.PI/180,f=c-u.x,x=l-u.z,m=f*Math.cos(d)-x*Math.sin(d),g=f*Math.sin(d)+x*Math.cos(d);if(Math.abs(m)<u.w*.5&&Math.abs(g)<u.d*.5){h=u.kind==="track"?"运动场":u.kind==="droneField"?"无人机训练场":u.kind==="badminton"?"羽毛球场":"篮球场";break}}if(!h)for(const u of ei){if(!u.label)continue;const d=-u.rotDeg*Math.PI/180,f=c-u.x,x=l-u.z,m=f*Math.cos(d)-x*Math.sin(d),g=f*Math.sin(d)+x*Math.cos(d);if(Math.abs(m)<u.w*.55+4&&Math.abs(g)<u.d*.55+4){h=u.label;break}}h?(this.tipEl.textContent=h,this.tipEl.classList.remove("hidden")):this.tipEl.classList.add("hidden")}),this.minimap.addEventListener("mouseleave",()=>this.tipEl.classList.add("hidden")),this.minimap.addEventListener("click",r=>{const a=this.minimap.getBoundingClientRect(),c=(r.clientX-a.left)/a.width,l=(r.clientY-a.top)/a.height,h=this.minX+c*(this.maxX-this.minX),u=this.minZ+l*(this.maxZ-this.minZ);this.lmButtons.forEach(d=>d.classList.remove("active")),e.onJumpPoint(h,u)})}setActiveTod(t){this.todButtons.forEach(e=>e.classList.toggle("active",e.dataset.tod===t))}setLabelsVisible(t){this.labelsBtnEl?.classList.toggle("active",t)}setTouchDragMode(t){!this.touchModeLabelEl||!this.touchModeBtnEl||(this.touchModeLabelEl.textContent=t==="look"?"单指旋转":"单指平移",this.touchModeBtnEl.classList.toggle("pan-active",t==="look"))}setMode(t){this.modeLabelEl.textContent=t==="walk"?"漫步":"航拍",this.reticleEl.style.opacity=t==="walk"?"0.65":"0"}setActiveLandmark(t){this.lmButtons.forEach((e,n)=>e.classList.toggle("active",n===t))}show(){document.getElementById("loading-overlay")?.classList.add("done"),document.getElementById("hud")?.classList.remove("hud-hidden")}toMap(t,e){const n=this.minimap.width,s=(t-this.minX)/(this.maxX-this.minX)*n,o=(e-this.minZ)/(this.maxZ-this.minZ)*n;return[s,o]}update(t,e,n,s){const o=Math.round(this.originElevASL+e);this.coordsEl.textContent=`黔江 · ${o}m`;const r=this.mctx,a=this.minimap.width;r.clearRect(0,0,a,a),r.fillStyle="rgba(20, 29, 36, 0.72)",r.fillRect(0,0,a,a);{const[u,d]=this.toMap(122,-286),f=68/(this.maxX-this.minX)*a,x=46/(this.maxZ-this.minZ)*a;r.save(),r.translate(u,d),r.rotate(10*Math.PI/180),r.fillStyle="#4a88b5",r.fillRect(-f/2,-x/2,f,x),r.restore()}for(const u of Co){const[d,f]=this.toMap(u.x,u.z),x=u.w/(this.maxX-this.minX)*a,m=u.d/(this.maxZ-this.minZ)*a;r.save(),r.translate(d,f),r.rotate(u.rotDeg*Math.PI/180),r.fillStyle=u.kind==="track"?"#8c3f34":"#4a856e",r.fillRect(-x/2,-m/2,x,m),r.restore()}for(const u of ei){const[d,f]=this.toMap(u.x,u.z),x=Math.max(2,u.w/(this.maxX-this.minX)*a),m=Math.max(2,u.d/(this.maxZ-this.minZ)*a);r.save(),r.translate(d,f),r.rotate(u.rotDeg*Math.PI/180),u.id==="B01"?r.fillStyle="#e8b954":u.id==="B02"?r.fillStyle="#7bb4db":u.id==="B07"||u.id==="B16"||u.id==="B17"?r.fillStyle="#4f86c6":u.archetype==="teaching"||u.archetype==="swTurret"||u.id==="B08a"||u.id==="B08b"||u.id==="B03"?r.fillStyle="#5aa9e6":u.archetype==="dormBlue"||u.archetype==="dorm"?r.fillStyle="#df8d74":r.fillStyle="rgba(224, 218, 206, 0.80)",r.fillRect(-x/2,-m/2,x,m),r.restore()}const c=[oe,...Ro];for(const u of c){const[d,f]=this.toMap(u.x,u.z);r.fillStyle="#f59e0b",r.beginPath(),r.arc(d,f,2.2,0,Math.PI*2),r.fill()}const[l,h]=this.toMap(t,n);r.save(),r.translate(l,h),r.rotate(-s),r.fillStyle="rgba(84, 198, 255, 0.34)",r.beginPath(),r.moveTo(0,0),r.arc(0,0,14,-Math.PI*.72,-Math.PI*.28),r.closePath(),r.fill(),r.fillStyle="#54c6ff",r.beginPath(),r.arc(0,0,3.2,0,Math.PI*2),r.fill(),r.restore()}}class mg{container;items=[];proj=new V;visible=!0;constructor(t){this.container=document.getElementById("building-labels"),this.container.innerHTML="";const e=(o,r,a,c,l,h)=>{const u=t.getHeight(r,a)+c,d=document.createElement("div");d.className=`b-label b-label-${l}`,d.innerHTML=`<span class="b-dot"></span><span>${o}</span>`,this.container.appendChild(d);const f=Math.max(36,o.length*10.6+22);this.items.push({text:o,category:l,priority:h,anchor:new V(r,u,a),el:d,halfW:f*.5,halfH:11})},n=new Map(ei.map(o=>[o.id,o])),s=(o,r,a,c,l=3.2)=>{const h=n.get(o);h&&e(r,h.x,h.z,h.height+l,a,c)};s("B01","图书馆","hero",100,4),s("B02","酒店实训大楼","hero",98,7.6),s("B07","学生活动中心 · 学生食堂","hero",96,3.6),e("南门（正门）",oe.x,oe.z,7.5,"hero",95),s("B20c","1教学楼","academic",90,3.5),s("B20b","2教学楼","academic",90,3.5),s("B20a","3教学楼","academic",90,3.5),s("B20ah","民族技艺传承中心","academic",76,3.5),s("B08a","致远楼","academic",88,3.5),s("B08b","行知楼","academic",88,3.5),s("B03","烹饪实训楼","academic",92,8.2),s("B16","实训楼（北）","academic",82,4.2),s("B17","实训楼（南）","academic",84,3.8),s("B18a","实训楼A","academic",83,3.8),e("实训楼B",-46,-276,21,"academic",83),s("B15","志道苑","dorm",70,3.5),s("B11","游艺苑2栋","dorm",69,3.5),s("B12","游艺苑1栋","dorm",68,3.5),s("B13","修己苑2栋","dorm",69,3.5),s("B14","修己苑1栋","dorm",68,3.5),s("B04","据德苑3栋","dorm",72,3.5),s("B05","据德苑2栋","dorm",71,3.5),s("B06","据德苑1栋","dorm",70,3.5),s("B09","依仁苑2栋","dorm",71,3.5),s("B10","依仁苑1栋","dorm",70,3.5),e("运动场",177,-184,15,"sports",91),s("B19","主席台","sports",62,4.5),e("篮球场",110,10,8.5,"sports",74),e("羽毛球场",49,8,8.5,"sports",68),e("乒乓球场 · 羽毛球场",122,152,8,"sports",73),e("陀螺无人机训练基地",122,-286,9,"sports",85),e("无人机训练场",91,-187,8,"sports",73),e("P3 停车区",122,189,5.5,"service",60),e("P1 停车区",122,332,5.5,"service",52),e("峡谷美地（5–11栋）",38,452,34,"service",56),s("U01c","医务室","service",72,4.5);for(const o of Ro)e(o.label,o.x,o.z,6.5,"service",o.id==="G03"?78:74);e("邮政快递",24.5,125,5.5,"service",58),e("顺丰快递",-76,308,6,"service",58),e("沸城时代",-114,103,24,"service",50),this.items.sort((o,r)=>r.priority-o.priority)}setVisible(t){this.visible=t,this.container.classList.toggle("hidden",!t)}isVisible(){return this.visible}toggle(){return this.setVisible(!this.visible),this.visible}update(t,e,n,s=!1){if(!this.visible)return;const o=[],r=t.position,a=s?90:1450;for(const c of this.items){const l=r.distanceTo(c.anchor);if(l<4||l>a){c.el.style.display="none";continue}if(this.proj.copy(c.anchor).project(t),this.proj.z<-1||this.proj.z>1){c.el.style.display="none";continue}const h=(this.proj.x*.5+.5)*e,u=(-this.proj.y*.5+.5)*n;if(h<40||h>e-40||u<56||u>n-62){c.el.style.display="none";continue}const d={l:h-c.halfW-2,r:h+c.halfW+2,t:u-c.halfH-8,b:u+c.halfH};let f=!1;for(const m of o)if(d.l<m.r&&d.r>m.l&&d.t<m.b&&d.b>m.t){f=!0;break}if(f){c.el.style.display="none";continue}o.push(d);const x=s?l>65?Math.max(.35,1-(l-65)/25):1:l>950?Math.max(.35,1-(l-950)/500):1;c.el.style.display="inline-flex",c.el.style.opacity=x.toFixed(2),c.el.style.transform=`translate3d(${Math.round(h)}px, ${Math.round(u)}px, 0) translate(-50%, -100%)`}}}function Oc(i,t=!1){const e=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),o={},r={},a=i[0].morphTargetsRelative,c=new De;let l=0;for(let h=0;h<i.length;++h){const u=i[h];let d=0;if(e!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const f in u.attributes){if(!n.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;o[f]===void 0&&(o[f]=[]),o[f].push(u.attributes[f]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const f in u.morphAttributes){if(!s.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;r[f]===void 0&&(r[f]=[]),r[f].push(u.morphAttributes[f])}if(t){let f;if(e)f=u.index.count;else if(u.attributes.position!==void 0)f=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,f,h),l+=f}}if(e){let h=0;const u=[];for(let d=0;d<i.length;++d){const f=i[d].index;for(let x=0;x<f.count;++x)u.push(f.getX(x)+h);h+=i[d].attributes.position.count}c.setIndex(u)}for(const h in o){const u=kl(o[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;c.setAttribute(h,u)}for(const h in r){const u=r[h][0].length;if(u===0)break;c.morphAttributes=c.morphAttributes||{},c.morphAttributes[h]=[];for(let d=0;d<u;++d){const f=[];for(let m=0;m<r[h].length;++m)f.push(r[h][m][d]);const x=kl(f);if(!x)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;c.morphAttributes[h].push(x)}}return c}function kl(i){let t,e,n,s=-1,o=0;for(let l=0;l<i.length;++l){const h=i[l];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;o+=h.count*e}const r=new t(o),a=new Pe(r,e,n);let c=0;for(let l=0;l<i.length;++l){const h=i[l];if(h.isInterleavedBufferAttribute){const u=c/e;for(let d=0,f=h.count;d<f;d++)for(let x=0;x<e;x++){const m=h.getComponent(d,x);a.setComponent(d+u,x,m)}}else r.set(h.array,c);c+=h.count*e}return s!==void 0&&(a.gpuType=s),a}function gg(i){const n=document.createElement("canvas");n.width=1024,n.height=256;const s=n.getContext("2d");s.fillStyle="#484c54",s.fillRect(0,0,1024,256);for(let a=0;a<6e3;a++){const c=52+a*73%48;s.fillStyle=`rgba(${c},${c+2},${c+5},0.38)`,s.fillRect(a*197%1024,a*89%256,3,2)}s.strokeStyle="rgba(20,22,26,0.55)",s.lineWidth=2;for(let a=0;a<=1024;a+=128)s.beginPath(),s.moveTo(a,0),s.lineTo(a,256),s.stroke();for(let a=0;a<=256;a+=64)s.beginPath(),s.moveTo(0,a),s.lineTo(1024,a),s.stroke();const o=["富强   民主   文明   和谐","自由   平等   公正   法治","爱国   敬业   诚信   友善"];s.textAlign="center",s.textBaseline="middle",s.font='700 44px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',o.forEach((a,c)=>{const l=44+c*72;s.fillStyle="rgba(25, 16, 4, 0.72)",s.fillText(a,1024/2+2.5,l+3);const h=s.createLinearGradient(0,l-22,0,l+22);h.addColorStop(0,"#ffe37a"),h.addColorStop(.55,"#d49d27"),h.addColorStop(1,"#9c6a12"),s.fillStyle=h,s.fillText(a,1024/2,l)});const r=new _e(n);return r.colorSpace=te,r.anisotropy=i,r}function An(i,t,e,n,s,o,r,a=!1){const c=document.createElement("canvas");c.width=a?256:1024,c.height=a?768:256;const l=c.getContext("2d");if(e&&(l.fillStyle=e,l.fillRect(0,0,c.width,c.height)),l.textAlign="center",l.textBaseline="middle",l.font=`800 ${n}px "Noto Sans SC", "STKaiti", "KaiTi", "Microsoft YaHei", serif`,a){const f=Array.from(i),x=c.height/(f.length+1);f.forEach((m,g)=>{const p=x*(g+1);l.fillStyle="rgba(0,0,0,0.22)",l.fillText(m,c.width/2+2,p+3),l.fillStyle=t,l.fillText(m,c.width/2,p)})}else l.fillStyle="rgba(50,8,8,0.45)",l.fillText(i,c.width/2+4,c.height/2+5),l.fillStyle=t,l.fillText(i,c.width/2,c.height/2);const h=new _e(c);h.colorSpace=te,h.anisotropy=r;const u=new dt({map:h,transparent:e===null,alphaTest:e===null?.25:0,roughness:.35,metalness:.25,side:we});return new P(new Wt(s,o),u)}function xg(i,t,e,n){const s=document.createElement("canvas");s.width=128,s.height=512;const o=s.getContext("2d");o.fillStyle="#a81f24",o.fillRect(0,0,s.width,s.height),o.fillStyle="#f8e6be",o.font='700 44px "Noto Sans SC", "Microsoft YaHei", sans-serif',o.textAlign="center",o.textBaseline="middle";const r=Array.from(i),a=s.height/(r.length+1);r.forEach((l,h)=>{o.fillText(l,s.width/2,a*(h+1))});const c=new _e(s);return c.colorSpace=te,c.anisotropy=n,new P(new Wt(t,e),new dt({map:c,roughness:.72,metalness:.02,side:we}))}function vg(i,t,e,n,s,o){const r=document.createElement("canvas");r.width=2048,r.height=192;const a=r.getContext("2d");a.fillStyle=t,a.fillRect(0,0,r.width,r.height),a.strokeStyle="rgba(255,255,255,0.45)",a.lineWidth=6,a.strokeRect(8,8,r.width-16,r.height-16),a.fillStyle=e,a.font='700 72px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',a.textAlign="center",a.textBaseline="middle",a.fillText(i,r.width/2,r.height/2+2);const c=new _e(r);return c.colorSpace=te,c.anisotropy=o,new P(new Wt(n,s),new dt({map:c,roughness:.68,metalness:.04,side:we}))}function _g(i){const n=document.createElement("canvas");n.width=1024,n.height=384;const s=n.getContext("2d");s.fillStyle="#9aa0a6",s.fillRect(0,0,1024,384);for(let r=0;r<6500;r++){const a=115+r*59%68;s.fillStyle=`rgba(${a},${a-2},${a-4},0.35)`,s.fillRect(r*193%1024,r*97%384,4,3)}s.textAlign="center",s.textBaseline="middle",s.font='800 108px "STKaiti", "KaiTi", "Noto Serif SC", serif',s.fillStyle="rgba(40,8,8,0.55)",s.fillText("修己明志  精艺济用",1024/2+4,384/2+5),s.fillStyle="#9e1c20",s.fillText("修己明志  精艺济用",1024/2,384/2),s.font='600 30px "Noto Sans SC", "Microsoft YaHei", sans-serif',s.fillStyle="#2d333b",s.fillText("重庆旅游职业学院 · 校训",1024/2,330);const o=new _e(n);return o.colorSpace=te,o.anisotropy=i,o}function Mg(i){const n=document.createElement("canvas");n.width=512,n.height=256;const s=n.getContext("2d");s.fillStyle="#f2f0ea",s.fillRect(0,0,512,256),s.fillStyle="#9a1f24",s.fillRect(0,0,512,48),s.fillStyle="#fcecd0",s.textAlign="center",s.textBaseline="middle",s.font='700 24px "Noto Sans SC", "Microsoft YaHei", sans-serif',s.fillText("重庆旅游职业学院 · 校园公告栏",512/2,24),[{x:18,w:148,title:"校 训",body:["修己明志","精艺济用",""]},{x:182,w:148,title:"五有标准",body:["有健康身心","有文化底蕴","有精湛技艺"]},{x:346,w:148,title:"校区导览",body:["博雅广场","博约广场","学府一路1号"]}].forEach(a=>{s.fillStyle="#ffffff",s.fillRect(a.x,66,a.w,170),s.strokeStyle="#c8c4ba",s.lineWidth=2,s.strokeRect(a.x,66,a.w,170),s.fillStyle="#1f3a60",s.font='700 18px "Noto Sans SC", sans-serif',s.fillText(a.title,a.x+a.w/2,92),s.fillStyle="#b42a2d",s.fillRect(a.x+24,108,a.w-48,3),s.fillStyle="#333b42",s.font='500 16px "Noto Sans SC", sans-serif',a.body.forEach((c,l)=>{s.fillText(c,a.x+a.w/2,138+l*30)})});const r=new _e(n);return r.colorSpace=te,r.anisotropy=i,r}function Sg(i,t){const s=document.createElement("canvas");s.width=512,s.height=256;const o=s.getContext("2d");o.fillStyle="#24303c",o.fillRect(0,0,512,256),o.fillStyle="#9e1f24",o.fillRect(0,0,16,256),o.strokeStyle="rgba(218,186,118,0.45)",o.lineWidth=3,o.strokeRect(8,8,496,240),o.textBaseline="middle",o.textAlign="left";const r=224/Math.max(1,i.length);i.forEach((c,l)=>{const h=16+(l+.5)*r;o.fillStyle="#f2f4f7",o.font='600 32px "Noto Sans SC", "Microsoft YaHei", sans-serif',o.fillText(c,44,h),l<i.length-1&&(o.strokeStyle="rgba(255,255,255,0.14)",o.lineWidth=1.5,o.beginPath(),o.moveTo(36,16+(l+1)*r),o.lineTo(476,16+(l+1)*r),o.stroke())});const a=new _e(s);return a.colorSpace=te,a.anisotropy=t,a}function wg(i,t,e){const o=document.createElement("canvas");o.width=1536,o.height=256;const r=o.getContext("2d");r.clearRect(0,0,1536,256),r.textAlign="center",r.textBaseline="middle",r.font='900 132px "STKaiti", "KaiTi", "Noto Sans SC", "Microsoft YaHei", serif',r.fillStyle="rgba(65, 8, 12, 0.38)",r.fillText("重庆旅游职业学院",1536/2+4,107),r.fillStyle="#c91f2a",r.fillText("重庆旅游职业学院",1536/2,102),r.font='700 42px "Arial", "Helvetica Neue", sans-serif',r.fillStyle="rgba(65, 8, 12, 0.32)",r.fillText("CHONGQING VOCATIONAL INSTITUTE OF TOURISM",1536/2+2,208),r.fillStyle="#bf202b",r.fillText("CHONGQING VOCATIONAL INSTITUTE OF TOURISM",1536/2,206);const a=new _e(o);a.colorSpace=te,a.anisotropy=e;const c=new dt({map:a,transparent:!0,alphaTest:.25,roughness:.3,metalness:.2,side:we});return new P(new Wt(i,t),c)}const yg=new Ea;function Ki(i,t){const e=yg.load(i);return e.colorSpace=te,e.anisotropy=t,e}function Ls(i){return-qe.degToRad(i)}function vi(i,t,e,n,s,o=1.15,r=.65,a){const c=a||s.coolGreyWall,l=new P(new B(t-.6,.35,e-.6),s.concreteRoof);l.position.y=n-.25,l.receiveShadow=!0,i.add(l);const h=new P(new B(t,o,r),c);h.position.set(0,n+o*.5-.2,-e/2+r/2);const u=h.clone();u.position.z=e/2-r/2;const d=new P(new B(r,o,e-r*2),c);d.position.set(-t/2+r/2,n+o*.5-.2,0);const f=d.clone();f.position.x=t/2-r/2;for(const g of[h,u,d,f])g.castShadow=!0,g.receiveShadow=!0,i.add(g);const x=new P(new B(t+.3,.18,r+.25),s.whiteCornice);x.position.set(0,n+o-.14,-e/2+r/2);const m=x.clone();m.position.z=e/2-r/2,i.add(x,m)}function an(i,t,e,n,s,o,r,a,c){const l=new P(new B(s,o,r),a);l.position.set(t,e+o*.5,n),l.castShadow=!0,l.receiveShadow=!0;const h=new P(new B(s+.4,.25,r+.4),c);h.position.set(t,e+o+.1,n),i.add(l,h)}function zc(i,t,e,n,s,o,r,a,c){const l=new pe;l.position.set(t,e,n);const h=new B(.45,r,.45);for(const f of[-1,1])for(let x=0;x<=3;x++){const m=new P(h,c);m.position.set(f*(s*.48),r*.5,-o*.45+o*.9*x/3),m.castShadow=!0,l.add(m)}const u=new B(s,.55,.55);for(const f of[-.45,0,.45]){const x=new P(u,c);x.position.set(0,r+.25,f*o),x.castShadow=!0,l.add(x)}const d=new B(.32,.42,o);for(let f=0;f<=a;f++){const x=-s*.48+s*.96*f/a,m=new P(d,c);m.position.set(x,r+.35,0),m.castShadow=!0,l.add(m)}i.add(l)}let fo=null;function bg(){if(fo)return fo;const i=128,t=document.createElement("canvas");t.width=i,t.height=i;const e=t.getContext("2d"),n=e.createImageData(i,i),s=n.data;for(let o=0;o<i;o++)for(let r=0;r<i;r++){const a=Math.abs(r/(i-1)*2-1),c=Math.abs(o/(i-1)*2-1),l=Math.max(a,c);let h=0;if(l>.62){const d=(l-.62)/.38;h=Math.sin(Math.min(1,d)*Math.PI)*.34*(1-d*.55)}else h=.28;const u=(o*i+r)*4;s[u]=16,s[u+1]=20,s[u+2]=24,s[u+3]=Math.round(Math.max(0,Math.min(255,h*255)))}return e.putImageData(n,0,0),fo=new _e(t),fo}function Ge(i,t,e,n,s=14){const o=Math.max(s,14),r=new P(new B(t+.4,o,e+.4),n.retainingWall);r.position.y=-o*.5,r.receiveShadow=!0,i.add(r);const a=new wn({map:bg(),transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-4}),c=new P(new Wt(t+4.4,e+4.4),a);c.rotation.x=-Math.PI/2,c.position.y=.08,i.add(c)}function Tg(i,t,e,n){const{w:s,d:o,height:r}=i;Ge(t,s+2,o+12,e,14);const a=document.createElement("canvas");a.width=512,a.height=256;const c=a.getContext("2d");c.fillStyle="#5a636c",c.fillRect(0,0,512,256);const l=256/4;let h=42;const u=()=>(h=h*16807%2147483647,(h-1)/2147483646);for(let U=0;U<4;U++){const O=U*l;c.fillStyle="#737c85",c.fillRect(0,O,512,l*.22);for(let z=0;z<16;z++){const W=z*32,G=u();c.fillStyle=G>.7?"#9aa6b0":G>.35?"#5c6b78":"#3a4650",c.fillRect(W+2,O+l*.22,28,l*.76),U===1&&G>.82&&(c.fillStyle="#242b33",c.fillRect(W+4,O+l*.26,22,l*.56))}}const d=new _e(a);d.wrapS=d.wrapT=Pn,d.colorSpace=te,d.anisotropy=n,d.repeat.set(2,1);const f=new dt({map:d,roughness:.24,metalness:.34}),x=3.8,m=r-x,g=new P(new B(s,m,o),[f,f,e.concreteRoof,e.coolGreyWall,f,f]);g.position.y=x+m*.5,g.castShadow=!0,g.receiveShadow=!0,t.add(g);const p=new P(new B(s-5.2,x,o-5.2),f);p.position.y=x*.5,t.add(p);for(let U=-s*.5+1.2;U<=s*.5-1.2;U+=6)if(!(Math.abs(U)<8.5))for(const O of[-1,1]){const z=new P(new B(.62,x,.62),e.whiteCornice);z.position.set(U,x*.5,O*(o*.5-.8)),z.castShadow=!0,t.add(z)}const y=new dt({color:15133422,roughness:.42,metalness:.25}),S=new B(.24,m+.2,.85);for(let U=-s*.5+.9;U<=s*.5-.9;U+=1.38)if(!(Math.abs(U)<7.6))for(const O of[-1,1]){const z=new P(S,y);z.position.set(U,x+m*.5,O*(o*.5+.36)),z.castShadow=!0,t.add(z)}const M=new B(.85,m+.2,.24);for(let U=-o*.5+1.2;U<=o*.5-1.2;U+=1.55)for(const O of[-1,1]){const z=new P(M,y);z.position.set(O*(s*.5+.36),x+m*.5,U),t.add(z)}for(let U=0;U<=4;U++){const O=x+m*U/4,z=new P(new B(s+1.1,.3,.95),y),W=z.clone();W.position.set(0,O,o*.5+.32);const G=z.clone();G.position.set(0,O,-o*.5-.32),t.add(W,G)}const _=new dt({map:Ki("./textures/lib_door_banner.jpg",n),roughness:.45}),b=new Wn({color:1187112,roughness:.14,metalness:.65,clearcoat:.95,clearcoatRoughness:.06,envMapIntensity:1.75}),E=U=>{const O=U*(o*.5),z=15.2,W=10.6,G=new P(new B(z,1.35,2.2),y);G.position.set(0,W-.5,O+U*.85),t.add(G);for(const Et of[-2.8,2.8]){const J=new P(new Wt(2.2,.35).rotateX(Math.PI/2),new wn({color:16054266}));J.position.set(Et,W-1.19,O+U*1.1),t.add(J)}for(const Et of[-1,1]){const J=new P(new B(1.4,W,2.2),y);J.position.set(Et*(z*.5-.7),W*.5,O+U*.85),J.castShadow=!0,t.add(J)}const k=new P(new Wt(z-2.8,8.8),e.glassCurtain);k.position.set(0,4.9,O+U*.14),U===-1&&(k.rotation.y=Math.PI),t.add(k);const q=new P(new Wt(z-2.8,1.9),_);q.position.set(0,4.4,O+U*.22),U===-1&&(q.rotation.y=Math.PI),t.add(q);const j=new P(new B(5.6,2.8,.25),e.blackIronFence);j.position.set(0,2.1,O+U*.22),t.add(j);const ut=new P(new B(15.6,7.6,1.3),y);ut.position.set(0,14.3,O+U*1.15),ut.castShadow=!0;const Mt=new P(new Wt(14.6,6.6),b);Mt.position.set(0,14.3,O+U*1.82),U===-1&&(Mt.rotation.y=Math.PI),t.add(ut,Mt);for(let Et=0;Et<8;Et++){const J=.72-Et*.14,ft=O+U*(1.8+Et*.65),ht=new P(new B(14.8+Et*.25,1.8,.72),e.curbStone);ht.position.set(0,J-.85,ft),ht.receiveShadow=!0,t.add(ht)}};E(1),E(-1),((U,O)=>{const z=new pe;z.position.set(0,.12,U);const W=[{w:28,h:.65,d:3.4,y:.32,vOff:0},{w:25,h:.62,d:2.6,y:.96,vOff:.33},{w:22,h:.58,d:1.9,y:1.56,vOff:.66}];for(const q of W){const j=Ki("./textures/lib_plinth_strip.jpg",n);j.repeat.set(1,.34),j.offset.set(0,q.vOff);const ut=new dt({map:j,roughness:.8,metalness:.02}),Mt=new P(new B(q.w,q.h,q.d),[e.curbStone,e.curbStone,e.plazaGranite,e.curbStone,ut,ut]);Mt.position.y=q.y,Mt.castShadow=!0,Mt.receiveShadow=!0,z.add(Mt)}const G=1.85,k=(q,j,ut,Mt,Et)=>{const J=Ki(q,n),ft=new dt({map:J,alphaTest:.45,roughness:.46,metalness:.42,side:we}),ht=new dt({map:J,color:9275526,alphaTest:.45,roughness:.52,metalness:.42,side:we}),ot=6,yt=new Wt(ut,Mt);for(let Pt=0;Pt<ot;Pt++){const Tt=(Pt/(ot-1)-.5)*Et,zt=Pt===0||Pt===ot-1,et=new P(yt,zt?ft:ht);et.position.set(j,G+Mt*.5-.03,Tt),et.castShadow=zt,et.receiveShadow=zt,z.add(et)}};k("./textures/lib_sculpture_cart.png",-6.35,6.75,3.15,.22),k("./textures/lib_sculpture_confucius.png",-1.25,2.08,3.74,.16),k("./textures/lib_sculpture_d1.png",3.45,1.75,3.38,.16),k("./textures/lib_sculpture_d2.png",5.35,1.86,3.38,.16),k("./textures/lib_sculpture_d3.png",8.45,1.95,3.58,.16),t.add(z)})(o*.5+16.5),vi(t,s,o,r,e,1.4,.85,y);const w=new P(new B(19.5,1.6,19.5),e.darkRoofMetal);w.position.set(0,r+.65,0);const v=new P(new B(17.5,.4,17.5),e.glassAtrium);v.position.set(0,r+1.48,0),t.add(w,v);for(let U=-3;U<=3;U++){const O=new P(new B(17.8,.55,.28),e.steelRailing);O.position.set(0,r+1.58,U*2.5);const z=new P(new B(.28,.55,17.8),e.steelRailing);z.position.set(U*2.5,r+1.58,0),t.add(O,z)}an(t,-18,r,-17,7.5,4.2,6.5,e.coolGreyWall,e.concreteRoof),an(t,18,r,-17,7.5,4.2,6.5,e.coolGreyWall,e.concreteRoof),an(t,-18,r,17,7.5,4.2,6.5,e.coolGreyWall,e.concreteRoof),an(t,18,r,17,7.5,4.2,6.5,e.coolGreyWall,e.concreteRoof);const C=U=>{const O=document.createElement("canvas");O.width=256,O.height=256;const z=O.getContext("2d");z.clearRect(0,0,256,256),z.strokeStyle="#9e262b",z.lineWidth=10,z.strokeRect(18,18,220,220),z.fillStyle="#a82228",z.textAlign="center",z.textBaseline="middle",z.font='900 185px "STKaiti", "KaiTi", "Noto Sans SC", serif',z.fillText(U,128,136);const W=new _e(O);return W.colorSpace=te,W.anisotropy=n,new dt({map:W,transparent:!0,alphaTest:.25,roughness:.35,metalness:.22,side:we})},F=[["圖",-14.5],["書",0],["館",14.5]];for(const[U,O]of F){const z=C(U);for(const W of[-1,1]){const G=new P(new Wt(4.4,4.4),z);G.position.set(O,r+3.45,W*(o*.5-.55)),t.add(G);const k=new P(new B(.24,2.5,.24),e.steelRailing);k.position.set(O,r+1.4,W*(o*.5-.85)),t.add(k)}}}function Eg(i,t,e,n){Ge(t,45+.6,24+.6,e,16);const x=document.createElement("canvas");x.width=512,x.height=256;const m=x.getContext("2d");m.fillStyle="#c5c3bc",m.fillRect(0,0,512,256);for(let _t=0;_t<4500;_t++){const T=175+_t*53%34;m.fillStyle=`rgba(${T},${T-1},${T-5},0.28)`,m.fillRect(_t*197%512,_t*89%256,2,2)}m.strokeStyle="rgba(72,70,66,0.52)",m.lineWidth=2;for(let _t=0;_t<=512;_t+=64)m.beginPath(),m.moveTo(_t,0),m.lineTo(_t,256),m.stroke();for(let _t=0;_t<=256;_t+=32)m.beginPath(),m.moveTo(0,_t),m.lineTo(512,_t),m.stroke();const g=new _e(x);g.wrapS=g.wrapT=Pn,g.colorSpace=te,g.anisotropy=n,g.repeat.set(3,1);const p=new dt({map:g,roughness:.78,metalness:.04}),y=_t=>{const T=document.createElement("canvas");T.width=256,T.height=128;const H=T.getContext("2d"),N=H.createLinearGradient(0,0,0,128);_t?(N.addColorStop(0,"#cfd8dc"),N.addColorStop(.5,"#dde4e6"),N.addColorStop(1,"#c2cdd2")):(N.addColorStop(0,"#3e5361"),N.addColorStop(.5,"#587180"),N.addColorStop(1,"#314450")),H.fillStyle=N,H.fillRect(0,0,256,128),_t||(H.fillStyle="rgba(205,225,238,0.18)",H.beginPath(),H.moveTo(20,128),H.lineTo(95,0),H.lineTo(135,0),H.lineTo(60,128),H.fill()),H.strokeStyle="#e8ecee",H.lineWidth=6,H.strokeRect(3,3,250,122),H.lineWidth=4;for(let $=1;$<4;$++)H.beginPath(),H.moveTo($*256/4,0),H.lineTo($*256/4,128),H.stroke();for(let $=1;$<3;$++)H.beginPath(),H.moveTo(0,$*128/3),H.lineTo(256,$*128/3),H.stroke();const X=new _e(T);return X.colorSpace=te,X.anisotropy=n,X},S=new dt({map:y(!1),roughness:.22,metalness:.35}),M=new dt({map:y(!0),roughness:.38,metalness:.12}),_=document.createElement("canvas");_.width=512,_.height=512;const b=_.getContext("2d");b.fillStyle="#aeb6b9",b.fillRect(0,0,512,512);const E=512/8,R=512/11;let w=97;const v=()=>(w=w*16807%2147483647,(w-1)/2147483646);for(let _t=0;_t<11;_t++){const T=_t*R;b.fillStyle="#c9cdcc",b.fillRect(0,T,512,R*.26),b.fillStyle="#9ea5a6",b.fillRect(0,T+R*.22,512,2);for(let H=0;H<8;H++){const N=H*E,X=T+R*.26,$=R*.72,lt=v(),pt=b.createLinearGradient(0,X,0,X+$);lt>.65?(pt.addColorStop(0,"#6e838c"),pt.addColorStop(.55,"#8fa3ab"),pt.addColorStop(1,"#5d7179")):lt>.25?(pt.addColorStop(0,"#5a6f78"),pt.addColorStop(.55,"#7c9099"),pt.addColorStop(1,"#4d616a")):(pt.addColorStop(0,"#4f626a"),pt.addColorStop(.55,"#687b83"),pt.addColorStop(1,"#43545c")),b.fillStyle=pt,b.fillRect(N+3,X,E-6,$),lt>.74&&(b.fillStyle="rgba(225,232,232,0.42)",b.fillRect(N+5,X+$*.1,E-10,$*.48)),b.strokeStyle="rgba(225,230,232,0.72)",b.lineWidth=1.6,b.beginPath(),b.moveTo(N+E*.33,X),b.lineTo(N+E*.33,X+$),b.moveTo(N+E*.67,X),b.lineTo(N+E*.67,X+$),b.moveTo(N+3,X+$*.72),b.lineTo(N+E-3,X+$*.72),b.stroke()}}const C=new _e(_);C.colorSpace=te,C.anisotropy=n;const F=new Wn({map:C,roughness:.14,metalness:.56,clearcoat:.95,clearcoatRoughness:.05,envMapIntensity:2.15}),U=new dt({color:9349537,roughness:.8,metalness:.04,envMapIntensity:.34}),O=new dt({color:8099470,roughness:.78,metalness:.05,envMapIntensity:.36}),z=new P(new B(45,9.2,24),p);z.position.set(0,9.2*.5,0),z.castShadow=!0,z.receiveShadow=!0,t.add(z);const W=new P(new B(45+.5,.32,24+.5),e.whiteCornice);W.position.set(0,9.2+.14,0),t.add(W);const G=-8.6,k=11.4,q=24*.5,j=Ki("./textures/hotel_lobby_int.jpg",n),ut=new dt({map:j,emissive:4991754,emissiveMap:j,emissiveIntensity:.52,roughness:.36,metalness:.14}),Mt=new P(new Wt(k-.6,3.85),ut);Mt.position.set(G,1.92,q+.08),t.add(Mt);const Et=new dt({color:11843772,roughness:.28,metalness:.78,envMapIntensity:1.5}),J=new Wn({color:1845296,transparent:!0,opacity:.22,roughness:.08,metalness:.52,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:2.2}),ft=new P(new Wt(k-.8,3.65),J);ft.position.set(G,1.92,q+.16),t.add(ft);for(const _t of[-5.5,5.5]){const T=new P(new B(.32,3.85,.5),Et);T.position.set(G+_t,1.92,q+.12),t.add(T)}const ht=new P(new B(k+1.4,.42,3.1),e.darkRoofMetal);ht.position.set(G,4.12,q+1.45),ht.castShadow=!0,ht.receiveShadow=!0,t.add(ht);const ot=new P(new Wt(k-.4,.32).rotateX(Math.PI/2),new wn({color:16766354}));ot.position.set(G,3.88,q+1.3),t.add(ot);const yt=new P(new Wt(k-.6,2.5),S);yt.position.set(G,6.05,q+.14),t.add(yt);const Pt=An("酒店实训大楼","#b92026",null,130,10.2,1.95,n);Pt.position.set(G,8.15,q+.28),t.add(Pt);for(let _t=0;_t<4;_t++){const T=.8+_t*5.6,H=new P(new Wt(4.9,2.9),_t===1||_t===2?M:S);H.position.set(T,2.05,q+.12);const N=new P(new Wt(4.9,2.6),S);N.position.set(T,6.05,q+.12),t.add(H,N)}const Tt=new P(new Wt(3.2,2.6),S);Tt.position.set(-16.8,6.05,q+.12),t.add(Tt);for(const _t of[-14.7,-2.5,3.6,9.2,14.8,20.6]){const T=new P(new B(.46,10.049999999999999,.58),p);T.position.set(_t,(9.2+.85)*.5,q+.24),T.castShadow=!0,t.add(T);const H=new P(new B(.62,.22,.72),e.whiteCornice);H.position.set(_t,9.2+.85,q+.24),t.add(H)}const zt=4.6,et=new P(new B(45+1.2,3.6,zt),e.plazaGranite);et.position.set(0,-1.78,q+zt*.5),et.receiveShadow=!0,t.add(et);const st=9;for(let _t=0;_t<st;_t++){const T=-.18-_t*.24,H=q+zt+.25+_t*.48,N=new P(new B(45+1.2,2.8,.52),e.curbStone);N.position.set(0,T-1.32,H),N.receiveShadow=!0,t.add(N)}const L=new pe;L.position.set(3.2,-1.15,q+zt+2.25),L.rotation.x=.44;const Lt=new P(new B(2.6,.72,4.9),p),nt=new P(new B(2.1,.48,4.4),e.hedgeBurgundy);nt.position.y=.34,L.add(Lt,nt),t.add(L);for(const _t of[-45*.5-.55,45*.5+.55]){const T=new P(new B(.6,2.2,5.2),p);T.position.set(_t,-1.1,q+zt+2.4),t.add(T)}const gt=new P(new B(32.8,35.53,18.4),[p,U,e.concreteRoof,e.concreteRoof,F,F]);gt.position.set(-1.2,9.2+35.53*.5,-1),gt.castShadow=!0,gt.receiveShadow=!0,t.add(gt);const at=-1+18.4*.5,At=-1-18.4*.5;for(let _t=0;_t<=8;_t++){const T=-17.599999999999998+32.8*_t/8,H=new P(new B(.42,35.53,.44),e.whiteCornice);H.position.set(T,9.2+35.53*.5,at+.16),H.castShadow=!0;const N=H.clone();N.position.z=At-.16,t.add(H,N)}for(let _t=1;_t<=11;_t++){const T=9.2+_t*3.23-.12,H=new P(new B(32.8+.3,.32,.34),e.whiteCornice);H.position.set(-1.2,T,at+.12),t.add(H)}const vt=-1.2-32.8*.5-2.2,I=new P(new B(4.6,35.53+.85,18.4+.8),U);I.position.set(vt,9.2+(35.53+.85)*.5,-1),I.castShadow=!0,I.receiveShadow=!0,t.add(I);for(let _t=0;_t<3;_t++){const T=4.9+_t*.42,H=18.4+1.1+_t*.42,N=new P(new B(T,.32,H),O);N.position.set(vt-_t*.15,9.2+35.53+.15+_t*.42,-1),t.add(N)}const A=9.2+35.53,Y=2.95,it=at+1.05,ct=32.8+4.8,rt=-1.2-1.4,Dt=new P(new B(ct+1.2,.42,3.6),e.coolGreyWall);Dt.position.set(rt,A+Y+.12,at+.4),Dt.castShadow=!0,t.add(Dt);const wt=new B(ct,.22,.22),bt=new P(wt,e.steelRailing);bt.position.set(rt,A+.18,it);const Kt=bt.clone();Kt.position.y=A+Y-.18,t.add(bt,Kt);const mt=10,It=ct/mt,Gt=Math.hypot(It,Y-.35),Bt=Math.atan2(Y-.35,It);for(let _t=0;_t<=mt;_t++){const T=rt-ct*.5+_t*It,H=new P(new B(.18,Y,.18),e.steelRailing);if(H.position.set(T,A+Y*.5,it),t.add(H),_t<mt){const N=new P(new B(Gt,.15,.15),e.steelRailing);N.position.set(T+It*.5,A+Y*.5,it),N.rotation.z=_t%2===0?Bt:-Bt,t.add(N)}}for(const _t of[A+Y+1.3,A+Y+3.1]){const T=new P(new B(26.5,.12,.12),e.steelRailing);T.position.set(-1.2+2.6,_t,it-.18),t.add(T)}for(const _t of[-9,-2,5,12]){const T=new P(new B(.14,3.6,.14),e.steelRailing);T.position.set(-1.2+_t,A+Y+1.8,it-.22),t.add(T)}const Ut=new dt({map:Ki("./textures/hotel_emblem_red.png",n),transparent:!0,alphaTest:.35,roughness:.32,metalness:.14,side:we}),Jt=new P(new Do(2.35,36),Ut);Jt.position.set(-1.2-13,A+Y+2.85,it+.18),t.add(Jt);const Xt=wg(26.5,4.4,n);Xt.position.set(-1.2+3,A+Y+2.65,it+.2),t.add(Xt),an(t,-1.2+8,A,-3,9.5,3.8,7.2,e.coolGreyWall,e.concreteRoof)}function Ag(i,t,e,n){const{w:s,d:o,height:r}=i;Ge(t,s+14,o+16,e,6);const a=new P(new B(s,r,o),[e.coralEndWall,e.coralEndWall,e.concreteRoof,e.concreteRoof,e.teachingFacade,e.teachingFacade]);if(a.position.y=r*.5,a.castShadow=!0,a.receiveShadow=!0,t.add(a),vi(t,s,o,r,e,1,.65,e.whiteCornice),zc(t,0,r+.1,-1,s-2,o-2,2.6,18,e.whiteCornice),i.extra?.wallSign){const x=An(i.extra.wallSign,"#b91f24",null,112,18,4.2,n);x.position.set(0,r+4.1,o*.5-.5),t.add(x)}const c=26,l=13.5,h=new jt(c,c,l,28,1,!1,-.78,1.56),u=new P(h,e.glassCurtain);u.position.set(3,l*.5,o*.5-14),u.castShadow=!0,u.receiveShadow=!0,t.add(u);for(const x of[.3,4.6,9,l+.1]){const m=new jt(c+.85,c+.85,.9,28,1,!0,-.82,1.64),g=new P(m,e.whiteCornice);g.position.set(3,x,o*.5-14),g.material=e.whiteCornice.clone(),g.material.side=we,g.castShadow=!0,t.add(g)}const d=new P(new jt(c+.6,c+.6,.6,28,1,!1,-.8,1.6),e.concreteRoof);d.position.set(3,l+.25,o*.5-14),t.add(d);const f=new P(new B(10,9.5,o+4),e.coolGreyWall);f.position.set(s*.5+5.2,4.75,2),f.castShadow=!0,f.receiveShadow=!0,t.add(f)}function Rg(i,t,e,n,s,o){const{w:r,d:a,height:c}=i;Ge(t,r,a,e,6);const l=new P(new B(r,c,a),[e.coolGreyWall,e.maroonTile,e.concreteRoof,e.concreteRoof,e.teachingFacade,e.teachingFacade]);l.position.y=c*.5,l.castShadow=!0,l.receiveShadow=!0,t.add(l);for(let d=1;d<=4;d++){const f=new P(new B(.45,.62,a+.5),e.whiteCornice);f.position.set(-r*.5-.12,d*3.75,0),t.add(f)}const h=new P(new B(.5,.72,a*.92),e.whiteCornice);h.position.set(-r*.5-.16,c*.72,0),h.rotation.x=.24,t.add(h);for(let d=0;d<6;d++){const f=-r*.5+4.8+d*((r-9.6)/5),x=new P(new B(1.15,c-.6,2),e.coolGreyWall);if(x.position.set(f,c*.5,a*.5+.75),x.castShadow=!0,t.add(x),d%2===0||d===5){const m=new P(new B(2,c-1.2,.5),e.bronzeLouver);m.position.set(f+1,c*.5,a*.5+1.5),m.castShadow=!0,t.add(m)}}const u=new P(new B(3.4,c+1.4,3.6),e.bronzeLouver);if(u.position.set(r*.5-1.5,(c+1.4)*.5,a*.5-1.5),t.add(u),vi(t,r,a,c,e,1,.6,e.coolGreyWall),zc(t,r*.22,c,0,r*.34,a*.7,2.2,6,e.whiteCornice),an(t,r*.28,c,-3,6.2,3.8,5.2,e.coolGreyWall,e.concreteRoof),i.extra?.gableSign){const d=An(i.extra.gableSign,"#1f2328",null,96,3.4,11.2,o,!0);d.position.set(r*.5+.14,c*.55,-2),d.rotation.y=Math.PI/2,t.add(d);const f=xg("修己明志 精艺济用",1.15,11.5,o);f.position.set(r*.5+.18,c*.45,a*.42),f.rotation.y=Math.PI/2,t.add(f)}if(i.solar){const d=new V,f=Math.floor((r-14)/5.5);for(let x=0;x<f;x++)d.set(-r*.38+x*5.5,c+.1,-a*.18).applyMatrix4(s),n.push({x:d.x,y:d.y,z:d.z,rotY:Ls(i.rotDeg)})}}function pr(i,t,e,n,s,o,r="warm"){const{w:a,d:c,height:l}=i;Ge(t,a,c,e,6.5);const h=r==="blue"?e.dormBlueFacade:r==="east"?e.dormEastFacade:e.dormFacade,u=r==="blue"?e.coolGreyWall:r==="east"?e.maroonTile:e.coralEndWall,d=new P(new B(a,l,c),[u,u,e.concreteRoof,e.concreteRoof,h,h]);d.position.y=l*.5,d.castShadow=!0,d.receiveShadow=!0,t.add(d);const f=new P(new B(7.2,.34,2.2),e.whiteCornice);f.position.set(0,3.35,c*.5+1.05),f.castShadow=!0;const x=new P(new B(4.8,2.8,.25),e.glassCurtain);x.position.set(0,1.5,c*.5+.08);const m=new P(new B(6.8,.32,1.8),e.curbStone);m.position.set(0,.16,c*.5+.9),t.add(f,x,m);const g=new V,p=Ls(i.rotDeg),y=6,S=a/y,M=l/i.floors;for(let _=1;_<i.floors;_++){const b=_*M+1.05;for(let E=0;E<y;E++){if((_+E)%2===0&&E>0&&E<y-1)continue;const R=-a*.5+(E+.18)*S;g.set(R,b,c*.5+.32).applyMatrix4(o),s.push({x:g.x,y:g.y,z:g.z,rotY:p}),g.set(R,b,-c*.5-.32).applyMatrix4(o),s.push({x:g.x,y:g.y,z:g.z,rotY:p+Math.PI})}}if(an(t,-a*.28,l,-c*.2,5.2,3.4,5,e.coolGreyWall,e.concreteRoof),an(t,a*.28,l,-c*.2,5.2,3.4,5,e.coolGreyWall,e.concreteRoof),vi(t,a,c,l,e,.9,.55,e.coolGreyWall),i.solar){const _=new V,b=Math.floor((a-10)/5.2);for(let E=0;E<2;E++)for(let R=0;R<b;R++){const w=-a*.5+7+R*5.2,v=-c*.2+E*6.5+2.5;_.set(w,l+.1,v).applyMatrix4(o),n.push({x:_.x,y:_.y,z:_.z,rotY:Ls(i.rotDeg)})}}}function Hl(i,t,e,n=!0){const r=document.createElement("canvas");r.width=512,r.height=256;const a=r.getContext("2d"),c=a.createLinearGradient(0,0,0,256);if(c.addColorStop(0,"#3a556e"),c.addColorStop(.45,"#1e2c3a"),c.addColorStop(1,"#121922"),a.fillStyle=c,a.fillRect(0,0,512,256),n){a.strokeStyle="rgba(232, 240, 248, 0.50)",a.lineWidth=4;for(let h=0;h<6;h++){const u=36+h*91.42857142857143;a.beginPath(),a.moveTo(u-18,12),a.lineTo(u+24,92),a.stroke()}a.fillStyle="rgba(195, 204, 212, 0.16)",a.fillRect(0,256*.72,512,256*.28)}a.strokeStyle="#e8ecef",a.lineWidth=5;for(let h=0;h<=i;h++){const u=h*512/i;a.beginPath(),a.moveTo(u,0),a.lineTo(u,256),a.stroke()}for(let h=0;h<=t;h++){const u=h*256/t;a.beginPath(),a.moveTo(0,u),a.lineTo(512,u),a.stroke()}const l=new _e(r);return l.colorSpace=te,l.anisotropy=e,l}function Cg(i,t,e,n){const{w:s,d:o}=i,r=o*.5;Ge(t,s,o,e,10);const a=new dt({color:4936025,roughness:.84,metalness:.05,envMapIntensity:.3}),c=new dt({color:14278114,roughness:.74,metalness:.03,envMapIntensity:.32}),l=new dt({color:12765132,roughness:.76,metalness:.04,envMapIntensity:.3}),h=new dt({color:2501942,roughness:.86,metalness:.08,envMapIntensity:.25}),u=new dt({color:3488578,roughness:.62,metalness:.35,envMapIntensity:.65}),d=new dt({color:11148584,roughness:.42,metalness:.14,envMapIntensity:.48}),f=new dt({color:9055288,roughness:.78,metalness:0,side:we,envMapIntensity:.25}),x=new dt({color:14212836,roughness:.3,metalness:.72,envMapIntensity:1.35}),m=new Wn({map:Hl(6,3,n,!0),roughness:.12,metalness:.48,clearcoat:.92,clearcoatRoughness:.06,envMapIntensity:1.85}),g=new Wn({map:Hl(7,2,n,!0),roughness:.1,metalness:.52,clearcoat:.95,clearcoatRoughness:.05,envMapIntensity:1.95}),p=new Wn({color:1780539,roughness:.1,metalness:.7,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:2.05}),y=(Ct,Rt,Yt,ie,se,ne=1.15)=>{const de=Yt-Ct,Se=ie-Rt,Vt=Math.hypot(de,Se),ge=new pe;ge.position.set((Ct+Yt)*.5,se,(Rt+ie)*.5),ge.rotation.y=Math.atan2(de,Se)-Math.PI/2;const Te=new P(new B(Vt,.08,.08),x);Te.position.y=ne;const be=new P(new B(Vt,.06,.06),x);be.position.y=.12,ge.add(Te,be);const ze=Math.max(2,Math.floor(Vt/.34));for(let Be=0;Be<=ze;Be++){const We=-Vt*.5+Vt*Be/ze,nn=Be===0||Be===ze||Be%7===0,ii=new P(new B(nn?.07:.03,nn?ne:ne-.12,nn?.07:.03),x);ii.position.set(We,nn?ne*.5:.12+(ne-.12)*.5,0),ge.add(ii)}t.add(ge)},S=14.9,M=new P(new B(s,S,o-8.5),[e.maroonTile,c,e.concreteRoof,e.concreteRoof,h,c]);M.position.set(0,S*.5,-4.25),M.castShadow=!0,M.receiveShadow=!0,t.add(M);for(let Ct=0;Ct<2;Ct++)for(let Rt=0;Rt<8;Rt++){const Yt=-24+Rt*6.8,ie=new P(new B(2.6,2.2,.2),p);ie.position.set(Yt,6.2+Ct*4.2,-o*.5-.08),t.add(ie)}const _=e.curbStone;for(let Ct=0;Ct<3;Ct++){const Rt=new P(new B(66,.12,1.35-Ct*.36),_);Rt.position.set(0,.14+Ct*.11,r+.55-Ct*.18),Rt.receiveShadow=!0,t.add(Rt)}const b=.42,E=new P(new B(70,.24,11.2),e.asphaltRoad);E.position.set(0,.01,r+5.6),E.receiveShadow=!0,t.add(E);const R=[[-33,r-5.2],[-26.2,r-2.6],[-19.5,r-1],[-12.8,r-.2],[-6,r]];for(let Ct=0;Ct<R.length-1;Ct++){const[Rt,Yt]=R[Ct],[ie,se]=R[Ct+1],ne=(Rt+ie)*.5,de=(Yt+se)*.5,Se=ie-Rt,Vt=se-Yt,ge=Math.hypot(Se,Vt)+.22,Te=-Math.atan2(Vt,Se),be=new pe;be.position.set(ne,0,de),be.rotation.y=Te;const ze=9+(r-de),Be=new P(new B(ge,10.2,ze),l);Be.position.set(0,5.1,-ze*.5-.15),Be.castShadow=!0,Be.receiveShadow=!0,be.add(Be);const We=new P(new Wt(ge-.45,4.15),m);We.position.set(0,b+2.08,.04);const nn=new P(new Wt(ge-.45,4.25),m);nn.position.set(0,7.22,.04),be.add(We,nn);const ii=new P(new B(ge+.1,.65,.36),l);ii.position.set(0,4.8,.08);const ls=new P(new B(ge+.1,1.05,.46),l);ls.position.set(0,9.95,.12),ls.castShadow=!0,be.add(ii,ls);const yi=new P(new B(.68,14.9,.62),l);yi.position.set(-ge*.5+.25,7.45,.12),yi.castShadow=!0,yi.receiveShadow=!0,be.add(yi);const cs=new P(new B(ge+.4,.72,ze+1.4),[l,l,e.concreteRoof,h,c,l]);cs.position.set(0,14.95,-ze*.5+.55),cs.castShadow=!0;const zs=new P(new B(ge+.45,.26,.24),u);if(zs.position.set(0,15.32,1.15),be.add(cs,zs),Ct===1){const D=new pe;D.position.set(-1.1,b,.12);for(const Q of[-1.25,1.25]){const tt=new P(new B(.28,3.05,.34),d);tt.position.set(Q,1.52,0),D.add(tt)}const Z=new P(new B(2.78,.28,.34),d);Z.position.set(0,3.05,0),D.add(Z),be.add(D)}t.add(be),y(Rt,Yt+.16,ie,se+.16,10.48,1.12)}for(const[Ct,Rt]of[[-22.2,r+2.3],[-17.8,r+2.8]]){const Yt=new pe;Yt.position.set(Ct,.04,Rt);const ie=new P(new jt(.05,.06,2.55,8),u);ie.position.y=1.28;const se=new P(new Os(2.05,.62,8),f);se.position.y=2.65,se.castShadow=!0;const ne=new P(new B(1.05,.08,1.05),u);ne.position.y=.78;const de=new P(new jt(.06,.24,.76,8),u);de.position.y=.38,Yt.add(ie,se,ne,de),t.add(Yt)}const w=14,v=1,C=2.8,F=r+C,U=new P(new B(w,10.55,C+1.2),a);U.position.set(v,10.55*.5,r+C*.5-.6),U.castShadow=!0,U.receiveShadow=!0,t.add(U);const O=new P(new B(w+.2,.28,C+1.4),u);O.position.set(v,10.58,r+C*.5-.55),t.add(O),y(-5.8,F-.1,7.8,F-.1,10.7,1.12),y(7.8,r+.1,7.8,F-.1,10.7,1.12);const z=new P(new Wt(w-.9,4.15),g);z.position.set(v,b+2.08,F+.04);const W=new P(new Wt(C-.55,4.15),m);W.rotation.y=Math.PI/2,W.position.set(v+w*.5+.04,b+2.08,r+C*.5);const G=new P(new Wt(w-.9,3.85),g);G.position.set(v,8.15,F+.04);const k=new P(new Wt(C-.55,3.85),m);k.rotation.y=Math.PI/2,k.position.set(v+w*.5+.04,8.15,r+C*.5),t.add(z,W,G,k);const q=new P(new B(w+.3,.18,.55),u);q.position.set(v,4.58,F+.25),q.castShadow=!0,t.add(q);const j=Ki("./textures/canteen_sign.png",n),ut=new dt({map:j,transparent:!0,alphaTest:.18,roughness:.35,emissive:2237996,emissiveMap:j,emissiveIntensity:.35}),Mt=new P(new Wt(6.8,1.48),ut);Mt.position.set(v-.2,5.42,F+.12),t.add(Mt);const Et=v-.5,J=4.55,ft=3.55,ht=new P(new Wt(J-.85,ft-.4),new dt({color:987670,emissive:2891024,emissiveIntensity:.45,roughness:.85}));ht.position.set(Et,b+(ft-.4)*.5,F+.1);const ot=new P(new B(.46,ft,.65),d);ot.position.set(Et-J*.5+.23,b+ft*.5,F+.28);const yt=ot.clone();yt.position.x=Et+J*.5-.23;const Pt=new P(new B(J,.46,.65),d);Pt.position.set(Et,b+ft-.23,F+.28),ot.castShadow=yt.castShadow=Pt.castShadow=!0;for(const Ct of[-1.42,-1.26,-.18,.18,1.26,1.42]){const Rt=new P(new B(.05,ft-.48,.06),d);Rt.position.set(Et+Ct,b+(ft-.48)*.5,F+.22),t.add(Rt)}t.add(ht,ot,yt,Pt);const Tt=new P(new B(w+.4,.72,11.2),[l,l,e.concreteRoof,h,c,l]);Tt.position.set(v,14.95,r-4.2),Tt.castShadow=!0;const zt=new P(new B(w+.45,.26,.24),u);zt.position.set(v,15.32,r+1.35);const et=new P(new B(.68,4.5,.62),l);et.position.set(v-6.8,12.6,r+.15);const st=et.clone();st.position.x=v+6.8,t.add(Tt,zt,et,st);const L=25,Lt=20.5,nt=r,gt=13.6,at=4.35,At=3.35,vt=4.65,I=gt-at*.5-8,A=new P(new B(I,vt,9),a);A.position.set(8+I*.5,vt*.5,nt-4.5),A.castShadow=!0,A.receiveShadow=!0;const Y=gt+at*.5,it=33-Y,ct=new P(new B(it,vt,9),a);ct.position.set(Y+it*.5,vt*.5,nt-4.5),ct.castShadow=!0,ct.receiveShadow=!0;const rt=vt-(b+At),Dt=new P(new B(at+.1,rt,9),a);Dt.position.set(gt,b+At+rt*.5,nt-4.5),Dt.castShadow=!0,Dt.receiveShadow=!0,t.add(A,ct,Dt);const wt=5.4,bt=new P(new B(at+.6,At+.5,.35),new dt({color:1974824,roughness:.9}));bt.position.set(gt,b+At*.5,nt-wt);const Kt=new P(new B(at+.2,.2,wt),h);Kt.position.set(gt,b-.08,nt-wt*.5);const mt=new P(new B(at+.2,.2,wt),h);mt.position.set(gt,b+At+.05,nt-wt*.5);const It=new P(new Wt(1.8,.24).rotateX(Math.PI/2),new wn({color:16774100}));It.position.set(gt,b+At-.06,nt-2.6),t.add(bt,Kt,mt,It);const Gt=new dt({color:10133670,roughness:.8});for(let Ct=0;Ct<8;Ct++){const Rt=new P(new B(at-.9,.24,.38),Gt);Rt.position.set(gt,b+.18+Ct*.26,nt-1.55-Ct*.36),t.add(Rt)}const Bt=new P(new B(.06,.06,3.3),x);Bt.position.set(gt-1.65,b+1.9,nt-2.8),Bt.rotation.x=.62;const Ut=Bt.clone();Ut.position.x=gt+1.65,t.add(Bt,Ut);for(const Ct of[-at*.5+.14,at*.5-.14]){const Rt=new P(new B(.28,At,.34),u);Rt.position.set(gt+Ct,b+At*.5,nt+.06),t.add(Rt)}const Jt=new P(new B(at,.24,.34),u);Jt.position.set(gt,b+At-.1,nt+.06),t.add(Jt);for(const Ct of[-1.85,-1.72,-1.59,-.58,-.44,.85,.98,1.8]){const Rt=new P(new B(.045,At-.24,.055),u);Rt.position.set(gt+Ct,b+(At-.24)*.5,nt+.04),t.add(Rt)}const Xt=new P(new B(5.1,.12,1.65),u);Xt.position.set(gt,b+At+.16,nt+.85),Xt.castShadow=!0,t.add(Xt);for(const Ct of[-2,-.7,.7,2]){const Rt=new P(new B(.06,.1,1.55),u);Rt.position.set(gt+Ct,b+At+.08,nt+.82),t.add(Rt)}const _t=new B(3.8,.36,1.38),T=new P(_t,e.concreteFlat);T.position.set(gt+4.3,.12,nt+.65),T.rotation.z=-.095,T.receiveShadow=!0;const H=new P(new jt(.075,.075,.92,10),x);H.position.set(gt+2.25,.54,nt+1.32),t.add(T,H);for(const Ct of[24.8,29.2]){const Rt=new P(new B(1.82,3.05,.24),u);Rt.position.set(Ct,b+1.98,nt+.02);const Yt=new P(new Wt(1.56,2.82),p);Yt.position.set(Ct,b+1.98,nt+.15);const ie=new P(new B(1.6,.08,.08),c);ie.position.set(Ct,b+1.98,nt+.17),t.add(Rt,Yt,ie)}const N=8.35,X=new P(new B(L,N,9),[e.maroonTile,c,h,a,c,c]);X.position.set(Lt,vt+N*.5,nt-4.5),X.castShadow=!0,X.receiveShadow=!0,t.add(X);const $=new P(new B(L,2.1,4),h);$.position.set(Lt,14,nt-7),t.add($);for(let Ct=0;Ct<2;Ct++){const Rt=Ct===0?7.05:10.85;for(let Yt=0;Yt<6;Yt++){const ie=10.8+Yt*3.85,se=new pe;se.position.set(ie,Rt,nt+.02);const ne=new P(new Wt(1.52,2.48),p);ne.position.z=.03;const de=new P(new B(1.54,.07,.06),c);de.position.set(0,-.05,.05);for(const Se of[-.79,.79]){const Vt=new P(new B(.08,2.58,.1),l);Vt.position.set(Se,0,.04),se.add(Vt)}if(se.add(ne,de),Ct===1&&Yt===3){const Se=new P(new B(1.42,.95,.06),p);Se.position.set(0,-.58,.22),Se.rotation.x=-.35,se.add(Se)}t.add(se)}}const lt=[8.4,20.5,32.5];for(const Ct of lt){const Rt=new P(new B(.85,2.25,.75),c);Rt.position.set(Ct,13.95,nt-.35),Rt.castShadow=!0,t.add(Rt)}const pt=new P(new B(L+.5,.72,10.6),[e.maroonTile,l,e.concreteRoof,h,c,l]);pt.position.set(Lt,14.95,nt-4),pt.castShadow=!0;const $t=new P(new B(L+.55,.26,.26),u);$t.position.set(Lt,15.32,nt+1.35),t.add(pt,$t)}function Pg(i,t,e){const{w:n,d:s,height:o}=i;Ge(t,n,s,e,5.5);const r=new P(new B(n,o*.7,s),e.concreteFlat);r.position.y=o*.35,r.castShadow=!0,r.receiveShadow=!0,t.add(r);const a=new Io;a.moveTo(-s*.5-.8,0),a.lineTo(0,o*.34),a.lineTo(s*.5+.8,0),a.closePath();const c=new Ps(a,{depth:n+1,bevelEnabled:!1});c.rotateY(Math.PI/2),c.translate(-(n+1)*.5,o*.68,0);const l=new P(c,e.blueMetalRoof);l.castShadow=!0,l.receiveShadow=!0,t.add(l)}function Dg(i,t,e){const{w:n,d:s,height:o}=i;Ge(t,n+1.2,s+1.2,e,5.5);const r=8;for(let M=0;M<r;M++){const _=n/r,b=.75+M*.52,E=new P(new B(_+.2,b,s-2),e.retainingWall);E.position.set(-n*.5+(M+.5)*_,b*.5,0),E.castShadow=!0,E.receiveShadow=!0,t.add(E)}const a=42,c=1.65,l=new P(new B(n+2.5,c,a),e.concreteFlat);l.position.set(-1.5,c*.5,0),l.castShadow=!0,l.receiveShadow=!0,t.add(l);const h=new P(new B(1.1,.22,a-.8),e.pottedPlant);h.position.set(-n*.5-2.2,c+.08,0),t.add(h);for(let M=-a*.44;M<=a*.44;M+=3){const _=new P(new jt(.32,.24,.46,8),e.graniteMonument);_.position.set(-n*.5-2.2,c+.24,M);const b=new P(new ya(.45,0),e.pottedPlant);b.scale.set(.9,1.15,.9),b.position.set(-n*.5-2.2,c+.72,M),t.add(_,b)}const u=1.1,d=new P(new B(.08,.08,s-2),e.blackIronFence);d.position.set(-n*.5-.3,c+u,0);const f=d.clone();f.position.y=c+.16,t.add(d,f);for(let M=-s*.48;M<=s*.48;M+=1.9){const _=new P(new B(.06,u,.06),e.blackIronFence);_.position.set(-n*.5-.3,c+u*.5,M),t.add(_)}const x=new P(new B(.85,o-.8,s),e.coolGreyWall);x.position.set(n*.5-.4,(o-.8)*.5,0),x.castShadow=!0,t.add(x);const m=o+.2,g=n+5.8,p=new P(new B(g,.22,s+2),e.trussGrey);p.position.set(-1.5,m+.65,0),p.rotation.z=.12,p.castShadow=!0,p.receiveShadow=!0,t.add(p);const y=new P(new B(.42,.55,s+1.8),e.steelRailing);y.position.set(-1.5-g*.46,m-.18,0);const S=y.clone();S.position.set(-1.5+g*.46,m+.85,0),t.add(y,S);for(let M=-s*.46;M<=s*.46;M+=8.5){const _=new P(new B(g-.4,.38,.26),e.steelRailing);_.position.set(-1.5,m+.25,M),_.rotation.z=.12,t.add(_);const b=new P(new B(g*.44,.1,.1),e.trussGrey);b.position.set(-1.5-g*.2,m-.25,M),b.rotation.z=.24;const E=b.clone();E.position.set(-1.5+g*.2,m+.18,M),E.rotation.z=-.14,t.add(b,E)}for(const M of[-1,1])for(let _=0;_<4;_++){const b=new P(new B(1.1,.42+_*.38,3.6),e.curbStone);b.position.set(-n*.5-3+_*.85,(.42+_*.38)*.5,M*(a*.5+1.8)),t.add(b)}for(let M=-s*.44;M<=s*.44;M+=18){const _=new P(new jt(.24,.28,o+.8,10),e.whiteCornice);_.position.set(n*.32,(o+.8)*.5,M),_.castShadow=!0;const b=new P(new jt(.2,.24,o-.3,10),e.whiteCornice);b.position.set(-n*.44,(o-.3)*.5,M),b.castShadow=!0,t.add(_,b)}}function Ig(i,t,e,n){const s=t.getHeight(oe.x,oe.z),o=new pe;o.position.set(oe.x,s,oe.z);const r=gg(n),a=new dt({map:r,roughness:.32,metalness:.12}),c=new P(new B(oe.wallW,oe.wallH,oe.wallD),[e.graniteMonument,e.graniteMonument,e.graniteMonument,e.graniteMonument,a,e.graniteMonument]);c.position.y=oe.wallH*.5+.08,c.castShadow=!0,c.receiveShadow=!0,o.add(c);const l=new P(new B(oe.wallW+1.4,.48,2.3),e.graniteMonument);l.position.y=-.2,o.add(l);const h=An("重庆旅游职业学院","#bc1d22",null,112,16.8,3.8,n);h.position.set(0,oe.wallH+1.45,.2),o.add(h);for(let m=-6.5;m<=6.5;m+=2.6){const g=new P(new B(.12,1.55,.12),e.steelRailing);g.position.set(m,oe.wallH+.45,.12),o.add(g)}for(const m of[-1,1]){const g=new P(new B(oe.pierW,oe.pierH,1.55),e.stripedPier);g.position.set(m*(oe.wallW*.5+oe.pierW*.5+.1),oe.pierH*.5,0),g.castShadow=!0,g.receiveShadow=!0;const p=new P(new B(oe.pierW+.18,.18,1.72),e.curbStone);p.position.set(g.position.x,oe.pierH+.08,0),o.add(g,p);const y=g.clone();y.position.x=m*(oe.wallW*.5+oe.pierW+oe.openingW);const S=p.clone();S.position.x=y.position.x,o.add(y,S);const M=m===-1?8.4:6.4,_=m*(oe.wallW*.5+oe.pierW+.3),b=Math.floor(M/.55);for(let G=0;G<b;G++){const k=_+m*(G*.55+.28),q=new P(new B(.06,1.82,.08),e.steelRailing);if(q.position.set(k,.96,.15),o.add(q),G%2===0){const j=new P(new jt(.07,.07,.12,8).rotateX(Math.PI/2),e.blackIronFence);j.position.set(k,.07,.15),o.add(j)}if(G<b-1){const j=new P(new B(.04,1.55,.05),e.steelRailing);j.position.set(k+m*.27,.97,.15),j.rotation.z=.36;const ut=j.clone();ut.rotation.z=-.36,o.add(j,ut)}}const E=new P(new B(M,.1,.18),e.steelRailing);E.position.set(_+m*M*.5,1.88,.15);const R=E.clone();R.position.y=.18,o.add(E,R);const w=m*(oe.wallW*.5+oe.pierW+oe.openingW-1.2),v=new P(new B(.36,1.05,.36),new dt({color:3886435,roughness:.4}));v.position.set(w,.52,-1.6);const C=4.2,F=new B(C,.11,.06);F.translate(-m*C*.5,0,0);const U=new P(F,e.barrierStripe);U.position.set(w,.96,-1.6),m===1&&(U.rotation.z=-.82);const O=new P(new jt(.12,.14,.08,10),new dt({color:m===1?3066993:15158332,emissive:m===1?3066993:15158332,emissiveIntensity:.55}));O.position.set(w,1.09,-1.6),o.add(v,U,O);for(let G=0;G<2;G++){const k=new P(new jt(.14,.16,.72,10),e.curbStone);k.position.set(m*(oe.wallW*.5-1.2-G*3.8),.36,1.75),k.castShadow=!0,o.add(k)}const z=new P(new B(3.6,.42,1.3),e.curbStone);z.position.set(m*(oe.wallW*.5+oe.pierW+oe.openingW+1.8),.21,.4);const W=new P(new B(3.1,.58,.9),e.hedgeBurgundy);W.position.set(z.position.x,.56,.4),W.castShadow=!0,o.add(z,W)}const u=new dt({color:3882306,emissive:16765580,emissiveIntensity:0});e.windowGlowMats.push(u);for(const m of[-6,-2,2,6]){const g=new P(new B(1.6,.08,.18),u);g.position.set(m,.08,.78),o.add(g)}const d=new P(new B(3.2,2.75,2.6),e.coolGreyWall);d.position.set(-oe.wallW*.5-oe.pierW-oe.openingW-2.6,1.38,-2.5),d.castShadow=!0;const f=new P(new B(2.6,1.1,2.7),e.glassCurtain);f.position.set(d.position.x,1.65,d.position.z);const x=new P(new B(3.8,.25,3.2),e.graniteMonument);x.position.set(d.position.x,2.86,d.position.z),o.add(d,f,x),Bc(o,i)}function Bc(i,t){i.updateMatrixWorld(!0);const e=new Map,n=[];i.traverse(o=>{if(!(o instanceof P))return;if(Array.isArray(o.material)){const l=o.material,h=o.geometry;if(h.groups&&h.groups.length>0&&h.index){for(const u of h.groups){const d=l[u.materialIndex??0];if(!d||d.transparent){n.push(o);return}}for(const u of h.groups){const d=l[u.materialIndex??0],f=h.index.array,x=h.attributes.position,m=h.attributes.normal,g=h.attributes.uv;if(!x||!m||!g)continue;const p=u.count,y=new Float32Array(p*3),S=new Float32Array(p*3),M=new Float32Array(p*2);for(let E=0;E<p;E++){const R=f[u.start+E];y[E*3]=x.getX(R),y[E*3+1]=x.getY(R),y[E*3+2]=x.getZ(R),S[E*3]=m.getX(R),S[E*3+1]=m.getY(R),S[E*3+2]=m.getZ(R),M[E*2]=g.getX(R),M[E*2+1]=g.getY(R)}const _=new De;_.setAttribute("position",new Pe(y,3)),_.setAttribute("normal",new Pe(S,3)),_.setAttribute("uv",new Pe(M,2)),_.applyMatrix4(o.matrixWorld);let b=e.get(d);b||(b={geos:[],cast:!1,recv:!1},e.set(d,b)),b.geos.push(_),b.cast=b.cast||o.castShadow,b.recv=b.recv||o.receiveShadow}}else n.push(o);return}const r=o.material;if(r.transparent){n.push(o);return}let a=o.geometry.clone();a.index&&(a=a.toNonIndexed()),a.attributes.normal||a.computeVertexNormals(),a.attributes.uv||a.setAttribute("uv",new Pe(new Float32Array(a.attributes.position.count*2),2));for(const l of Object.keys(a.attributes))l!=="position"&&l!=="normal"&&l!=="uv"&&a.deleteAttribute(l);a.applyMatrix4(o.matrixWorld);let c=e.get(r);c||(c={geos:[],cast:!1,recv:!1},e.set(r,c)),c.geos.push(a),c.cast=c.cast||o.castShadow,c.recv=c.recv||o.receiveShadow});const s=new pe;for(const[o,r]of e){if(r.geos.length===0)continue;const a=Oc(r.geos,!1);if(!a)continue;const c=new P(a,o);c.castShadow=r.cast,c.receiveShadow=r.recv,s.add(c)}for(const o of n){const r=o.clone();r.position.setFromMatrixPosition(o.matrixWorld),r.quaternion.setFromRotationMatrix(o.matrixWorld),r.scale.setFromMatrixScale(o.matrixWorld),s.add(r)}t.add(s)}function Lg(i,t,e,n){const s=[],o=[],r=new pe,a=(l,h=!0)=>{const u=new pe;let d=t.getHeight(l.x,l.z);switch(l.id==="B02"&&(d+=2.2),u.position.set(l.x,d,l.z),u.rotation.y=Ls(l.rotDeg),u.updateMatrixWorld(!0),l.archetype){case"library":Tg(l,u,e,n);break;case"seTower":Eg(l,u,e,n);break;case"auditorium":Ag(l,u,e,n);break;case"teaching":Rg(l,u,e,s,u.matrixWorld,n);break;case"dorm":pr(l,u,e,s,o,u.matrixWorld,"warm");break;case"dormBlue":pr(l,u,e,s,o,u.matrixWorld,"blue");break;case"dormEast":pr(l,u,e,s,o,u.matrixWorld,"east");break;case"blueGym":Cg(l,u,e,n);break;case"blueShed":if(Pg(l,u,e),l.extra?.wallSign){const f=An(l.extra.wallSign,"#f8e6be","#2b558a",102,18,3.6,n);f.position.set(0,l.height*.42,l.d*.5+.25),u.add(f)}break;case"grandstand":Dg(l,u,e);break;case"northTraining":{Ge(u,l.w,l.d,e,5.5);const f=new P(new B(l.w,l.height,l.d),e.academicRedFacade);if(f.position.y=l.height*.5,f.castShadow=!0,f.receiveShadow=!0,u.add(f),vi(u,l.w,l.d,l.height,e,1,.6,e.coolGreyWall),an(u,-l.w*.25,l.height,0,7,3.6,6,e.coolGreyWall,e.concreteRoof),an(u,l.w*.22,l.height,0,7,3.6,6,e.coolGreyWall,e.concreteRoof),l.extra?.wallSign){const x=An(l.extra.wallSign,"#f8e6be","#8f2523",102,13,3.2,n);x.position.set(0,l.height*.65,l.d*.5+.35),u.add(x)}break}case"academicPlain":{Ge(u,l.w,l.d,e,5.5);const f=l.marqueeRed?e.academicRedFacade:e.teachingFacade,x=new P(new B(l.w,l.height,l.d),[l.marqueeRed?e.maroonTile:e.coolGreyWall,l.marqueeRed?e.maroonTile:e.coolGreyWall,e.concreteRoof,e.concreteRoof,f,f]);if(x.position.y=l.height*.5,x.castShadow=!0,x.receiveShadow=!0,u.add(x),vi(u,l.w,l.d,l.height,e,1,.6,e.coolGreyWall),an(u,l.w*.25,l.height,-2,6,3.5,5,e.coolGreyWall,e.concreteRoof),l.extra?.wallSign){const m=An(l.extra.wallSign,"#f8f4e8",l.marqueeRed?"#7f1d1d":"#1e3a5f",104,12,3,n);m.rotation.y=-Math.PI*.5,m.position.set(-l.w*.5-.35,l.height*.8,0);const g=An(l.extra.wallSign,"#f8f4e8",l.marqueeRed?"#7f1d1d":"#1e3a5f",104,12,3,n);g.position.set(0,l.height*.82,l.d*.5+.35),u.add(m,g)}if(l.extra?.hasEastAnnex){const m=new P(new B(l.extra.annexW||12,l.extra.annexH||5,l.extra.annexD||30),e.darkRoofMetal);m.position.set(l.w*.5+8,(l.extra.annexH||5)*.5,6),m.castShadow=!0,u.add(m)}break}case"swCluster":{Ge(u,l.w,l.d,e,6);const f=new P(new B(l.w,l.height,l.d),[e.coolGreyWall,e.coolGreyWall,e.concreteRoof,e.concreteRoof,e.teachingFacade,e.teachingFacade]);f.position.y=l.height*.5,f.castShadow=!0,f.receiveShadow=!0,u.add(f),vi(u,l.w,l.d,l.height,e,.9,.55,e.whiteCornice);break}case"swTurret":{Ge(u,l.w,l.d,e,6.5);const f=new P(new B(l.w*.95,l.height,l.d*.95),[e.coralEndWall,e.coralEndWall,e.concreteRoof,e.concreteRoof,e.maroonTile,e.maroonTile]);f.position.y=l.height*.5,f.castShadow=!0,f.receiveShadow=!0,u.add(f);for(let x=1;x<=3;x++){const m=new P(new B(l.w+.3,.45,l.d+.3),e.whiteCornice);m.position.y=x*l.height/4,u.add(m)}break}case"solarOffCampus":{Ge(u,l.w,l.d,e,8);const f=new P(new B(l.w,l.height,l.d),e.cityDarkFacade);f.position.y=l.height*.5,f.castShadow=!0,f.receiveShadow=!0,u.add(f);const x=new P(new B(l.w-1.2,.35,l.d-1.2),e.solarPanel);x.position.y=l.height+.25,x.receiveShadow=!0,u.add(x),l.extra?.bluePenthouses&&(an(u,l.w*.38,l.height+.3,-l.d*.25,9,4.5,9,e.whiteCornice,e.blueMetalRoof),an(u,l.w*.38,l.height+.3,l.d*.2,9,4.5,9,e.whiteCornice,e.blueMetalRoof));break}case"utilityShed":{Ge(u,l.w,l.d,e,3);const f=new P(new B(l.w,l.height,l.d),e.concreteFlat);f.position.y=l.height*.5,f.castShadow=!0;const x=new P(new B(l.w+.8,.35,l.d+.8),e.blueMetalRoof);if(x.position.y=l.height+.18,u.add(f,x),l.id==="U01c"){const m=An("校医务室","#b91f24","#f4f6f8",96,5.2,1.35,n);m.position.set(-l.w*.5-.14,l.height*.65,0),m.rotation.y=-Math.PI/2,u.add(m)}break}case"cityTower":{Ge(u,l.w,l.d,e,8);const f=new P(new B(l.w,l.height,l.d),e.cityDarkFacade);f.position.y=l.height*.5,f.castShadow=h,f.receiveShadow=!0;const x=new P(new B(l.w-.8,.9,l.d-.8),e.darkRoofMetal);x.position.y=l.height+.25,u.add(f,x);break}case"citySlab":{Ge(u,l.w,l.d,e,8);const f=l.w>=l.d,x=f?e.coralEndWall:e.cityFacade,m=f?e.cityFacade:e.coralEndWall,g=new P(new B(l.w,l.height,l.d),[x,x,e.concreteRoof,e.concreteRoof,m,m]);g.position.y=l.height*.5,g.castShadow=h,g.receiveShadow=!0;const p=new P(new B(l.w-.8,.85,l.d-.8),e.concreteRoof);p.position.y=l.height+.25,u.add(g,p);break}case"cityPodium":{Ge(u,l.w,l.d,e,6);const f=new P(new B(l.w,l.height,l.d),e.cityFacade);f.position.y=l.height*.5,f.castShadow=!1,f.receiveShadow=!0;const x=new P(new B(l.w-1.4,.5,l.d-1.4),e.greenRoof);x.position.y=l.height+.15,u.add(f,x);break}}r.add(u)};for(const l of ei)a(l,!0);for(const l of ng)a(l,!1);const c=[["B20a","B20b"],["B20b","B20c"]];for(const[l,h]of c){const u=ei.find(U=>U.id===l),d=ei.find(U=>U.id===h),f=qe.degToRad(u.rotDeg),x=Math.cos(f),m=Math.sin(f),g=u.x+u.w*.36*x-u.d*.5*m,p=u.z+u.w*.36*m+u.d*.5*x,y=d.x+d.w*.24*x- -d.d*.5*m,S=d.z+d.w*.24*m+-d.d*.5*x,M=(g+y)*.5,_=(p+S)*.5,b=Math.hypot(y-g,S-p)+1.5,E=4.8,R=-Math.atan2(S-p,y-g),w=Math.min(t.getHeight(u.x,u.z),t.getHeight(d.x,d.z)),v=new pe;v.position.set(M,w,_),v.rotation.y=R;for(let U=0;U<3;U++){const O=3.8*(U+1),z=new P(new B(b,.72,E),e.coolGreyWall);z.position.y=O,z.castShadow=!0,z.receiveShadow=!0,v.add(z);for(const W of[-1,1]){for(const G of[.42,.78,1.14]){const k=new P(new B(b,.08,.07),e.whiteCornice);k.position.set(0,O+G,W*(E*.46)),v.add(k)}for(let G=-b*.42;G<=b*.42;G+=3.2){const k=new P(new B(.08,1.18,.08),e.whiteCornice);k.position.set(G,O+.58,W*(E*.46)),v.add(k)}}}const C=new P(new B(b,1.05,E+.4),e.coolGreyWall);C.position.y=14.9,C.castShadow=!0;const F=new P(new B(b+.2,.22,E+.6),e.whiteCornice);F.position.y=15.5,v.add(C,F);for(const U of[-b*.26,b*.26])for(const O of[-1,1]){const z=new P(new B(.88,26,.88),e.coolGreyWall);z.position.set(U,2,O*(E*.45)),z.castShadow=!0,v.add(z)}r.add(v)}for(const l of Ro){const h=t.getHeight(l.x,l.z),u=new pe;u.position.set(l.x,h,l.z),u.rotation.y=Ls(l.rotDeg);for(const g of[-1,1]){const p=new P(new B(1.45,3.6,1.45),e.stripedPier);p.position.set(g*(l.width*.5),1.8,0),p.castShadow=!0;const y=new P(new B(1.65,.18,1.65),e.curbStone);y.position.set(p.position.x,3.68,0),u.add(p,y)}const d=new P(new B(2.6,2.8,2.6),e.coolGreyWall);d.position.set(-l.width*.5-2,1.4,0);const f=new P(new B(2.2,1,2.7),e.glassCurtain);f.position.set(d.position.x,1.68,0);const x=new P(new B(4.4,.1,.06),new dt({color:14235698}));x.position.set(-l.width*.5+2.4,.98,.4);const m=An(l.label,"#f8e6be","#8e2226",110,4.4,1.4,n);m.position.set(0,4,0),u.add(d,f,x,m),r.add(u)}return Ig(i,t,e,n),Bc(r,i),{solarAnchors:s,acAnchors:o}}function aa(i){let t=i>>>0;return()=>(t=t*1664525+1013904223>>>0,t/4294967296)}function Ug(i,t){const n=document.createElement("canvas");n.width=256,n.height=256;const s=n.getContext("2d"),o=aa(t==="camphor"?101:t==="ginkgo"?202:303);s.clearRect(0,0,256,256);const r=t==="camphor"?["#2d4d24","#39612d","#497336","#56803e","#24401d"]:t==="ginkgo"?["#5a7a34","#6d8d3c","#829c46","#4a682c","#8fae4c"]:["#244222","#2f542a","#3d6634","#4d753f","#1c351a"];s.strokeStyle="#3b2e22",s.lineWidth=4;for(let c=0;c<6;c++){const l=-Math.PI/2+(o()-.5)*2.1;s.beginPath(),s.moveTo(256*.5,256*.72),s.lineTo(256*.5+Math.cos(l)*75,256*.72+Math.sin(l)*85),s.stroke()}for(let c=0;c<135;c++){const l=Math.pow(o(),.62)*96,h=o()*Math.PI*2,u=256*.5+Math.cos(h)*l*1.04,d=256*.48+Math.sin(h)*l*.88,f=11+o()*14,x=5+o()*7;s.save(),s.translate(u,d),s.rotate(o()*Math.PI),s.fillStyle=r[Math.floor(o()*r.length)],s.beginPath(),s.ellipse(0,0,f,x,0,0,Math.PI*2),s.fill(),s.restore()}const a=new _e(n);return a.colorSpace=te,a.anisotropy=i,a}function Tn(i){let t=0;const e=i.map(c=>c.index?c.toNonIndexed():c);for(const c of e)t+=c.attributes.position.count;const n=new Float32Array(t*3),s=new Float32Array(t*3),o=new Float32Array(t*2);let r=0;for(const c of e){const l=c.attributes.position.count;n.set(c.attributes.position.array,r*3),s.set(c.attributes.normal.array,r*3),o.set(c.attributes.uv.array,r*2),r+=l}const a=new De;return a.setAttribute("position",new Pe(n,3)),a.setAttribute("normal",new Pe(s,3)),a.setAttribute("uv",new Pe(o,2)),a}function Ng(){const i=[],t=new jt(.16,.34,4.4,6);t.translate(0,2.2,0),i.push(t),[.2,2.2,4.1].forEach((o,r)=>{const a=new jt(.06,.13,2.4,5);a.translate(0,1.2,0),a.rotateZ(.45+r*.08),a.rotateY(o),a.translate(0,3.3+r*.2,0),i.push(a)});const n=[],s=[[0,5.8,0,4.8,4.2,0],[0,5.8,0,4.6,4,1.05],[0,5.8,0,4.7,4.1,2.1],[1.3,5,.8,3.8,3.3,.4],[-1.4,5.1,.6,3.9,3.4,1.8],[.2,5,-1.5,3.8,3.2,2.7],[-.9,4.9,-1.2,3.6,3.1,.9],[1.1,6.2,-.7,3.6,3.1,1.3],[-.8,6.4,.9,3.5,3,2.4],[0,6.8,0,3.8,3.2,.5]];for(const[o,r,a,c,l,h]of s){const u=new Wt(c,l,2,2),d=u.attributes.position;for(let f=0;f<d.count;f++){const x=d.getX(f),m=d.getY(f);d.setZ(f,-(x*x+m*m)*.09)}u.computeVertexNormals(),u.rotateX(-.22+h%.4),u.rotateY(h),u.translate(o,r,a),n.push(u)}return{trunkGeo:Tn(i),crownGeo:Tn(n)}}function mr(i,t){for(const e of ei){const n=qe.degToRad(-e.rotDeg),s=i-e.x,o=t-e.z,r=s*Math.cos(n)-o*Math.sin(n),a=s*Math.sin(n)+o*Math.cos(n);if(Math.abs(r)<e.w*.5+3&&Math.abs(a)<e.d*.5+3)return!0}for(const e of Co){const n=qe.degToRad(-e.rotDeg),s=i-e.x,o=t-e.z,r=s*Math.cos(n)-o*Math.sin(n),a=s*Math.sin(n)+o*Math.cos(n);if(Math.abs(r)<e.w*.5+2.5&&Math.abs(a)<e.d*.5+2.5)return!0}if(i>2&&i<48&&t>72&&t<345||Math.abs(i-36)<15&&Math.abs(t+270)<9||i>-17.5&&i<2.5&&t>-206.5&&t<-199.5||i>98&&i<152&&t>128&&t<204)return!0;for(const e of Fc){const n=qe.degToRad(-e.rotDeg),s=i-e.x,o=t-e.z,r=s*Math.cos(n)-o*Math.sin(n),a=s*Math.sin(n)+o*Math.cos(n);if(e.kind==="oval"){if(r*r/(15.5*15.5)+a*a/(23.5*23.5)<=1)return!0}else if(Math.abs(r)<e.w*.5+1.5&&Math.abs(a)<e.d*.5+1.5)return!0}return!1}function po(i,t,e,n,s,o){const r=s-e,a=o-n,c=r*r+a*a||1e-6,l=Math.max(0,Math.min(1,((i-e)*r+(t-n)*a)/c));return Math.hypot(i-(e+l*r),t-(n+l*a))}function gr(i,t,e=1.6){for(const n of Pa){const s=n.width*.5+e;for(let o=0;o<n.points.length-1;o++){const[r,a]=n.points[o],[c,l]=n.points[o+1];if(po(i,t,r,a,c,l)<s)return!0}}return po(i,t,-110,45,-162,118)<10.5||po(i,t,-162,118,-255,200)<10.5||po(i,t,-108,-360,-110,45)<9.5}function Fg(i,t,e,n,s,o,r){const a=aa(2026),{trunkGeo:c,crownGeo:l}=Ng(),h={value:0},u=T=>{const H=new dt({map:Ug(o,T),alphaTest:.42,side:we,roughness:.85,metalness:0});return H.onBeforeCompile=N=>{N.uniforms.uWindTime=h,N.vertexShader=N.vertexShader.replace("#include <common>",`#include <common>
uniform float uWindTime;`).replace("#include <begin_vertex>",`#include <begin_vertex>
           #ifdef USE_INSTANCING
             float instPhase = instanceMatrix[3][0] * 0.13 + instanceMatrix[3][2] * 0.09;
           #else
             float instPhase = 0.0;
           #endif
           float swayMask = clamp((transformed.y - 3.2) * 0.25, 0.0, 1.0);
           transformed.x += sin(uWindTime * 1.35 + instPhase) * 0.14 * swayMask;
           transformed.z += cos(uWindTime * 1.05 + instPhase * 1.3) * 0.09 * swayMask;`)},H},d=[],f=(T,H,N,X)=>{mr(T,H)||gr(T,H,1.4)||d.push({x:T,z:H,scale:N,rot:a()*Math.PI*2,kind:X})},x=[];for(let T=192;T<=316;T+=11.5){const H=63+(T-175)/167*3,N=H-7.1,X=H+6.8;f(N,T,.92+a()*.22,0),f(X,T,.92+a()*.22,0),x.push([N,T],[X,T])}for(let T=-220;T<=60;T+=13)f(-11.5,T,.9+a()*.25,0);for(let T=-230;T<=55;T+=11)(T<-150||T>-35)&&f(86-(T+230)*.05,T,.85+a()*.25,1);for(let T=-84;T<=-34;T+=8.2)for(let H=-246;H<=-196;H+=8.5)d.push({x:T+(a()-.5)*1.2,z:H+(a()-.5)*1.2,scale:.62+a()*.16,rot:a()*Math.PI*2,kind:1});for(let T=0;T<42;T++){const H=-12+a()*58,N=-255+a()*145;f(H,N,.8+a()*.35,T%3===0?1:0)}for(let T=0;T<920;T++){const H=-580+a()*480,N=-620+a()*1240;H>-108&&N>-350&&N<340||H>-120&&H<-90&&N>-350&&N<65||gr(H,N,4)||t.getHeight(H,N)<-105||d.push({x:H,z:N,scale:1.2+a()*1.1,rot:a()*Math.PI*2,kind:2})}for(let T=0;T<65;T++){const H=-120+a()*360,N=-430+a()*85;f(H,N,.9+a()*.55,2)}for(let T=0;T<24;T++)f(85+a()*90,128+a()*72,.85+a()*.35,T%2===0?0:1);for(let T=-320;T<=330;T+=18)t.getHeight(-98,T)>-20&&f(-98,T,.85+a()*.3,0);const m=new Ne,g=new Ae(c,e.bark,d.length);g.castShadow=!0,g.receiveShadow=!0;const p=[[],[],[]];d.forEach((T,H)=>{const N=t.getHeight(T.x,T.z)-.15;m.position.set(T.x,N,T.z),m.rotation.set(0,T.rot,0),m.scale.setScalar(T.scale),m.updateMatrix(),g.setMatrixAt(H,m.matrix),p[T.kind].push(T)}),i.add(g);const y=["camphor","ginkgo","forest"];p.forEach((T,H)=>{if(!T.length)return;const N=new Ae(l,u(y[H]),T.length);N.castShadow=H!==2,N.receiveShadow=!0;const X=new Ht;T.forEach(($,lt)=>{const pt=t.getHeight($.x,$.z)-.15;m.position.set($.x,pt,$.z),m.rotation.set(0,$.rot,0),m.scale.setScalar($.scale),m.updateMatrix(),N.setMatrixAt(lt,m.matrix);const $t=.82+a()*.34;X.setRGB($t,$t*(.96+a()*.08),$t*.94),N.setColorAt(lt,X)}),N.instanceColor&&(N.instanceColor.needsUpdate=!0),i.add(N)});{const T=document.createElement("canvas");T.width=128,T.height=128;const H=T.getContext("2d");H.clearRect(0,0,128,128);const N=aa(707),X=["#315024","#416630","#547c3a","#688d43","#2a451f"];for(let se=0;se<26;se++){const ne=22+N()*84,de=ne+(N()-.5)*38,Se=48+N()*68,Vt=4+N()*5;H.fillStyle=X[Math.floor(N()*X.length)],H.beginPath(),H.moveTo(ne-Vt*.5,128),H.quadraticCurveTo((ne+de)*.5,128-Se*.55,de,128-Se),H.quadraticCurveTo((ne+de)*.5+Vt*.2,128-Se*.45,ne+Vt*.5,128),H.closePath(),H.fill()}const $=new _e(T);$.colorSpace=te,$.anisotropy=o;const lt=new Wt(.95,.58);lt.translate(0,.25,0);const pt=lt.clone();pt.rotateY(Math.PI/3);const $t=lt.clone();$t.rotateY(Math.PI*2/3);const Ct=Tn([lt,pt,$t]),Rt=new dt({map:$,alphaTest:.35,side:we,roughness:.9,metalness:0});Rt.onBeforeCompile=se=>{se.uniforms.uWindTime=h,se.vertexShader=se.vertexShader.replace("#include <common>",`#include <common>
uniform float uWindTime;`).replace("#include <begin_vertex>",`#include <begin_vertex>
           #ifdef USE_INSTANCING
             float gp = instanceMatrix[3][0] * 0.25 + instanceMatrix[3][2] * 0.19;
           #else
             float gp = 0.0;
           #endif
           float tipMask = clamp(transformed.y / 0.55, 0.0, 1.0);
           transformed.x += sin(uWindTime * 1.9 + gp) * 0.08 * tipMask;`)};const Yt=[],ie=(se,ne,de,Se,Vt)=>{for(let ge=0;ge<Vt;ge++){const Te=se+a()*(ne-se),be=de+a()*(Se-de);mr(Te,be)||gr(Te,be,1)||Yt.push([Te,be,.72+a()*.72])}};if(ie(-14,52,-256,-150,380),ie(88,165,132,208,320),ie(-90,-28,-250,-190,220),ie(48,86,180,330,260),ie(-12,54,15,70,140),ie(-98,-70,-180,20,160),ie(-60,80,-340,-290,140),Yt.length>0){const se=new Ae(Ct,Rt,Yt.length);se.receiveShadow=!0;const ne=new Ht;Yt.forEach(([de,Se,Vt],ge)=>{m.position.set(de,t.getHeight(de,Se)-.05,Se),m.rotation.set(0,a()*Math.PI*2,0),m.scale.set(Vt*1.1,Vt,Vt*1.1),m.updateMatrix(),se.setMatrixAt(ge,m.matrix);const Te=.78+a()*.36;ne.setRGB(Te*(.94+a()*.1),Te,Te*.88),se.setColorAt(ge,ne)}),se.instanceColor&&(se.instanceColor.needsUpdate=!0),i.add(se)}}if(n.length>0){const T=new jt(.28,.28,2.2,8).rotateZ(Math.PI/2),H=new B(2.1,.08,1.85);H.rotateX(.45);const N=new Ae(T,e.whiteCornice,n.length),X=new Ae(H,e.solarPanel,n.length);n.forEach(($,lt)=>{m.position.set($.x,$.y+1.25,$.z-.55),m.rotation.set(0,$.rotY,0),m.scale.setScalar(1),m.updateMatrix(),N.setMatrixAt(lt,m.matrix),m.position.set($.x,$.y+.72,$.z+.15),m.updateMatrix(),X.setMatrixAt(lt,m.matrix)}),i.add(N,X)}if(s.length>0){const T=new B(.86,.56,.34),H=new jt(.18,.18,.36,10).rotateX(Math.PI/2),N=Tn([T,H]),X=new Ae(N,new dt({color:14672612,roughness:.52,metalness:.18}),s.length);s.forEach(($,lt)=>{m.position.set($.x,$.y,$.z),m.rotation.set(0,$.rotY,0),m.scale.setScalar(1),m.updateMatrix(),X.setMatrixAt(lt,m.matrix)}),i.add(X)}if(x.length>0){const T=new B(1.85,1.8,1.85),H=new Ae(T,e.curbStone,x.length);H.receiveShadow=!0,x.forEach(([N,X],$)=>{m.position.set(N,t.getHeight(N,X)-.72,X),m.rotation.set(0,0,0),m.scale.setScalar(1),m.updateMatrix(),H.setMatrixAt($,m.matrix)}),i.add(H)}const S=[];for(let T=204;T<=322;T+=18)S.push([7,T,Math.PI/2],[41,T,-Math.PI/2]);for(const[T,H,N]of[[12,82,0],[36,82,0],[10,114,Math.PI],[38,114,Math.PI],[7.5,-6,Math.PI/2],[7.5,18,Math.PI/2],[10.2,-199.5,Math.PI*.25],[17.8,-206.5,-Math.PI*.75]])S.push([T,H,N]);const M=new B(1.85,.08,.52);M.translate(0,.45,0);const _=new B(1.85,.42,.08);_.translate(0,.72,-.22);const b=Tn([M,_]),E=new B(.08,.52,.5);E.translate(-.78,.26,0);const R=new B(.08,.52,.5);R.translate(.78,.26,0);const w=Tn([E,R]),v=new Ae(b,e.woodBench,S.length),C=new Ae(w,e.blackIronFence,S.length);v.castShadow=!0,S.forEach(([T,H,N],X)=>{const $=r(T,H);m.position.set(T,$,H),m.rotation.set(0,N,0),m.scale.setScalar(1),m.updateMatrix(),v.setMatrixAt(X,m.matrix),C.setMatrixAt(X,m.matrix)}),i.add(v,C);const F=[[9,224,0],[39,224,0],[9,290,0],[39,290,0],[16,74,0],[32,74,0],[-14,42,0],[-28,-28,0],[32,-56,0],[142,34,0],[-14,240,0],[116,200,0]],U=new B(.42,.88,.38);U.translate(0,.44,0);const O=new Ae(U,new dt({color:16777215,roughness:.45}),F.length*2),z=new Ht;F.forEach(([T,H,N],X)=>{const $=r(T,H);m.position.set(T-.25,$,H),m.rotation.set(0,N,0),m.scale.setScalar(1),m.updateMatrix(),O.setMatrixAt(X*2,m.matrix),z.setHex(2647976),O.setColorAt(X*2,z),m.position.set(T+.25,$,H),m.updateMatrix(),O.setMatrixAt(X*2+1,m.matrix),z.setHex(3112266),O.setColorAt(X*2+1,z)}),O.instanceColor&&(O.instanceColor.needsUpdate=!0),i.add(O);const W=[];for(let T=2;T<=46;T+=4.4)W.push([T,123],[T,72]);const G=new Ae(new jt(.13,.16,.68,8).translate(0,.34,0),e.curbStone,W.length);W.forEach(([T,H],N)=>{m.position.set(T,r(T,H),H),m.rotation.set(0,0,0),m.scale.setScalar(1),m.updateMatrix(),G.setMatrixAt(N,m.matrix)}),i.add(G);const k=[[-82,34,6,1.5],[-32,-24,9,0],[-32,-66,9,0],[-32,-108,9,0],[136,46,8,-.22],[32,-20,8,-.25]],q=new B(.45,.72,1.48);q.translate(0,.56,0);const j=new B(.55,.62,.14);j.translate(0,.85,.52);const ut=Tn([q,j]),Mt=k.reduce((T,H)=>T+H[2],0),Et=new Ae(ut,new dt({color:16777215,roughness:.42,metalness:.32}),Mt),J=[2896958,14212320,3895196,13189690,6455400,14725964];let ft=0;for(const[T,H,N,X]of k)for(let $=0;$<N;$++){const lt=T+$*1.15*Math.cos(X),pt=H+$*1.15*Math.sin(X);m.position.set(lt,r(lt,pt)-.02,pt),m.rotation.set(0,X+(a()-.5)*.14,0),m.scale.setScalar(1),m.updateMatrix(),Et.setMatrixAt(ft,m.matrix),z.setHex(J[(ft+Math.floor(a()*3))%J.length]),Et.setColorAt(ft,z),ft++}Et.instanceColor&&(Et.instanceColor.needsUpdate=!0),i.add(Et);const ht=Mg(o),ot=new dt({map:ht,roughness:.35,metalness:.08});for(const[T,H,N]of[[6.5,250,Math.PI/2],[41.5,250,-Math.PI/2],[-16,224,Math.PI/2]]){const X=new pe;X.position.set(T,r(T,H),H),X.rotation.y=N;const $=new P(new B(3.6,1.85,.22),e.graniteMonument);$.position.y=1.65,$.castShadow=!0;const lt=new P(new Wt(3.25,1.55),ot);lt.position.set(0,1.65,.12);const pt=lt.clone();pt.position.z=-.12,pt.rotation.y=Math.PI;const $t=new P(new B(4,.14,.72),e.blackIronFence);$t.position.y=2.68;for(const Ct of[-1.5,1.5]){const Rt=new P(new B(.14,2.6,.14),e.blackIronFence);Rt.position.set(Ct,1.3,0),X.add(Rt)}X.add($,lt,pt,$t),i.add(X)}{const T=new Os(.18,.62,8).translate(0,.31,0),H=new Ae(T,new dt({color:15099172,roughness:.55}),10);for(let $=0;$<10;$++){const lt=25+$%5*5.2,pt=-275+Math.floor($/5)*10.5;m.position.set(lt,r(lt,pt),pt),m.rotation.set(0,0,0),m.scale.setScalar(1),m.updateMatrix(),H.setMatrixAt($,m.matrix)}i.add(H);const N=new B(1.2,.85,1.2).translate(0,.42,0),X=new Ae(N,e.woodBench,4);for(let $=0;$<4;$++){const lt=28+$*2.1,pt=-268;m.position.set(lt,r(lt,pt),pt),m.rotation.set(0,$%2*.12,0),m.scale.setScalar(1),m.updateMatrix(),X.setMatrixAt($,m.matrix)}i.add(X)}const yt=[{x:48,z:326,rot:-.35,lines:["↑ 图书馆 · 博雅广场","← 1 / 2 / 3 教学楼","→ 酒店实训大楼"]},{x:54,z:184,rot:0,lines:["↑ 篮球场 · 据德苑","← 教学楼 · 西门","→ 致远楼 · 行知楼"]},{x:58,z:60,rot:-Math.PI*.4,lines:["↑ 据德苑 · 运动场","← 学生食堂 · 修己苑","→ 依仁苑 · 东门通道"]},{x:118,z:-248,rot:-.2,lines:["↑ 实训楼 · 无人机基地","→ 运动场 · 主席台","← 实训楼 A / B"]},{x:-12,z:70,rot:Math.PI*.5,lines:["↑ 博雅广场 · 东门通道","← 学生食堂 · 游艺苑","→ 图书馆 · 3教学楼"]}];for(const T of yt){const H=new pe;H.position.set(T.x,r(T.x,T.z),T.z),H.rotation.y=T.rot;const N=new P(new jt(.06,.08,2.7,8),e.blackIronFence);N.position.y=1.35,N.castShadow=!0;const X=new dt({map:Sg(T.lines,o),roughness:.38,metalness:.1}),$=new P(new B(2.1,1.05,.09),[e.blackIronFence,e.blackIronFence,e.blackIronFence,e.blackIronFence,X,X]);$.position.y=2.35,$.castShadow=!0,H.add(N,$),i.add(H)}const Pt=new Wt(1.5,.95);Pt.translate(0,.42,0);const Tt=Pt.clone();Tt.rotateY(Math.PI/3);const zt=Pt.clone();zt.rotateY(Math.PI*2/3);const et=Tn([Pt,Tt,zt]),st=[];for(let T=196;T<=326;T+=7.5)st.push([51.5,T,.85+a()*.3]),st.push([73.5,T,.85+a()*.3]);for(const[T,H]of[[6,178],[43,178],[4,152],[46,152],[-4,336],[52,336],[10,334],[38,334]])for(let N=0;N<3;N++)st.push([T+(a()-.5)*4.5,H+(a()-.5)*3.5,.72+a()*.4]);const L=new Ae(et,u("camphor"),st.length),Lt=new Ht;st.forEach(([T,H,N],X)=>{m.position.set(T,r(T,H)-.08,H),m.rotation.set(0,a()*Math.PI*2,0),m.scale.set(N*1.15,N*.9,N*1.15),m.updateMatrix(),L.setMatrixAt(X,m.matrix);const $=.76+a()*.35;Lt.setRGB($,$*(.94+a()*.1),$*.88),L.setColorAt(X,Lt)}),L.instanceColor&&(L.instanceColor.needsUpdate=!0),i.add(L);const nt=[];for(let T=60;T<=330;T+=28)nt.push([63.5+(T-175)/167*2.5,T]);for(const[T,H]of[[24,346],[24,290],[24,232],[24,188],[16,102],[32,102]])nt.push([T,H]);const gt=new Ae(new jt(.42,.42,.04,14),new dt({color:2764596,roughness:.72,metalness:.65}),nt.length);nt.forEach(([T,H],N)=>{m.position.set(T,Math.max(r(T,H),t.getHeight(T,H)+.44)+.01,H),m.rotation.set(0,0,0),m.scale.setScalar(1),m.updateMatrix(),gt.setMatrixAt(N,m.matrix)}),i.add(gt);const at=[];for(const T of Pa)if(T.kind==="campusAsphalt")for(let H=0;H<T.points.length-1;H++){const[N,X]=T.points[H],[$,lt]=T.points[H+1],pt=Math.hypot($-N,lt-X),$t=Math.floor(pt/28);for(let Ct=1;Ct<=$t;Ct++){const Rt=Ct/($t+1),Yt=N+($-N)*Rt,ie=X+(lt-X)*Rt,se=Yt+-(lt-X)/(pt||1)*(T.width*.62),ne=ie+($-N)/(pt||1)*(T.width*.62);Yt<-4&&Yt>-24&&ie>12&&ie<58||se>18&&se<54&&ne>-280&&ne<-258||mr(se,ne)||at.push([se,ne,Math.atan2($-N,lt-X)])}}const At=new dt({color:16054008,emissive:16766346,emissiveIntensity:0,roughness:.25});if(at.length>0){const T=new jt(.08,.14,6.2,6);T.translate(0,3.1,0);const H=new Ae(T,e.steelRailing,at.length),N=new B(.4,.16,1.35),X=new Ae(N,At,at.length);at.forEach(([$,lt,pt],$t)=>{const Ct=t.getHeight($,lt);m.position.set($,Ct,lt),m.rotation.set(0,pt,0),m.scale.setScalar(1),m.updateMatrix(),H.setMatrixAt($t,m.matrix),m.position.set($,Ct+6.15,lt),m.updateMatrix(),X.setMatrixAt($t,m.matrix)}),i.add(H,X)}const vt=[13949148,2502200,7743014,3491930,9476772,14736338],I=new B(1.86,.56,4.32);I.translate(0,.52,0);const A=new B(1.58,.14,1.98);A.translate(0,1.28,-.18);const Y=Tn([I,A]),it=new B(1.62,.44,2.28);it.translate(0,1,-.15);const ct=[];for(const[T,H]of[[-.86,1.32],[.86,1.32],[-.86,-1.32],[.86,-1.32]]){const N=new jt(.32,.32,.24,10);N.rotateZ(Math.PI/2),N.translate(T,.32,H),ct.push(N)}const rt=Tn([it,...ct]),Dt=new Wn({color:16777215,roughness:.24,metalness:.68,clearcoat:.85,clearcoatRoughness:.12,envMapIntensity:1.55}),wt=new dt({color:1448996,roughness:.18,metalness:.72,envMapIntensity:1.65}),bt=new Ae(Y,Dt,18),Kt=new Ae(rt,wt,18);bt.castShadow=!0,Kt.castShadow=!0;const mt=new Ht;for(let T=0;T<18;T++){const H=T<10?0:1,X=98+(T<10?T:T-10)*4.6,$=327+H*10.5;m.position.set(X,t.getHeight(X,$),$),m.rotation.set(0,0,0),m.scale.setScalar(1),m.updateMatrix(),bt.setMatrixAt(T,m.matrix),Kt.setMatrixAt(T,m.matrix),mt.setHex(vt[T%vt.length]),bt.setColorAt(T,mt)}bt.instanceColor&&(bt.instanceColor.needsUpdate=!0),i.add(bt,Kt);const It=[[[-108,-360],[-106,-120],[-110,45],[-162,118],[-255,200]],[[310,-340],[260,-100],[220,120],[180,360]]],Gt=[],Bt=new Ae(Y,Dt,10);for(let T=0;T<10;T++)Gt.push({meshIdx:T,pathIdx:T%2,t:T*.19%1,speed:.022+a()*.014,dir:T%4<2?1:-1}),mt.setHex(vt[(T+2)%vt.length]),Bt.setColorAt(T,mt);Bt.instanceColor&&(Bt.instanceColor.needsUpdate=!0),i.add(Bt);const Ut=new De;Ut.setAttribute("position",new ce([-1.2,0,.2,0,.18,-.35,0,0,.25,1.2,0,.2,0,0,.25,0,.18,-.35],3)),Ut.computeVertexNormals();const Jt=new Ae(Ut,new wn({color:2041131,side:we}),12);i.add(Jt);const Xt=(T,H)=>{const N=Math.max(0,Math.min(.9999,H))*(T.length-1),X=Math.floor(N),$=N-X,lt=T[X][0]+(T[X+1][0]-T[X][0])*$,pt=T[X][1]+(T[X+1][1]-T[X][1])*$,$t=Math.atan2(T[X+1][0]-T[X][0],T[X+1][1]-T[X][1]);return[lt,pt,$t]};return{update:(T,H)=>{h.value=T;for(const N of Gt){N.t=(N.t+N.speed*N.dir*H+1)%1;const[X,$,lt]=Xt(It[N.pathIdx],N.t),pt=N.dir>0?3.2:-3.2,$t=X+Math.cos(lt)*pt,Ct=$-Math.sin(lt)*pt;m.position.set($t,t.getHeight($t,Ct)+.12,Ct),m.rotation.set(0,lt+(N.dir<0?Math.PI:0),0),m.scale.setScalar(1),m.updateMatrix(),Bt.setMatrixAt(N.meshIdx,m.matrix)}Bt.instanceMatrix.needsUpdate=!0;for(let N=0;N<12;N++){const X=T*(.14+N%3*.03)+N*.55,$=85+N%4*28,lt=-260+Math.cos(X)*$,pt=100+Math.sin(X)*$*1.4,$t=45+N%5*14+Math.sin(T*.8+N)*3;m.position.set(lt,$t,pt),m.rotation.set(0,-X,Math.sin(T*5.2+N)*.18),m.scale.setScalar(1.3+N%2*.35),m.updateMatrix(),Jt.setMatrixAt(N,m.matrix)}Jt.instanceMatrix.needsUpdate=!0},setNightFactor:T=>{At.emissiveIntensity=T*2.2}}}function en(i){return-qe.degToRad(i)}function Wi(i,t,e,n,s,o){let r=i.getHeight(t,e);const a=qe.degToRad(o),c=Math.cos(a),l=Math.sin(a);for(const h of[-.48,-.24,0,.24,.48])for(const u of[-.48,-.24,0,.24,.48]){const d=t+h*n*c-u*s*l,f=e+h*n*l+u*s*c;r=Math.max(r,i.getHeight(d,f))}return r}function Hi(i,t,e,n,s,o=null,r=2){const a=new pe,c=[];for(let y=0;y<i.length-1;y++){const[S,M]=i[y],[_,b]=i[y+1],E=Math.hypot(_-S,b-M),R=Math.max(1,Math.ceil(E/r));for(let w=0;w<R;w++){const v=w/R;c.push([S+(_-S)*v,M+(b-M)*v])}}c.push(i[i.length-1]);const l=[],h=[],u=[],d=[],f=[],x=[];let m=0;for(let y=0;y<c.length;y++){const[S,M]=c[y],_=c[Math.max(0,y-1)],b=c[Math.min(c.length-1,y+1)],E=b[0]-_[0],R=b[1]-_[1],w=Math.hypot(E,R)||1,v=-R/w,C=E/w;y>0&&(m+=Math.hypot(S-_[0],M-_[1]));const F=t*.5,U=S-v*F,O=M-C*F,z=S+v*F,W=M+C*F,G=Math.max(e.getHeight(S,M),e.getHeight(U,O),e.getHeight(z,W),e.getHeight(S-v*F*.5,M-C*F*.5),e.getHeight(S+v*F*.5,M+C*F*.5))+n;if(l.push(U,G,O,z,G,W),h.push(0,m/10,1,m/10),d.push(U,G,O,U-v*.22,G-1.2,O-C*.22,z,G,W,z+v*.22,G-1.2,W+C*.22),f.push(0,m/4,1,m/4,0,m/4,1,m/4),y<c.length-1){const k=y*2;u.push(k,k+1,k+2,k+1,k+3,k+2);const q=y*4;x.push(q,q+4,q+1,q+1,q+4,q+5),x.push(q+2,q+3,q+6,q+3,q+7,q+6)}}const g=new De;g.setAttribute("position",new ce(l,3)),g.setAttribute("uv",new ce(h,2)),g.setIndex(u),g.computeVertexNormals();const p=new P(g,s);if(p.receiveShadow=!0,p.castShadow=!1,a.add(p),o){const y=new De;y.setAttribute("position",new ce(d,3)),y.setAttribute("uv",new ce(f,2)),y.setIndex(x),y.computeVertexNormals();const S=new P(y,o);S.receiveShadow=!0,a.add(S)}return a}function xs(i,t,e,n,s,o,r){const a=new pe;a.position.set(t,o+.03,e),a.rotation.y=en(n);const c=Math.max(4,Math.floor(s/1.15)),l=s/c;for(let h=0;h<c;h++){const u=-s*.5+(h+.5)*l,d=new P(new Wt(.48,3).rotateX(-Math.PI/2),r);d.position.x=u,d.receiveShadow=!0,a.add(d)}i.add(a)}function bn(i,t,e,n,s,o,r,a=1,c=1){const l=new Wt(e,n);if(l.rotateX(-Math.PI/2),a!==1||c!==1){const u=l.attributes.uv;for(let d=0;d<u.count;d++)u.setXY(d,u.getX(d)*a,u.getY(d)*c)}const h=new P(l,r);return h.position.set(i,o,t),h.rotation.y=en(s),h.receiveShadow=!0,h}function Og(i,t,e,n,s){const r=Wi(e,t.x,t.z,t.w,t.d,t.rotDeg)+.35,a=new pe;a.position.set(t.x,r,t.z),a.rotation.y=en(t.rotDeg);const c=t.w*.5,l=t.d-t.w,h=new Io;h.absarc(0,l*.5,c,0,Math.PI,!1),h.lineTo(-c,-l*.5),h.absarc(0,-l*.5,c,Math.PI,0,!1),h.closePath();const u=new Ps(h,{depth:12,bevelEnabled:!1,curveSegments:32});u.rotateX(Math.PI/2);const d=new P(u,n.retainingWall);d.position.y=-.02,d.receiveShadow=!0,a.add(d);for(const G of[-1,1]){const k=G*l*.5;for(let q=-80;q<=80;q+=20){const j=qe.degToRad(q),ut=Math.sin(j)*(c+.3),Mt=k+G*Math.cos(j)*(c+.3),Et=new P(new B(.85,11.8,.9),n.curbStone);Et.position.set(ut,-5.92,Mt),Et.rotation.y=G*j,a.add(Et)}}const f=new Ps(h,{depth:.28,bevelEnabled:!1,curveSegments:32});f.rotateX(Math.PI/2);const x=new P(f,n.curbStone);x.scale.set(1.012,1,1.007),x.position.y=.01,a.add(x);const m=new ba(h,40),g=m.attributes.position,p=m.attributes.uv;for(let G=0;G<g.count;G++){const k=g.getX(G),q=g.getY(G);p.setXY(G,(k+c)/t.w,(q+t.d*.5)/t.d)}m.rotateX(-Math.PI/2);const y=new P(m,n.epdmTrack);y.receiveShadow=!0,a.add(y);const S=new P(new B(58.8,.08,92.8),n.curbStone);S.position.y=0,a.add(S);const M=new Wt(58,92);M.rotateX(-Math.PI/2);const _=new P(M,n.turfStripes);_.position.y=.05,_.receiveShadow=!0,a.add(_);const b=new dt({color:14695981,roughness:.7,side:we});for(const G of[-1,1])for(const k of[-1,1]){const q=new P(new jt(.03,.03,1.5,6),n.whiteCornice);q.position.set(G*28.4,.75,k*45.2);const j=new P(new Wt(.45,.3),b);j.position.set(G*28.4+.22,1.35,k*45.2),a.add(q,j)}const E=n.whiteCornice;for(const G of[-1,1]){const k=G*45.5,q=new pe;q.position.set(0,0,k);const j=new P(new jt(.07,.07,2.45,8),E);j.position.set(-3.66,1.22,0);const ut=j.clone();ut.position.x=3.66;const Mt=new P(new jt(.07,.07,7.45,8),E);Mt.rotation.z=Math.PI/2,Mt.position.set(0,2.44,0),q.add(j,ut,Mt),a.add(q)}const R=-c-1.4,w=t.d*.72,v=4.6,C=new P(new B(1.1,v+2.2,w),n.whiteRetainingWall);C.position.set(R,(v-2.2)*.5,0),C.castShadow=!0,C.receiveShadow=!0,a.add(C);const F=new P(new B(5.8,8.8,w+14),n.stoneEmbankment);F.position.set(R-3.6,1.1,0),F.rotation.z=-.28,F.receiveShadow=!0,a.add(F);const U=vg("有健康身心   有文化底蕴   有精湛技艺   有创新精神   有发展潜能","#d94a7b","#ffffff",48,2.45,s);U.position.set(R+.62,2.45,0),U.rotation.y=Math.PI/2,a.add(U);for(const G of[-1,1])for(let k=0;k<8;k++){const q=new P(new B(3.2,.55+k*.55,2.8),n.curbStone);q.position.set(R-.2-k*.42,k*.55*.5+.22,G*(w*.5+1.8)),a.add(q)}const O=new P(new B(.08,.08,w+10),n.blackIronFence);O.position.set(R-.25,v+1.1,0),a.add(O);for(let G=-(w+8)*.5;G<=(w+8)*.5;G+=3.2){const k=new P(new B(.07,1.18,.07),n.blackIronFence);k.position.set(R-.25,v+.56,G),a.add(k)}const z=new dt({color:13160664,roughness:.35,metalness:.68}),W=new dt({color:2239026,roughness:.28,emissive:16774109,emissiveIntensity:0});n.windowGlowMats.push(W);for(const G of[-1,1])for(const k of[-1,1]){const q=G*(c+4.8),j=k*(l*.68),ut=new P(new jt(.18,.42,22,8),z);ut.position.set(q,11,j),ut.castShadow=!0;const Mt=new P(new B(4.2,.18,.18),z);Mt.position.set(q,22,j),Mt.lookAt(0,22,0);const Et=new P(new B(3.8,.72,.45),W);Et.position.set(q-G*.3,22.4,j),Et.lookAt(0,0,0),a.add(ut,Mt,Et)}i.add(a)}function zg(i,t,e,n){let s=e.getHeight(t.x,t.z);const o=qe.degToRad(t.rotDeg),r=Math.cos(o),a=Math.sin(o);for(const g of[-.45,0,.45])for(const p of[-.45,0,.45]){const y=t.x+g*t.w*r-p*t.d*a,S=t.z+g*t.w*a+p*t.d*r;s=Math.max(s,e.getHeight(y,S))}const c=s+.18,l=()=>{const g=document.createElement("canvas");g.width=512,g.height=512;const p=g.getContext("2d");p.fillStyle="#2d7a55",p.fillRect(0,0,512,512);const y=t.cols||1,S=t.rows||1,M=512/y,_=512/S;for(let E=0;E<S;E++)for(let R=0;R<y;R++){const w=R*M+M*.14,v=E*_+_*.1,C=M*.72,F=_*.8;p.fillStyle="#248c59",p.fillRect(w,v,C,F),p.strokeStyle="rgba(248,250,252,0.92)",p.lineWidth=4,p.strokeRect(w,v,C,F),p.lineWidth=2.5,p.strokeRect(w+C*.08,v,C*.84,F),p.beginPath(),p.moveTo(w,v+F*.5),p.lineTo(w+C,v+F*.5),p.moveTo(w,v+F*.35),p.lineTo(w+C,v+F*.35),p.moveTo(w,v+F*.65),p.lineTo(w+C,v+F*.65),p.moveTo(w+C*.5,v),p.lineTo(w+C*.5,v+F*.35),p.moveTo(w+C*.5,v+F*.65),p.lineTo(w+C*.5,v+F),p.stroke()}const b=new _e(g);return b.colorSpace=te,new dt({map:b,roughness:.78,metalness:.02})},h=()=>{const g=document.createElement("canvas");g.width=512,g.height=1024;const p=g.getContext("2d");p.fillStyle="#368a52",p.fillRect(0,0,512,1024);for(let S=0;S<1024;S+=64)p.fillStyle=S%128===0?"rgba(255,255,255,0.06)":"rgba(0,0,0,0.04)",p.fillRect(0,S,512,64);p.strokeStyle="rgba(244,250,245,0.88)",p.lineWidth=8,p.strokeRect(24,24,464,976);for(const S of[340,684])p.beginPath(),p.arc(256,S,88,0,Math.PI*2),p.stroke(),p.lineWidth=4,p.beginPath(),p.arc(256,S,42,0,Math.PI*2),p.stroke(),p.beginPath(),p.moveTo(150,S),p.lineTo(362,S),p.moveTo(256,S-105),p.lineTo(256,S+105),p.stroke(),p.lineWidth=8;p.fillStyle="rgba(255,255,255,0.92)",p.font='bold 42px "Noto Sans SC", sans-serif',p.textAlign="center",p.textBaseline="middle",p.fillText("无人机训练场",256,512);const y=new _e(g);return y.colorSpace=te,new dt({map:y,roughness:.86,metalness:0})},u=t.kind==="basketballMint"?n.courtMint:t.kind==="basketballDark"?n.courtDark:t.kind==="tennis"?n.courtTennis:t.kind==="badminton"?l():t.kind==="droneField"?h():n.courtVolley,d=new pe;d.position.set(t.x,c,t.z),d.rotation.y=en(t.rotDeg);const f=new B(t.w+1.2,9,t.d+1.2),x=new P(f,n.retainingWall);x.position.y=-4.51,x.receiveShadow=!0,d.add(x);const m=new P(new Wt(t.w,t.d).rotateX(-Math.PI/2),u);if(m.position.y=.01,m.receiveShadow=!0,d.add(m),t.kind==="basketballMint"||t.kind==="basketballDark"){const g=t.cols||1,p=t.rows||1,y=t.w/g,S=t.d/p,M=new dt({color:3886430,roughness:.4,metalness:.6}),_=new dt({color:16054266,roughness:.25,metalness:.1}),b=new dt({color:14241320,roughness:.35,metalness:.5});for(let E=0;E<p;E++)for(let R=0;R<g;R++){const w=-t.w/2+(R+.5)*y,v=-t.d/2+(E+.5)*S;for(const C of[-1,1]){const F=v+C*(S*.43),U=new P(new B(.18,3.25,.18),M);U.position.set(w,1.62,F+C*.8),U.castShadow=!0;const O=new P(new B(.14,.14,1.1),M);O.position.set(w,3.05,F+C*.35);const z=new P(new B(1.8,1.05,.08),_);z.position.set(w,3.18,F-C*.15);const W=new P(new Is(.24,.025,6,14),b);W.rotation.x=Math.PI/2,W.position.set(w,2.95,F-C*.45);const G=new P(new jt(.22,.13,.42,8,1,!0),new wn({color:16053490,wireframe:!0}));G.position.set(w,2.74,F-C*.45),d.add(U,O,z,W,G)}}}if(t.kind==="tennis"||t.kind==="volleyball"||t.kind==="badminton"){const g=t.cols||1,p=t.rows||1,y=t.w/g,S=t.d/p,M=t.kind==="tennis"?.95:t.kind==="badminton"?.72:2.25,_=t.kind==="tennis"?.02:t.kind==="badminton"?.82:1.25,b=n.chainLinkMesh;for(let E=0;E<p;E++)for(let R=0;R<g;R++){const w=-t.w/2+(R+.5)*y,v=-t.d/2+(E+.5)*S,C=y*.72,F=new P(new Wt(C,M),b);F.position.set(w,_+M*.5,v);const U=new P(new B(C,.07,.06),n.whiteCornice);U.position.set(w,_+M,v);for(const O of[-1,1]){const z=new P(new jt(.05,.05,_+M+.12,6),n.blackIronFence);z.position.set(w+O*(C*.5+.1),(_+M+.12)*.5,v),d.add(z)}d.add(F,U)}}if(t.kind!=="droneField"){const g=new jt(.06,.06,t.kind==="badminton"?2.6:3.6,6),p=t.kind==="badminton"?2.55:3.55,y=n.steelRailing,S=[[-t.w/2,-t.d/2],[t.w/2,-t.d/2],[t.w/2,t.d/2],[-t.w/2,t.d/2]];for(let M=0;M<4;M++){const _=S[M],b=S[(M+1)%4],E=Math.hypot(b[0]-_[0],b[1]-_[1]),R=Math.max(2,Math.round(E/8));for(let z=0;z<R;z++){const W=z/R,G=new P(g,y);G.position.set(_[0]+(b[0]-_[0])*W,p*.5,_[1]+(b[1]-_[1])*W),d.add(G)}const w=-Math.atan2(b[1]-_[1],b[0]-_[0]),v=(_[0]+b[0])*.5,C=(_[1]+b[1])*.5,F=new P(new B(E,.08,.08),y);F.position.set(v,p,C),F.rotation.y=w;const U=F.clone();U.position.y=p*.5;const O=new P(new Wt(E,p-.1),n.chainLinkMesh);O.position.set(v,p*.5,C),O.rotation.y=w,d.add(F,U,O)}}i.add(d)}function mo(i,t,e,n,s,o){const r=qe.degToRad(n),a=Math.cos(r),c=-Math.sin(r),l=s*.5;return Math.max(i.getHeight(t,e),i.getHeight(t-a*l,e-c*l),i.getHeight(t+a*l,e+c*l),i.getHeight(t-a*l*.5,e-c*l*.5),i.getHeight(t+a*l*.5,e+c*l*.5))+o}function Bg(i,t,e,n,s){const o=new pe,r=new pe,a=[],c=[];let l=12;const h=(_,b)=>_>-104&&_<208&&b>-332&&b<342;for(const _ of e.roads){if(_.bridge)continue;const b=_.type==="primary"?16:_.type==="trunk"?14:_.type==="residential"?10:7;let E=[];const R=()=>{E.length>=2&&o.add(Hi(E,b,t,.28,n.asphaltLane,n.curbStone,5)),E=[]};for(const[w,v]of _.points)Math.abs(w)<620&&Math.abs(v)<620&&!h(w,v)?E.push([w,v]):R();R()}for(const _ of Pa){const b=_.kind==="campusWalk"?n.plazaGranite:n.asphaltLane;o.add(Hi(_.points,_.width,t,.36,b,n.curbStone,2))}const u=new dt({color:15790834,roughness:.72,metalness:0,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-5});xs(o,62,118,2,7.2,mo(t,62,118,2,7.2,.38),u),xs(o,24,52,90,6.6,mo(t,24,52,90,6.6,.38),u),xs(o,-9,38,0,7.2,mo(t,-9,38,0,7.2,.38),u),xs(o,63,210,0,7.2,mo(t,63,210,0,7.2,.38),u);for(const _ of Co)_.kind==="track"?(l=Wi(t,_.x,_.z,_.w,_.d,_.rotDeg)+.35,c.push({cx:_.x,cz:_.z,w:_.w,d:_.d,rotDeg:_.rotDeg,y:l,oval:!0}),Og(o,_,t,n,s)):zg(o,_,t,n);const d=new Ea().load("./textures/emblem.jpg");d.colorSpace=te,d.anisotropy=s;for(const _ of Fc){const b=_.kind==="southAxis"||_.kind==="granite"||_.kind==="diamond"||_.kind==="oval"||_.kind==="parking",E=_.id==="P03_main"?Math.max(t.getHeight(_.x,_.z)+.25,2.15):_.id==="PK_SE"?t.getHeight(125,313)+.14:b?Wi(t,_.x,_.z,_.w,_.d,_.rotDeg)+.18:t.getHeight(_.x,_.z)+.14;if(b&&c.push({cx:_.x,cz:_.z,w:_.w,d:_.d,rotDeg:_.rotDeg,y:_.kind==="oval"?E+.05:E,oval:_.kind==="oval"}),_.kind==="southAxis"){const R=new P(new B(_.w,6,_.d),n.retainingWall);R.position.set(_.x,E-3.02,_.z),R.receiveShadow=!0,o.add(R),o.add(bn(_.x,_.z,_.w,_.d,0,E,n.plazaGranite,1.4,4.5)),o.add(bn(_.x,226,_.w-8,19,0,E+.05,n.plazaTerracotta,1.5,1)),o.add(bn(_.x,260,_.w-8,20,0,E+.05,n.plazaTerracotta,1.5,1));for(const z of[-1,1]){const W=_.x+z*(_.w*.5-1.2),G=new P(new B(2.2,.5,_.d-22),n.curbStone);G.position.set(W,E+.25,_.z-2),G.castShadow=!0,G.receiveShadow=!0,o.add(G);for(let k=200;k<=326;k+=14){const q=Math.round((k-200)/14)%2===1,j=new P(new B(1.5,.72,10.2),q?n.hedgeBurgundy:n.hedgeGreen);j.position.set(W,E+.72,k),j.castShadow=!0,j.receiveShadow=!0,o.add(j)}}const w=_g(s),v=new P(new B(7.2,.65,2.2),n.curbStone);v.position.set(_.x+14.5,E+.32,216),v.receiveShadow=!0;const C=new dt({map:w,roughness:.45,metalness:.06}),F=new P(new B(6.4,2.3,.9),[n.graniteMonument,n.graniteMonument,n.graniteMonument,n.graniteMonument,C,C]);F.position.set(_.x+14.5,E+1.8,216),F.castShadow=!0,F.receiveShadow=!0,o.add(v,F);const U=[[_.x,E,294],[_.x-4.2,E,294],[_.x+4.2,E,294]],O=[12722729,1982346,12722729];U.forEach(([z,W,G],k)=>{const q=k===0?15.5:13.5,j=new P(new jt(.6,.72,.45,12),n.graniteMonument);j.position.set(z,W+.22,G);const ut=new P(new jt(.06,.14,q,10),n.steelRailing);ut.position.set(z,W+q*.5,G),ut.castShadow=!0;const Mt=new P(new Ds(.16,10,8),new dt({color:15120458,metalness:.8,roughness:.25}));Mt.position.set(z,W+q+.1,G);const Et=new Wt(3.2,2.1,14,6);Et.translate(1.6,0,0);const J=new Float32Array(Et.attributes.position.count);for(let ht=0;ht<J.length;ht++)J[ht]=Et.attributes.position.getZ(ht);const ft=new P(Et,new dt({color:O[k],roughness:.75,side:we}));ft.position.set(z+.08,W+q-1.25,G),ft.castShadow=!0,a.push({geo:Et,baseZ:J,phase:k*1.4}),o.add(j,ut,Mt),r.add(ft)})}else if(_.kind==="diamond"){const R=E,w=new pe;w.position.set(_.x,R,_.z),w.rotation.y=en(_.rotDeg);const v=new P(new B(_.w+.4,6.2,_.d+.4),n.retainingWall);v.position.y=-3.12,v.receiveShadow=!0,w.add(v);const C=Math.max(1,Math.round(_.w/6.5)),F=Math.max(1,Math.round(_.d/6.5));if(w.add(bn(0,0,_.w,_.d,0,.01,n.plazaDiamond,C,F)),_.id==="P03_main"){for(const O of[-16,16]){const z=new P(new jt(3.6,3.8,.48,20),n.curbStone);z.position.set(0,.24,O);const W=new P(new jt(3.2,3.2,.52,20),n.pottedPlant);W.position.set(0,.26,O);const G=new P(new jt(1.6,1.8,.72,16),n.hedgeBurgundy);G.position.set(0,.44,O),w.add(z,W,G)}const U=new P(new B(.1,.08,_.d-4),n.blackIronFence);U.position.set(_.w*.5-.15,.95,0),w.add(U);for(let O=-_.d*.46;O<=_.d*.46;O+=3.5){const z=new P(new B(.08,.98,.08),n.blackIronFence);z.position.set(_.w*.5-.15,.48,O),w.add(z)}}o.add(w)}else if(_.kind==="oval"){const R=new pe;R.position.set(_.x,E,_.z),R.rotation.y=en(_.rotDeg);const w=new P(new jt(14,15,3.2,32).scale(1,1,1.55),n.plazaGranite);w.position.y=-1.55,w.receiveShadow=!0,R.add(w);const v=new P(new Is(14,.28,8,40).scale(1,1.55,1),n.graniteMonument);v.rotation.x=Math.PI/2,v.position.y=.04,R.add(v);const C=new P(new Is(4.6,.36,8,24),n.curbStone);C.rotation.x=Math.PI/2,C.position.y=.22,R.add(C);const F=new P(new B(27,.16,2.2),n.plazaTerracotta),U=new P(new B(2.2,.16,42),n.plazaTerracotta);F.position.y=.08,U.position.y=.08,R.add(F,U);for(const q of[-1,1])for(const j of[-1,1]){const ut=q+j===0,Mt=new P(new jt(3.2,3.4,.42,16),n.curbStone);Mt.position.set(q*6.8,.21,j*11.2),Mt.receiveShadow=!0;const Et=new P(new jt(2.6,2.8,.62,14),ut?n.hedgeBurgundy:n.hedgeGreen);Et.position.set(q*6.8,.56,j*11.2),Et.castShadow=!0;const J=new P(new jt(1.1,1.3,.46,10),ut?n.hedgeGreen:n.hedgeBurgundy);J.position.set(q*6.8,.88,j*11.2),R.add(Mt,Et,J)}const O=4,z=3.4;for(let q=0;q<6;q++){const j=q*Math.PI/3,ut=new P(new jt(.14,.16,z,8),n.woodBench);ut.position.set(Math.cos(j)*O,z*.5,Math.sin(j)*O),ut.castShadow=!0,R.add(ut)}const W=new P(new jt(O+.18,O+.18,.24,6),n.woodBench);W.position.y=z;const G=new P(new Os(O+1.2,1.8,6),n.darkRoofMetal);G.position.y=z+.9,G.castShadow=!0;const k=new P(new Ds(.22,8,8),n.woodBench);k.position.y=z+1.9,R.add(W,G,k),o.add(R)}else if(_.kind==="parking"){const R=new P(new B(_.w+.6,10,_.d+.6),n.retainingWall);R.position.set(_.x,E-5.02,_.z),R.rotation.y=en(_.rotDeg),R.receiveShadow=!0,o.add(R),o.add(bn(_.x,_.z,_.w,_.d,_.rotDeg,E,n.asphaltRoad,4,2));const w=new pe;w.position.set(_.x,E+.03,_.z),w.rotation.y=en(_.rotDeg);for(let C=-_.w*.42;C<=_.w*.42;C+=4.6){const F=new P(new Wt(.14,5.2).rotateX(-Math.PI/2),u);if(F.position.set(C,0,-_.d*.24),w.add(F),_.d>=20){const U=F.clone();U.position.z=_.d*.24,w.add(U)}}const v=_.id==="PK_SE"?"P1 停车区":_.id==="P3_park"?"P3 停车区":_.id==="P12_park"?"P12 停车区":"";if(v){const C=document.createElement("canvas");C.width=512,C.height=128;const F=C.getContext("2d");F.clearRect(0,0,512,128),F.fillStyle="rgba(245,247,250,0.82)",F.font='bold 64px "Noto Sans SC", sans-serif',F.textAlign="center",F.textBaseline="middle",F.fillText(v,256,64);const U=new _e(C);U.colorSpace=te;const O=new P(new Wt(16,4).rotateX(-Math.PI/2),new wn({map:U,transparent:!0,polygonOffset:!0,polygonOffsetFactor:-3}));O.position.set(0,.02,0),w.add(O)}o.add(w)}else{const R=new P(new B(_.w+.4,4.8,_.d+.4),n.retainingWall);if(R.position.set(_.x,E-2.42,_.z),R.rotation.y=en(_.rotDeg),R.receiveShadow=!0,o.add(R),o.add(bn(_.x,_.z,_.w,_.d,_.rotDeg,E,n.plazaGranite,1.4,1.2)),_.id==="P01"){const w=new P(new Do(6.8,36).rotateX(-Math.PI/2),new dt({map:d,roughness:.45,metalness:.08,polygonOffset:!0,polygonOffsetFactor:-3}));w.position.set(_.x,E+.06,_.z+2),w.receiveShadow=!0,o.add(w);for(const[v,C,F,U]of[[0,-9,18,.8],[0,13,18,.8],[-9,2,.8,22],[9,2,.8,22]]){const O=new P(new B(F,.18,U),n.graniteMonument);O.position.set(_.x+v,E+.08,_.z+C),o.add(O)}}else if(_.id==="PK_NE"){const w=document.createElement("canvas");w.width=512,w.height=384;const v=w.getContext("2d");v.fillStyle="#4a88b5",v.fillRect(0,0,512,384),v.strokeStyle="rgba(240,248,255,0.88)",v.lineWidth=6,v.strokeRect(18,18,476,348);for(const O of[145,367])v.beginPath(),v.arc(O,192,74,0,Math.PI*2),v.stroke(),v.lineWidth=4,v.beginPath(),v.arc(O,192,56,0,Math.PI*2),v.stroke(),v.fillStyle="rgba(240,248,255,0.9)",v.font="bold 54px sans-serif",v.textAlign="center",v.textBaseline="middle",v.fillText("H",O,195),v.lineWidth=6;v.fillStyle="rgba(255,255,255,0.92)",v.font='bold 28px "Noto Sans SC", sans-serif',v.textAlign="center",v.fillText("陀螺无人机训练基地",256,56);const C=new _e(w);C.colorSpace=te,C.anisotropy=s;const F=new dt({map:C,roughness:.72,metalness:.04,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-3}),U=new P(new Wt(_.w-2,_.d-2).rotateX(-Math.PI/2),F);U.position.set(_.x,E+.06,_.z),U.rotation.y=en(_.rotDeg),U.receiveShadow=!0,o.add(U)}}}{const E=Wi(t,36,-270,26,14,2)+.14;c.push({cx:36,cz:-270,w:26,d:14,rotDeg:2,y:E});const R=new P(new B(26.4,6,14.4),n.retainingWall);R.position.set(36,E-3.01,-270),R.rotation.y=en(2),o.add(R),o.add(bn(36,-270,26,14,2,E,n.concreteFlat,2,1));const w=new dt({color:14922802,roughness:.65,polygonOffset:!0,polygonOffsetFactor:-3});for(const k of[-6.4,0,6.4]){const q=new P(new Wt(24,.25).rotateX(-Math.PI/2),w);q.position.set(36,E+.02,-270+k),q.rotation.y=en(2),o.add(q)}for(const k of[-12,-4,4,12]){const q=new Wt(.25,13).rotateX(-Math.PI/2),j=new P(q,w);j.position.set(36+k,E+.02,-270),j.rotation.y=en(2),o.add(j)}for(const k of[-7.1,7.1]){const q=new P(new B(26.4,.22,.35),n.hazardCurb);q.position.set(36,E+.11,-270+k),q.rotation.y=en(2),o.add(q)}const v=new pe;v.position.set(36+6.5,E,-270+2.2),v.rotation.y=-.35;const C=new dt({color:14919710,roughness:.36,metalness:.28}),F=new dt({color:2237995,roughness:.55,metalness:.45}),U=new P(new B(1.18,.72,2.05),C);U.position.set(0,.62,0),U.castShadow=!0;const O=new P(new B(1.16,.92,.68),F);O.position.set(0,.78,-.82),O.castShadow=!0;const z=new P(new B(.56,.55,.56),F);z.position.set(0,1.24,-.15);const W=new P(new B(1.12,.08,1.38),F);W.position.set(0,2.08,-.12),v.add(U,O,z,W);for(const k of[-.52,.52]){for(const ut of[-.74,.52]){const Mt=new P(new B(.06,1.15,.06),F);Mt.position.set(k,1.5,ut),v.add(Mt)}for(const[ut,Mt]of[[-.72,.28],[.68,.35]]){const Et=new P(new jt(Mt,Mt,.22,12).rotateZ(Math.PI/2),F);Et.position.set(k*1.12,Mt,ut),Et.castShadow=!0,v.add(Et)}const q=new P(new B(.11,2.55,.14),F);q.position.set(k*.68,1.38,1.15);const j=new P(new B(.1,.05,1.18),n.steelRailing);j.position.set(k*.52,.18,1.72),v.add(q,j)}const G=new P(new B(.95,.42,.08),F);G.position.set(0,.38,1.24),v.add(G),o.add(v)}{const _=document.createElement("canvas");_.width=128,_.height=128;const b=_.getContext("2d");b.fillStyle="#9aa0a4",b.fillRect(0,0,128,128);const E=ht=>{let ot=ht;return()=>(ot=ot*16807%2147483647,(ot-1)/2147483646)},R=E(409);for(let ht=0;ht<4;ht++)for(let ot=0;ot<2;ot++){const yt=146+Math.floor(R()*20);b.fillStyle=`rgb(${yt},${yt+2},${yt+4})`,b.fillRect(ot*64+2,ht*32+2,60,28)}for(let ht=0;ht<900;ht++){const ot=115+Math.floor(R()*70);b.fillStyle=`rgba(${ot},${ot},${ot},0.28)`,b.fillRect(R()*128,R()*128,2,2)}const w=new _e(_);w.wrapS=w.wrapT=Pn,w.colorSpace=te,w.repeat.set(1,2);const v=new dt({map:w,roughness:.88,metalness:.02,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),C=[[60.9,326],[59.3,260],[58.3,175],[57.3,100],[62.3,46]];o.add(Hi(C,2.2,t,.22,v,n.curbStone,2.5));for(const ht of[-154,-115,-73,-31]){const ot=Hi([[-32,ht],[-20,ht]],3.2,t,.22,v,n.curbStone,2.5);o.add(ot)}const F=t.getHeight(-14,-203),U=Wi(t,14,-203,28,44,25)+.14,O=14,z=14/O;for(let ht=0;ht<O;ht++){const ot=ht/(O-1),yt=qe.lerp(-14,0,ot),Pt=qe.lerp(F+.16,U-.02,ot),Tt=Math.min(t.getHeight(yt,-203),t.getHeight(yt,-204.8),t.getHeight(yt,-201.2)),zt=Math.min(Tt-1.8,Pt-4),et=Math.max(.6,Pt-zt),st=new P(new B(z+.18,et,3.4),v);st.position.set(yt,zt+et*.5,-203),st.receiveShadow=!0,st.castShadow=!0,o.add(st);for(const L of[-1,1]){const Lt=Pt+.3,nt=Math.max(.8,Lt-zt),gt=new P(new B(z+.2,nt,.28),n.graniteMonument);if(gt.position.set(yt,zt+nt*.5,-203+L*1.82),gt.receiveShadow=!0,gt.castShadow=!0,o.add(gt),ht===0||ht===O-1||ht%3===0){const at=new P(new jt(.035,.035,.85,6),n.blackIronFence);at.position.set(yt,Lt+.42,-203+L*1.82),o.add(at)}}}const W=Math.hypot(14,U-.02-(F+.16)),G=Math.atan2(U-.02-(F+.16),14);for(const ht of[-1,1]){const ot=new P(new jt(.04,.04,W+.2,8),n.blackIronFence);ot.rotation.z=G-Math.PI*.5,ot.position.set(-7,(F+.16+U-.02)*.5+1.12,-203+ht*1.82),o.add(ot)}const k=document.createElement("canvas");k.width=128,k.height=128;const q=k.getContext("2d");q.fillStyle="#5c4937",q.fillRect(0,0,128,128);const j=E(811);for(let ht=0;ht<1600;ht++){const ot=65+Math.floor(j()*48);q.fillStyle=`rgba(${ot},${Math.floor(ot*.78)},${Math.floor(ot*.58)},0.45)`;const yt=1+j()*2.5;q.fillRect(j()*128,j()*128,yt,yt)}const ut=new _e(k);ut.wrapS=ut.wrapT=Pn,ut.colorSpace=te;const Mt=new dt({map:ut,roughness:.97,metalness:0}),Et=-247,J=-195,ft=26;for(let ht=-84;ht<=-34;ht+=8.2){const ot=[],yt=[],Pt=[];for(let et=0;et<=ft;et++){const st=et/ft,L=qe.lerp(Et,J,st),nt=.36*Math.min(1,st/.07,(1-st)/.07),gt=ht-1.65,at=ht-.85,At=ht+.85,vt=ht+1.65;ot.push(gt,t.getHeight(gt,L)-.32,L,at,t.getHeight(at,L)+nt,L,At,t.getHeight(At,L)+nt,L,vt,t.getHeight(vt,L)-.32,L);const I=(L-Et)/6;if(yt.push(0,I,.32,I,.68,I,1,I),et<ft){const A=et*4,Y=(et+1)*4;Pt.push(A+0,Y+0,A+1,A+1,Y+0,Y+1),Pt.push(A+1,Y+1,A+2,A+2,Y+1,Y+2),Pt.push(A+2,Y+2,A+3,A+3,Y+2,Y+3)}}const Tt=new De;Tt.setAttribute("position",new ce(ot,3)),Tt.setAttribute("uv",new ce(yt,2)),Tt.setIndex(Pt),Tt.computeVertexNormals();const zt=new P(Tt,Mt);zt.receiveShadow=!0,zt.castShadow=!0,o.add(zt)}{const Tt=Wi(t,122,152,54,42,3)+.16;c.push({cx:122,cz:152,w:54,d:42,rotDeg:0,y:Tt});const zt=new P(new B(54+.8,10,42+.8),n.retainingWall);zt.position.set(122,Tt-5.02,152),zt.receiveShadow=!0,o.add(zt),o.add(bn(122,152,54,42,0,Tt,n.concreteFlat,6,5));const et=document.createElement("canvas");et.width=256,et.height=512;const st=et.getContext("2d");st.fillStyle="#268a58",st.fillRect(0,0,256,512),st.strokeStyle="rgba(248,250,252,0.92)",st.lineWidth=6,st.strokeRect(20,24,216,464),st.lineWidth=3,st.strokeRect(36,24,184,464),st.beginPath(),st.moveTo(20,256),st.lineTo(236,256),st.moveTo(20,188),st.lineTo(236,188),st.moveTo(20,324),st.lineTo(236,324),st.moveTo(128,24),st.lineTo(128,188),st.moveTo(128,324),st.lineTo(128,488),st.stroke();const L=new _e(et);L.colorSpace=te;const Lt=new dt({map:L,roughness:.78});for(const at of[-16,-5]){const At=new P(new Wt(8.6,16.4).rotateX(-Math.PI/2),Lt);At.position.set(122+at,Tt+.04,152),At.receiveShadow=!0,o.add(At);for(const A of[-1,1]){const Y=new P(new jt(.05,.05,1.55,6),n.blackIronFence);Y.position.set(122+at+A*3.8,Tt+.78,152),o.add(Y)}const vt=new P(new B(7.6,.06,.05),n.whiteCornice);vt.position.set(122+at,Tt+1.52,152);const I=new P(new Wt(7.6,.7),n.chainLinkMesh);I.position.set(122+at,Tt+1.15,152),o.add(vt,I)}const nt=new dt({color:2516392,roughness:.38,metalness:.08}),gt=new wn({color:16054266});for(let at=0;at<2;at++)for(let At=0;At<2;At++){const vt=130.5+At*9,I=144+at*14,A=new P(new B(2.74,.08,1.52),nt);A.position.set(vt,Tt+.78,I),A.castShadow=!0;const Y=new P(new Wt(2.74,.05).rotateX(-Math.PI/2),gt);Y.position.set(vt,Tt+.825,I);const it=new P(new B(.04,.16,1.62),n.whiteCornice);it.position.set(vt,Tt+.9,I);const ct=new P(new B(1.8,.74,.9),n.blackIronFence);ct.position.set(vt,Tt+.37,I),o.add(A,Y,it,ct)}}o.add(Hi([[24,123],[24,129]],9.5,t,.22,v,n.curbStone,2)),o.add(Hi([[-46,56],[-18,56],[-9,48]],4.2,t,.24,v,n.curbStone,2))}const f=t.getHeight(24,348)+.32;o.add(bn(24,358,168,26,0,f,n.asphaltRoad,20,3.2)),o.add(bn(24,344,156,8.5,0,f+.06,n.plazaGranite,16,1));const x=new P(new B(156,.18,.35),n.curbStone);x.position.set(24,f+.09,348.3),o.add(x),xs(o,24,356,0,18,f+.04,u);const m=e.boundary,g=[];for(let _=0;_<m.length-1;_++){const[b,E]=m[_],[R,w]=m[_+1],v=Math.hypot(R-b,w-E),C=Math.max(1,Math.ceil(v/22));for(let F=0;F<C;F++){const U=F/C,O=(F+1)/C,z=b+(R-b)*U,W=E+(w-E)*U,G=b+(R-b)*O,k=E+(w-E)*O,q=(z+G)*.5,j=(W+k)*.5;j>330&&q>-8&&q<58||g.push({mx:q,my:t.getHeight(q,j)+.6,mz:j,len:Math.hypot(G-z,k-W)+.25,rot:-Math.atan2(k-W,G-z)})}}if(g.length>0){const _=new Ae(new B(1,2.2,.45),n.retainingWall,g.length);_.castShadow=!0,_.receiveShadow=!0;const b=new Ne;g.forEach((E,R)=>{b.position.set(E.mx,E.my,E.mz),b.rotation.set(0,E.rot,0),b.scale.set(E.len,1,1),b.updateMatrix(),_.setMatrixAt(R,b.matrix)}),r.add(_)}o.updateMatrixWorld(!0);const p=new Map,y=[];o.traverse(_=>{if(!(_ instanceof P))return;if(Array.isArray(_.material)||_.material.transparent){y.push(_);return}const b=_.material;let E=_.geometry.clone();E.index&&(E=E.toNonIndexed()),E.attributes.normal||E.computeVertexNormals(),E.attributes.uv||E.setAttribute("uv",new Pe(new Float32Array(E.attributes.position.count*2),2));for(const w of Object.keys(E.attributes))w!=="position"&&w!=="normal"&&w!=="uv"&&E.deleteAttribute(w);E.applyMatrix4(_.matrixWorld);let R=p.get(b);R||(R={geos:[],cast:!1,recv:!1},p.set(b,R)),R.geos.push(E),R.cast=R.cast||_.castShadow,R.recv=R.recv||_.receiveShadow});const S=new pe;for(const[_,b]of p){if(!b.geos.length)continue;const E=Oc(b.geos,!1);if(!E)continue;const R=new P(E,_);R.castShadow=b.cast,R.receiveShadow=b.recv,S.add(R)}for(const _ of y){const b=_.clone();b.position.setFromMatrixPosition(_.matrixWorld),b.quaternion.setFromRotationMatrix(_.matrixWorld),b.scale.setFromMatrixScale(_.matrixWorld),S.add(b)}const M=(_,b)=>{let E=t.getHeight(_,b)+.14;for(const R of c){const w=qe.degToRad(-R.rotDeg),v=_-R.cx,C=b-R.cz,F=v*Math.cos(w)-C*Math.sin(w),U=v*Math.sin(w)+C*Math.cos(w);(R.oval?F*F/((R.w*.5+.5)*(R.w*.5+.5))+U*U/((R.d*.5+.5)*(R.d*.5+.5))<=1:Math.abs(F)<=R.w*.5+.6&&Math.abs(U)<=R.d*.5+.6)&&(E=Math.max(E,R.y))}return E};return i.add(S,r),{flags:a,trackY:l,getSurfaceY:M}}function go(i){let t=i>>>0;return()=>(t=t*1664525+1013904223>>>0,t/4294967296)}function xo(i=256){const t=document.createElement("canvas");return t.width=i,t.height=i,[t,t.getContext("2d")]}function vo(i,t){const e=new _e(i);return e.wrapS=e.wrapT=Pn,e.colorSpace=te,e.anisotropy=t,e}function kg(i){const[t,e]=xo(256),n=go(901);e.fillStyle="#486638",e.fillRect(0,0,256,256);for(let x=0;x<420;x++){const m=n()*256,g=n()*256,p=8+n()*22;e.fillStyle=n()>.45?"rgba(92,124,62,0.12)":"rgba(38,58,28,0.16)";for(const y of[-256,0,256])for(const S of[-256,0,256])m+y+p<0||m+y-p>256||g+S+p<0||g+S-p>256||(e.beginPath(),e.arc(m+y,g+S,p,0,Math.PI*2),e.fill())}const s=["#365229","#496b36","#5c7f41","#6a8b48","#2d4422","#758d4d"];for(let x=0;x<9500;x++){const m=n()*256,g=n()*256,p=3+n()*5,y=(n()-.5)*3.2;e.strokeStyle=s[Math.floor(n()*s.length)],e.lineWidth=.8+n()*.9,e.beginPath(),e.moveTo(m,g),e.lineTo(m+y,g-p),e.stroke()}const[o,r]=xo(256),a=go(902);r.fillStyle="#a6a49c",r.fillRect(0,0,256,256);for(let x=0;x<4;x++)for(let m=0;m<4;m++){const g=(a()-.5)*14;r.fillStyle=`rgb(${164+g},${161+g},${153+g})`,r.fillRect(m*64+1,x*64+1,62,62)}for(let x=0;x<6e3;x++){const m=135+Math.round((a()-.5)*58);r.fillStyle=`rgba(${m},${m-2},${m-5},0.35)`,r.fillRect(a()*256,a()*256,2,2)}r.strokeStyle="rgba(72,72,68,0.42)",r.lineWidth=1.8;for(let x=0;x<=256;x+=64)r.beginPath(),r.moveTo(x,0),r.lineTo(x,256),r.stroke(),r.beginPath(),r.moveTo(0,x),r.lineTo(256,x),r.stroke();const[c,l]=xo(256),h=go(903);l.fillStyle="#6b5e4c",l.fillRect(0,0,256,256);for(let x=0;x<500;x++){const m=h()*256,g=h()*256,p=4+h()*16;l.fillStyle=h()>.5?"rgba(130,115,92,0.16)":"rgba(66,54,40,0.20)",l.beginPath(),l.arc(m,g,p,0,Math.PI*2),l.fill()}for(let x=0;x<4500;x++){const m=h()>.35?85+h()*55:140+h()*45;l.fillStyle=`rgba(${m},${m*.9},${m*.74},0.48)`,l.fillRect(h()*256,h()*256,2+h()*2.5,1.5+h()*2)}const[u,d]=xo(256),f=go(904);d.fillStyle="#5f5c54",d.fillRect(0,0,256,256);for(let x=0;x<8;x++){let m=x%2*-22;const g=x*32;for(;m<256;){const p=32+f()*30,y=(f()-.5)*30;d.fillStyle=`rgb(${112+y},${108+y},${98+y})`,d.fillRect(m+2,g+2,p-4,28),m+=p}}for(let x=0;x<3200;x++){const m=70+f()*90;d.fillStyle=`rgba(${m},${m*.97},${m*.9},0.22)`,d.fillRect(f()*256,f()*256,3,2)}return{tGrass:vo(t,i),tPave:vo(o,i),tEarth:vo(c,i),tRock:vo(u,i)}}function Gl(i,t,e,n,s,o,r,a){const c=new De,l=i*t,h=new Float32Array(l*3),u=new Float32Array(l*2),d=new Uint32Array((i-1)*(t-1)*6);let f=0,x=0;for(let g=0;g<t;g++){const p=s+(o-s)*g/(t-1),y=1-(p-a.zMin)/(a.zMax-a.zMin);for(let S=0;S<i;S++){const M=e+(n-e)*S/(i-1),_=(M-a.xMin)/(a.xMax-a.xMin),b=r(M,p);h[f++]=M,h[f++]=b,h[f++]=p,u[x++]=_,u[x++]=y}}let m=0;for(let g=0;g<t-1;g++)for(let p=0;p<i-1;p++){const y=g*i+p,S=y+1,M=y+i,_=M+1;d[m++]=y,d[m++]=M,d[m++]=S,d[m++]=S,d[m++]=M,d[m++]=_}return c.setAttribute("position",new Pe(h,3)),c.setAttribute("uv",new Pe(u,2)),c.setIndex(new Pe(d,1)),c.computeVertexNormals(),c}async function Hg(i,t,e,n){const s=new Ea,[o,r]=await Promise.all([s.loadAsync("./textures/campus_sat.jpg"),s.loadAsync("./textures/outer_sat.jpg")]);o.colorSpace=te,o.anisotropy=n,o.wrapS=o.wrapT=Bn,r.colorSpace=te,r.anisotropy=n,r.wrapS=r.wrapT=Bn;const{tGrass:a,tPave:c,tEarth:l,tRock:h}=kg(n),u=t.outer.meta,d=t.campus.meta,f=Gl(u.nx,u.nz,u.xMin,u.xMax,u.zMin,u.zMax,(S,M)=>{const _=t.getOuterHeight(S,M),b=Math.min(S-d.xMin,d.xMax-S,M-d.zMin,d.zMax-M);if(b>0){const E=t.getCampusHeight(S,M),R=Math.min(1,b/16),w=Math.min(_-1.8,E-4.5);return _-.08+(w-(_-.08))*R}return _-.08},e.outer),x=new dt({color:16777215,roughness:.95,metalness:0,envMapIntensity:.2});x.onBeforeCompile=S=>{S.uniforms.uOuterSat={value:r},S.uniforms.uGrass={value:a},S.uniforms.uPave={value:c},S.uniforms.uEarth={value:l},S.uniforms.uRock={value:h},S.uniforms.uSatBounds={value:new Re(e.outer.xMin,e.outer.zMin,e.outer.xMax,e.outer.zMax)},S.vertexShader=S.vertexShader.replace("#include <common>",`#include <common>
         varying vec3 vTerrainWorldPos;
         varying vec3 vTerrainWorldNormal;`).replace("#include <begin_vertex>",`#include <begin_vertex>
         vec4 twp = modelMatrix * vec4(transformed, 1.0);
         vTerrainWorldPos = twp.xyz;
         vTerrainWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`),S.fragmentShader=S.fragmentShader.replace("#include <common>",`#include <common>
         uniform sampler2D uOuterSat;
         uniform sampler2D uGrass;
         uniform sampler2D uPave;
         uniform sampler2D uEarth;
         uniform sampler2D uRock;
         uniform vec4 uSatBounds;
         varying vec3 vTerrainWorldPos;
         varying vec3 vTerrainWorldNormal;
         float thash(vec2 p) {
           return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
         }
         float tnoise(vec2 p) {
           vec2 i = floor(p); vec2 f = fract(p);
           f = f * f * (3.0 - 2.0 * f);
           return mix(mix(thash(i), thash(i + vec2(1,0)), f.x),
                      mix(thash(i + vec2(0,1)), thash(i + vec2(1,1)), f.x), f.y);
         }`).replace("#include <color_fragment>",`#include <color_fragment>
         vec2 wpXZ = vTerrainWorldPos.xz;
         float n1 = tnoise(wpXZ * 0.015);
         float n2 = tnoise(wpXZ * 0.065);
         float n3 = tnoise(wpXZ * 0.24);
         float macro = n1 * 0.48 + n2 * 0.34 + n3 * 0.18;

         float elev = vTerrainWorldPos.y;
         float slope = clamp(1.0 - vTerrainWorldNormal.y, 0.0, 1.0);
         float canopy = tnoise(wpXZ * 0.16 + vec2(n2 * 1.8, n1 * 1.5));

         vec3 gTex = texture2D(uGrass, wpXZ * 0.085).rgb;
         vec3 pTex = texture2D(uPave, wpXZ * 0.06).rgb;
         vec3 eTex = texture2D(uEarth, wpXZ * 0.08).rgb;
         vec3 rTex = texture2D(uRock, wpXZ * 0.07).rgb;

         // Richer subtropical Wuling Mountain forest depth (darker canopy troughs vs sunlit ridges)
         vec3 vegCol = mix(gTex * vec3(0.30, 0.36, 0.24), gTex * vec3(0.76, 0.80, 0.62), macro * 0.62 + canopy * 0.38);
         vegCol *= mix(0.84, 1.12, smoothstep(0.3, 0.8, canopy));
         vegCol = mix(vegCol, vegCol * vec3(1.10, 1.02, 0.86), smoothstep(85.0, 290.0, elev) * 0.42);

         // Warped organic karst limestone cliff rock with deeper crevice contrast
         float warp = (n1 - 0.5) * 42.0 + (n2 - 0.5) * 16.0;
         float verticalCrack = tnoise(vec2(wpXZ.x * 0.05 + wpXZ.y * 0.05, elev * 0.018));
         float rockVar = clamp(0.5 + 0.5 * sin((elev + warp) * 0.105 + n2 * 3.1) * 0.42 + verticalCrack * 0.48, 0.0, 1.0);
         vec3 rockCol = rTex * mix(0.52, 1.12, rockVar);
         float cliffVeg = smoothstep(0.45, 0.76, n2 * 0.6 + canopy * 0.4) * (1.0 - smoothstep(0.30, 0.58, slope));
         rockCol = mix(rockCol, vegCol * 0.82, cliffVeg * 0.58);
         float rockMask = smoothstep(0.14, 0.33, slope);
         vec3 procCol = mix(vegCol, rockCol, rockMask);

         // East urban district uses tiled weathered concrete/earth instead of raw blurry satellite pixels!
         float eastUrban = smoothstep(230.0, 340.0, wpXZ.x) * (1.0 - smoothstep(0.10, 0.25, slope));
         vec3 urbanCol = mix(pTex * 0.58, mix(eTex * 0.78, vegCol * 1.12, 0.38), smoothstep(0.40, 0.78, n2));
         procCol = mix(procCol, urbanCol, eastUrban * 0.64);

         // Use outerSat ONLY as a single soft semantic vegetation/luminance guide (never raw satellite roofs!)
         vec2 suv = vec2(
           (wpXZ.x - uSatBounds.x) / (uSatBounds.z - uSatBounds.x),
           1.0 - (wpXZ.y - uSatBounds.y) / (uSatBounds.w - uSatBounds.y)
         );
         float ex = min(suv.x, 1.0 - suv.x);
         float ey = min(suv.y, 1.0 - suv.y);
         float satFade = smoothstep(0.0, 0.14, min(ex, ey));
         if (satFade > 0.001) {
           vec3 satAvg = texture2D(uOuterSat, clamp(suv, 0.01, 0.99)).rgb;
           float satGreen = clamp((satAvg.g - 0.5 * (satAvg.r + satAvg.b)) * 4.5 + 0.38, 0.0, 1.0);
           float satLum = dot(satAvg, vec3(0.299, 0.587, 0.114));
           vec3 guided = mix(mix(eTex * 0.74, pTex * 0.66, smoothstep(0.22, 0.45, satLum)), vegCol * 1.14, satGreen);
           guided = mix(guided, rockCol, rockMask);
           procCol = mix(procCol, guided, satFade * 0.68);
         }

         // Canyon floor river hint (Qianjiang River far SW/W trench y < -82m)
         float riverMask = (1.0 - smoothstep(-94.0, -76.0, elev)) * (1.0 - smoothstep(0.08, 0.22, slope));
         procCol = mix(procCol, vec3(0.05, 0.14, 0.16), riverMask * 0.78);
         diffuseColor.rgb = procCol;`)};const m=new P(f,x);m.receiveShadow=!0,m.castShadow=!1,i.add(m);const g=Gl(d.nx,d.nz,d.xMin,d.xMax,d.zMin,d.zMax,(S,M)=>t.getCampusHeight(S,M),e.campus),p=new dt({color:16777215,roughness:.94,metalness:0,envMapIntensity:.22});p.onBeforeCompile=S=>{S.uniforms.uCampusSat={value:o},S.uniforms.uGrass={value:a},S.uniforms.uPave={value:c},S.uniforms.uEarth={value:l},S.uniforms.uRock={value:h},S.vertexShader=S.vertexShader.replace("#include <common>",`#include <common>
varying vec2 vCampusXZ;
varying vec2 vSatUv;
varying float vSlopeY;`).replace("#include <begin_vertex>",`#include <begin_vertex>
         vCampusXZ = (modelMatrix * vec4(transformed, 1.0)).xz;
         vSatUv = uv;
         vSlopeY = normalize(mat3(modelMatrix) * objectNormal).y;`),S.fragmentShader=S.fragmentShader.replace("#include <common>",`#include <common>
         uniform sampler2D uCampusSat;
         uniform sampler2D uGrass;
         uniform sampler2D uPave;
         uniform sampler2D uEarth;
         uniform sampler2D uRock;
         varying vec2 vCampusXZ;
         varying vec2 vSatUv;
         varying float vSlopeY;
         float chash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
         float cnoise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.0-2.0*f);
           return mix(mix(chash(i),chash(i+vec2(1,0)),f.x),mix(chash(i+vec2(0,1)),chash(i+vec2(1,1)),f.x),f.y);}`).replace("#include <map_fragment>",`#include <map_fragment>
         // Soft 5-tap blur of satellite ONLY for semantic zone weights (grass vs paved courtyard vs bare soil)
         vec2 o1 = vec2(0.012, 0.0);
         vec2 o2 = vec2(0.0, 0.008);
         vec3 sMean = (
           texture2D(uCampusSat, vSatUv).rgb * 2.0 +
           texture2D(uCampusSat, clamp(vSatUv + o1, 0.0, 1.0)).rgb +
           texture2D(uCampusSat, clamp(vSatUv - o1, 0.0, 1.0)).rgb +
           texture2D(uCampusSat, clamp(vSatUv + o2, 0.0, 1.0)).rgb +
           texture2D(uCampusSat, clamp(vSatUv - o2, 0.0, 1.0)).rgb
         ) * 0.1666667;

         float nMacro = cnoise(vCampusXZ * 0.032);
         float nMid   = cnoise(vCampusXZ * 0.13);
         float nFine  = cnoise(vCampusXZ * 0.58);

         // Crisp world-space PBR surface layers (rotated anti-tile blend on grass)
         mat2 gRot = mat2(0.8, -0.6, 0.6, 0.8);
         vec3 grassCol = mix(
           texture2D(uGrass, vCampusXZ * 0.16).rgb,
           texture2D(uGrass, gRot * vCampusXZ * 0.068 + vec2(0.37, 0.19)).rgb,
           smoothstep(0.28, 0.72, nMacro) * 0.48
         );
         vec3 paveCol  = texture2D(uPave,  vCampusXZ * 0.125).rgb * 0.88;
         vec3 earthCol = texture2D(uEarth, vCampusXZ * 0.17).rgb * 0.84;
         vec3 rockCol  = texture2D(uRock,  vCampusXZ * 0.14).rgb * 0.82;

         // Deeper natural botanical hue variation across campus lawns
         grassCol *= mix(vec3(0.68, 0.76, 0.62), vec3(1.04, 0.98, 0.82), nMacro * 0.65 + nMid * 0.35);

         // Semantic blend weights from soft satellite mean (zero raw satellite pixels shown!)
         float satGreen = (sMean.g - 0.5 * (sMean.r + sMean.b)) * 5.2;
         float satLum   = dot(sMean, vec3(0.299, 0.587, 0.114));
         float satWarm  = (sMean.r - sMean.b) * 3.0;

         float vegW   = smoothstep(-0.02, 0.14, satGreen + (nMid - 0.5) * 0.08);
         float soilW  = smoothstep(0.18, 0.42, satWarm) * (1.0 - vegW * 0.7) * smoothstep(0.08, 0.30, 1.0 - satLum);
         float paveW  = clamp((1.0 - vegW) * (1.0 - soilW * 0.65) * smoothstep(0.14, 0.36, satLum), 0.0, 1.0);
         float slopeW = 1.0 - smoothstep(0.76, 0.94, vSlopeY);

         // Keep wooded west hillside & lawn edges naturally grassy even in dark shadows
         vegW = max(vegW, smoothstep(0.02, 0.14, nMacro) * smoothstep(0.0, -70.0, vCampusXZ.x) * 0.65);

         // Combine crisp 3D materials smoothly
         vec3 flatCol = mix(earthCol, paveCol, paveW);
         flatCol = mix(flatCol, grassCol, clamp(vegW, 0.0, 1.0));
         // Grounding earth transition strip at bottom of steep retaining cut slopes
         float bankEdge = smoothstep(0.05, 0.32, slopeW) * (1.0 - smoothstep(0.55, 0.9, slopeW));
         vec3 col = mix(flatCol, earthCol * 0.78, bankEdge * 0.48);
         col = mix(col, rockCol, smoothstep(0.24, 0.66, slopeW));

         // Stronger micro-AO & natural weathering variation
         float ao = 0.79 + 0.27 * nFine;
         diffuseColor.rgb = col * ao;`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
         float slopeR = 1.0 - smoothstep(0.76, 0.94, vSlopeY);
         roughnessFactor = mix(0.95, 0.78, slopeR * 0.55);`)};const y=new P(g,p);return y.receiveShadow=!0,y.castShadow=!1,i.add(y),{outerMesh:m,campusMesh:y}}async function Gg(){const i=document.getElementById("loading-bar"),t=document.getElementById("loading-label"),e=(v,C)=>{i.style.width=`${v}%`,t.textContent=C},n=document.getElementById("game-canvas"),s=Qm(n);e(25,"正在读取真实高程地形…");const{heightfield:o,satBounds:r,osmRoads:a}=await Hc();e(45,"正在生成材质与大气天空…");const c=fg(s.maxAniso);let l=null;const h=Gm(s,v=>{c.setNightFactor(v),l?.setNightFactor(v)});e(62,"正在构建峡谷地形与卫星地表…"),await Hg(s.scene,o,r,s.maxAniso),e(76,"正在建造校园建筑与运动场…");const{flags:u,getSurfaceY:d}=Bg(s.scene,o,a,c,s.maxAniso),{solarAnchors:f,acAnchors:x}=Lg(s.scene,o,c,s.maxAniso);e(90,"正在种植植被与初始化交互…"),l=Fg(s.scene,o,c,f,x,s.maxAniso,d),l.setNightFactor(h.getNightFactor());const m=new mg(o),g=new ig,p=new sg(s.camera,n,o,g,d),y=new eg,S=new pg(o.originElevASL,{onTod:v=>h.setTimeOfDay(v),onToggleMode:()=>p.toggleMode(),onToggleTouchMode:()=>p.toggleTouchDragMode(),onJoystick:(v,C)=>p.setJoystick(v,C),onToggleLabels:()=>m.toggle(),onToggleAudio:()=>y.toggle(),onLandmark:v=>{const C=To[v];C&&p.jumpToLandmark(C,!1)},onZoom:v=>p.zoomBy(v,140),onJumpPoint:(v,C)=>p.jumpToPoint(v,C)});S.setLabelsVisible(m.isVisible()),S.setTouchDragMode(p.touchDragMode),window.addEventListener("keydown",v=>{(v.key==="l"||v.key==="L")&&S.setLabelsVisible(m.toggle())}),p.onModeChange=v=>S.setMode(v),p.onTouchModeChange=v=>S.setTouchDragMode(v),p.onLandmarkKey=v=>{const C=To[v];C&&(S.setActiveLandmark(v),p.jumpToLandmark(C,!1))},S.setMode(p.mode);let M=60;window.__cqvitDebug={setView:(v,C,F)=>p.setRawView(v,C,F),setTod:v=>{S.setActiveTod(v),h.setTimeOfDay(v)},setLabels:v=>{m.setVisible(v),S.setLabelsVisible(v)},setTouchMode:v=>p.setTouchDragMode(v),setJoystick:(v,C)=>p.setJoystick(v,C),goLandmark:(v,C=!0)=>{const F=To[v];F&&(S.setActiveLandmark(v),p.jumpToLandmark(F,C))},getStats:()=>({triangles:s.renderer.info.render.triangles,calls:s.renderer.info.render.calls,fps:Math.round(M),pos:[Math.round(p.pos.x*10)/10,Math.round(p.pos.y*10)/10,Math.round(p.pos.z*10)/10],yaw:Math.round(p.yaw*1e3)/1e3,pitch:Math.round(p.pitch*1e3)/1e3,mode:p.mode,touchMode:p.touchDragMode})},e(100,"准备就绪"),setTimeout(()=>S.show(),180);let _=performance.now(),b=0,E=0,R=0;const w=v=>{requestAnimationFrame(w);const C=Math.max(1,v-_),F=Math.min(.05,C/1e3);_=v,s.recordFrameMs(C),b+=C,E++,(E===1||b>=400)&&(M=E*1e3/b,b=0,E=0);const U=v*.001,O=p.update(F);h.update(U,O),s.updateShadowFollow(O,p.mode),l?.update(U,F);for(const z of u){const W=z.geo.attributes.position;for(let G=0;G<W.count;G++){const k=W.getX(G),q=W.getY(G),j=k/3.2,ut=Math.sin(U*3.8-k*1.9+z.phase)*.22*j+Math.cos(U*2.1+q)*.06*j;W.setZ(G,z.baseZ[G]+ut)}W.needsUpdate=!0}R++%3===0&&S.update(O.x,O.y,O.z,p.yaw),s.render(),m.update(s.camera,window.innerWidth,window.innerHeight,p.mode==="walk")};requestAnimationFrame(w)}Gg().catch(i=>{console.error("Failed to bootstrap cqvit-3d:",i);const t=document.getElementById("loading-label");t&&(t.textContent=`加载出错：${i instanceof Error?i.message:String(i)}`)});
