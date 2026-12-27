import{an as Ke,ai as Le,ao as ye,a3 as W,ap as Qe,ab as xe,ac as Fe,g as _,al as je,aq as ae,ar as Re,V as Ye,as as re,G as oe,at as X,au as Ze,f as q,Y as et,ad as tt,ae as nt,af as it,Z as at,W as He,av as rt,y as ot,A as st,B as Te,C as Ne,w as ct}from"./spin-69yd9cXc.js";import{createCutView as lt}from"./brain-CS3aQXEj.js";import"./preload-helper-ckwbz45p.js";const Ce=new xe,ee=new _;class Ge extends Ke{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type="LineSegmentsGeometry";const e=[-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],n=[-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],o=[0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5];this.setIndex(o),this.setAttribute("position",new Le(e,3)),this.setAttribute("uv",new Le(n,2))}applyMatrix4(e){const n=this.attributes.instanceStart,o=this.attributes.instanceEnd;return n!==void 0&&(n.applyMatrix4(e),o.applyMatrix4(e),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let n;e instanceof Float32Array?n=e:Array.isArray(e)&&(n=new Float32Array(e));const o=new ye(n,6,1);return this.setAttribute("instanceStart",new W(o,3,0)),this.setAttribute("instanceEnd",new W(o,3,3)),this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let n;e instanceof Float32Array?n=e:Array.isArray(e)&&(n=new Float32Array(e));const o=new ye(n,6,1);return this.setAttribute("instanceColorStart",new W(o,3,0)),this.setAttribute("instanceColorEnd",new W(o,3,3)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new Qe(e.geometry)),this}fromLineSegments(e){const n=e.geometry;return this.setPositions(n.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new xe);const e=this.attributes.instanceStart,n=this.attributes.instanceEnd;e!==void 0&&n!==void 0&&(this.boundingBox.setFromBufferAttribute(e),Ce.setFromBufferAttribute(n),this.boundingBox.union(Ce))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Fe),this.boundingBox===null&&this.computeBoundingBox();const e=this.attributes.instanceStart,n=this.attributes.instanceEnd;if(e!==void 0&&n!==void 0){const o=this.boundingSphere.center;this.boundingBox.getCenter(o);let c=0;for(let r=0,s=e.count;r<s;r++)ee.fromBufferAttribute(e,r),c=Math.max(c,o.distanceToSquared(ee)),ee.fromBufferAttribute(n,r),c=Math.max(c,o.distanceToSquared(ee));this.boundingSphere.radius=Math.sqrt(c),isNaN(this.boundingSphere.radius)&&console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.",this)}}toJSON(){}applyMatrix(e){return console.warn("THREE.LineSegmentsGeometry: applyMatrix() has been renamed to applyMatrix4()."),this.applyMatrix4(e)}}re.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new Ye(1,1)},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}};ae.line={uniforms:Re.merge([re.common,re.fog,re.line]),vertexShader:`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		void trimSegment( const in vec4 start, inout vec4 end ) {

			// trim end segment so it terminates between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column
			float nearEstimate = - 0.5 * b / a;

			float alpha = ( nearEstimate - start.z ) / ( end.z - start.z );

			end.xyz = mix( start.xyz, end.xyz, alpha );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? dashScale * instanceDistanceStart : dashScale * instanceDistanceEnd;
				vUv = uv;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					trimSegment( start, end );

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					trimSegment( end, start );

				}

			}

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = normalize( mix( start.xyz, end.xyz, 0.5 ) );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;
				clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,fragmentShader:`
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			float alpha = opacity;

			#ifdef WORLD_UNITS

				// Find the closest points on the view ray and the line segment
				vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
				vec3 lineDir = worldEnd - worldStart;
				vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

				vec3 p1 = worldStart + lineDir * params.x;
				vec3 p2 = rayEnd * params.y;
				vec3 delta = p1 - p2;
				float len = length( delta );
				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`};class Ve extends je{static get type(){return"LineMaterial"}constructor(e){super({uniforms:Re.clone(ae.line.uniforms),vertexShader:ae.line.vertexShader,fragmentShader:ae.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(e)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return"WORLD_UNITS"in this.defines}set worldUnits(e){e===!0?this.defines.WORLD_UNITS="":delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return"USE_DASH"in this.defines}set dashed(e){e===!0!==this.dashed&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH="":delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return"USE_ALPHA_TO_COVERAGE"in this.defines}set alphaToCoverage(e){this.defines&&(e===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),e===!0?this.defines.USE_ALPHA_TO_COVERAGE="":delete this.defines.USE_ALPHA_TO_COVERAGE)}}const he=new X,De=new _,Oe=new _,h=new X,v=new X,U=new X,ve=new _,we=new q,w=new Ze,Pe=new _,te=new xe,ne=new Fe,B=new X;let L,P;function Ie(a,e,n){return B.set(0,0,-e,1).applyMatrix4(a.projectionMatrix),B.multiplyScalar(1/B.w),B.x=P/n.width,B.y=P/n.height,B.applyMatrix4(a.projectionMatrixInverse),B.multiplyScalar(1/B.w),Math.abs(Math.max(B.x,B.y))}function dt(a,e){const n=a.matrixWorld,o=a.geometry,c=o.attributes.instanceStart,r=o.attributes.instanceEnd,s=Math.min(o.instanceCount,c.count);for(let i=0,f=s;i<f;i++){w.start.fromBufferAttribute(c,i),w.end.fromBufferAttribute(r,i),w.applyMatrix4(n);const y=new _,m=new _;L.distanceSqToSegment(w.start,w.end,m,y),m.distanceTo(y)<P*.5&&e.push({point:m,pointOnLine:y,distance:L.origin.distanceTo(m),object:a,face:null,faceIndex:i,uv:null,uv1:null})}}function ft(a,e,n){const o=e.projectionMatrix,r=a.material.resolution,s=a.matrixWorld,i=a.geometry,f=i.attributes.instanceStart,y=i.attributes.instanceEnd,m=Math.min(i.instanceCount,f.count),g=-e.near;L.at(1,U),U.w=1,U.applyMatrix4(e.matrixWorldInverse),U.applyMatrix4(o),U.multiplyScalar(1/U.w),U.x*=r.x/2,U.y*=r.y/2,U.z=0,ve.copy(U),we.multiplyMatrices(e.matrixWorldInverse,s);for(let z=0,J=m;z<J;z++){if(h.fromBufferAttribute(f,z),v.fromBufferAttribute(y,z),h.w=1,v.w=1,h.applyMatrix4(we),v.applyMatrix4(we),h.z>g&&v.z>g)continue;if(h.z>g){const x=h.z-v.z,p=(h.z-g)/x;h.lerp(v,p)}else if(v.z>g){const x=v.z-h.z,p=(v.z-g)/x;v.lerp(h,p)}h.applyMatrix4(o),v.applyMatrix4(o),h.multiplyScalar(1/h.w),v.multiplyScalar(1/v.w),h.x*=r.x/2,h.y*=r.y/2,v.x*=r.x/2,v.y*=r.y/2,w.start.copy(h),w.start.z=0,w.end.copy(v),w.end.z=0;const F=w.closestPointToPointParameter(ve,!0);w.at(F,Pe);const I=et.lerp(h.z,v.z,F),O=I>=-1&&I<=1,$=ve.distanceTo(Pe)<P*.5;if(O&&$){w.start.fromBufferAttribute(f,z),w.end.fromBufferAttribute(y,z),w.start.applyMatrix4(s),w.end.applyMatrix4(s);const x=new _,p=new _;L.distanceSqToSegment(w.start,w.end,p,x),n.push({point:p,pointOnLine:x,distance:L.origin.distanceTo(p),object:a,face:null,faceIndex:z,uv:null,uv1:null})}}}class ut extends oe{constructor(e=new Ge,n=new Ve({color:Math.random()*16777215})){super(e,n),this.isLineSegments2=!0,this.type="LineSegments2"}computeLineDistances(){const e=this.geometry,n=e.attributes.instanceStart,o=e.attributes.instanceEnd,c=new Float32Array(2*n.count);for(let s=0,i=0,f=n.count;s<f;s++,i+=2)De.fromBufferAttribute(n,s),Oe.fromBufferAttribute(o,s),c[i]=i===0?0:c[i-1],c[i+1]=c[i]+De.distanceTo(Oe);const r=new ye(c,2,1);return e.setAttribute("instanceDistanceStart",new W(r,1,0)),e.setAttribute("instanceDistanceEnd",new W(r,1,1)),this}raycast(e,n){const o=this.material.worldUnits,c=e.camera;c===null&&!o&&console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.');const r=e.params.Line2!==void 0&&e.params.Line2.threshold||0;L=e.ray;const s=this.matrixWorld,i=this.geometry,f=this.material;P=f.linewidth+r,i.boundingSphere===null&&i.computeBoundingSphere(),ne.copy(i.boundingSphere).applyMatrix4(s);let y;if(o)y=P*.5;else{const g=Math.max(c.near,ne.distanceToPoint(L.origin));y=Ie(c,g,f.resolution)}if(ne.radius+=y,L.intersectsSphere(ne)===!1)return;i.boundingBox===null&&i.computeBoundingBox(),te.copy(i.boundingBox).applyMatrix4(s);let m;if(o)m=P*.5;else{const g=Math.max(c.near,te.distanceToPoint(L.origin));m=Ie(c,g,f.resolution)}te.expandByScalar(m),L.intersectsBox(te)!==!1&&(o?dt(this,n):ft(this,c,n))}onBeforeRender(e){const n=this.material.uniforms;n&&n.resolution&&(e.getViewport(he),this.material.uniforms.resolution.value.set(he.z,he.w))}}const pt={size:[440,352],mid:[0,180],z:[-650,-492],n:16,cols:4,cell:[500,400]},mt={aorta:14168623,pulmonary_artery:4879062,heart_left_ventricle:11024948,heart_right_ventricle:12740186,heart_atria:14258563},ht=matchMedia("(prefers-reduced-motion: reduce)").matches;let We;const Se=()=>We||(We=(async()=>{const a=await fetch("/media/veritomix/heart/flow.bin");if(!a.ok)throw new Error(`flow ${a.status}`);const e=await new Response(a.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(),n=new DataView(e).getUint32(0,!0),o=JSON.parse(new TextDecoder().decode(new Uint8Array(e,4,n))),c=(s,i,f)=>new s(e,4+n+i,f),r=o.parts.map(s=>{const i=new st;return i.setAttribute("position",new Te(Float32Array.from(c(Int16Array,s.p,s.v*3),f=>f/100),3)),i.setIndex(new Te(c(Uint16Array,s.i,s.f*3),1)),i.computeVertexNormals(),{g:i,name:s.name,color:mt[s.name]}});return{head:o,parts:r,at:c}})().catch(a=>{throw We=null,a})),ke=({head:a,parts:e})=>{const[n,o,c]=a.turn,r=new q().set(...n,0,...o,0,...c,0,0,0,0,1).setPosition(0,0,0).invert(),s=new q().makeTranslation(...a.from).multiply(r).multiply(new q().makeTranslation(...a.to.map(i=>-i)));return e.map(i=>({...i,g:i.g.clone().applyMatrix4(s)}))};async function St(){const a=new He;return ke(await Se()).forEach(e=>a.add(new oe(e.g,new ct({color:e.color,roughness:.42})))),a.quaternion.setFromRotationMatrix(new q().makeBasis(new _(-1,0,0),new _(0,0,1),new _(0,1,0))),a}const bt=async(a,e)=>lt(a,e,{grid:pt,parts:ke(await Se()),shift:[0,575,-190],view:[470,330]}),ie=[[0,1850024],[.3,2078425],[.6,15914571],[1,16730670]].map(([a,e])=>[a,new Ne(e)]),vt=(a,e,n)=>{let o=1;for(;o<ie.length-1&&a>ie[o][0];)o++;const[c,r]=ie[o-1],[s,i]=ie[o],f=Math.min(1,Math.max(0,(a-c)/(s-c)));e[n]=r.r+(i.r-r.r)*f,e[n+1]=r.g+(i.g-r.g)*f,e[n+2]=r.b+(i.b-r.b)*f},wt=90,ge=3.4;async function _t(a){const e=await Se(),{head:n,parts:o,at:c}=e,r=n.scans[0],[s,i,f]=r.matrix,y=r.fov,m=r.count,g=c(Uint8Array,r.voxels,m*3),z=c(Int8Array,r.v,r.frames*3*m),J=new Int32Array(s*i*f).fill(-1);for(let t=0;t<m;t++)J[(g[t*3]*i+g[t*3+1])*f+g[t*3+2]]=t;const D=new tt({alpha:!0,antialias:!0});D.toneMapping=nt,D.domElement.setAttribute("aria-hidden","true"),a.append(D.domElement);const F=new it,I=new at(-1,1,1,-1,-800,800),O=new He;F.add(O);const $=(t,l)=>new je({transparent:!0,depthWrite:!1,uniforms:{c:{value:new Ne(t)},k:{value:l}},vertexShader:"varying vec3 n; void main(){ n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:"uniform vec3 c; uniform float k; varying vec3 n; void main(){ float f = pow(1. - abs(normalize(n).z), 2.); gl_FragColor = vec4(c, .035 + f * k); }"});o.forEach(t=>{const l=new oe(t.g,t.name==="aorta"?$(12574975,.6):$(t.color,.34));l.renderOrder=t.name==="aorta"?3:1,O.add(l)}),n.planes.forEach(t=>{const l=new oe(new rt(t.r+4,.9,8,64),new ot({color:16765773}));l.position.set(...t.at),l.quaternion.setFromUnitVectors(new _(0,0,1),new _(...t.n)),l.renderOrder=4,O.add(l)});const x=1500,p=8,T=new Float32Array(x*p*3),j=new Float32Array(x*p*3),se=new Float32Array(x),ce=[0,0,0],K=new Float32Array(x*(p-1)*6),Q=new Float32Array(x*(p-1)*6),R=new Ge;R.setPositions(K),R.setColors(Q);const le=new ut(R,new Ve({vertexColors:!0,linewidth:2.6,transparent:!0,depthWrite:!1,depthTest:!1,toneMapped:!1,opacity:.92}));le.frustumCulled=!1,le.renderOrder=2,O.add(le);const be=t=>{const l=Math.floor(Math.random()*m)*3,u=[0,1,2].map(d=>((g[l+d]+Math.random())/r.matrix[d]-.5)*y[d]);for(let d=0;d<p;d++)T.set(u,(t*p+d)*3);se[t]=.5+Math.random()*1.6};for(let t=0;t<x;t++)be(t);const qe=(t,l,u,d)=>{const b=Math.floor((t/y[0]+.5)*s),M=Math.floor((l/y[1]+.5)*i),A=Math.floor((u/y[2]+.5)*f),S=b<0||M<0||A<0||b>=s||M>=i||A>=f?-1:J[(b*i+M)*f+A];if(S<0)return!1;const E=d*r.frames-.5,V=Math.floor(E),Be=E-V,Je=(V+r.frames)%r.frames*3*m,$e=(V+1)%r.frames*3*m;for(let k=0;k<3;k++)ce[k]=(z[Je+k*m+S]*(1-Be)+z[$e+k*m+S]*Be)*r.venc/127;return!0};let C=.2,H=0,de=0,fe=!ht,_e=!1,ue=()=>{},pe=0,Me=0;const me=t=>{const l=t/ge*(r.frames*r.frame_ms/1e3);for(let u=0;u<x;u++){const d=u*p*3;if(se[u]-=t/ge,se[u]<=0||!qe(T[d],T[d+1],T[d+2],C)){be(u);continue}T.copyWithin(d+3,d,d+(p-1)*3),j.copyWithin(d+3,d,d+(p-1)*3);for(let b=0;b<3;b++)T[d+b]+=ce[b]*10*l;vt(Math.hypot(...ce)/wt,j,d)}for(let u=0,d=0,b=0;u<x;u++)for(let M=p-2;M>=0;M--)for(const A of[M,M+1]){const S=(u*p+A)*3;K[d++]=T[S],K[d++]=T[S+1],K[d++]=T[S+2];const E=1-.85*(A/(p-1));Q[b++]=j[S]*E,Q[b++]=j[S+1]*E,Q[b++]=j[S+2]*E}R.attributes.instanceStart.data.needsUpdate=R.attributes.instanceColorStart.data.needsUpdate=!0},Y=()=>{O.rotation.set(.12,pe+.32*Math.sin(Me*.35),0),D.render(F,I)},Ae=t=>{const l=Math.min(.05,(t-de)/1e3);de=t,Me+=l,C=(C+l/ge)%1,me(l),Y(),ue(C),H=requestAnimationFrame(Ae)},Ee=()=>{cancelAnimationFrame(H),H=0,fe&&_e&&(de=performance.now(),H=requestAnimationFrame(Ae))},ze=()=>{const t=a.clientWidth,l=a.clientHeight;if(!t||!l)return;D.setPixelRatio(Math.min(devicePixelRatio,1.75)),D.setSize(t,l,!1);const u=Math.min(l/262,t/200);Object.assign(I,{left:-t/u/2,right:t/u/2,top:l/u/2-30,bottom:-l/u/2-30}),I.updateProjectionMatrix(),Y()};for(let t=0;t<12;t++)me(.03);new ResizeObserver(ze).observe(a),ze(),new IntersectionObserver(t=>{_e=t.at(-1).isIntersecting,Ee()}).observe(a);let N=null;a.addEventListener("pointerdown",t=>{N=[t.clientX,pe],a.setPointerCapture(t.pointerId)}),a.addEventListener("pointermove",t=>{N&&(pe=N[1]+(t.clientX-N[0])*.01,H||Y())}),["pointerup","pointercancel"].forEach(t=>a.addEventListener(t,()=>{N=null}));const Z=document.createElement("canvas");Z.width=s,Z.height=i;const Ue=Z.getContext("2d"),G=Ue.createImageData(s,i),Xe=(t,l)=>{const u=n.scans[l],d=c(Int8Array,u.phase,u.frames*s*i),b=Math.min(u.frames-1,Math.floor(C*u.frames))*s*i;for(let A=0;A<s;A++)for(let S=0;S<i;S++){const E=((i-1-S)*s+A)*4,V=d[b+A*i+S]+128;G.data[E]=G.data[E+1]=G.data[E+2]=V,G.data[E+3]=255}Ue.putImageData(G,0,0);const M=t.getContext("2d");M.imageSmoothingEnabled=!0,M.imageSmoothingQuality="high",M.drawImage(Z,0,0,t.width,t.height)};return{scans:n.scans,paintPhase:Xe,get t(){return C},onTick(t){ue=t,t(C)},play(t){fe=t,Ee()},get on(){return fe},set(t){C=t,me(.02),Y(),ue(C)}}}export{pt as CHEST,wt as FAST,_t as createFlow,bt as createHeartCut,St as heartModel};
