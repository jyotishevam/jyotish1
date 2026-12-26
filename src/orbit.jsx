import React,{useRef,useState,useMemo,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Canvas,useFrame} from '@react-three/fiber'
import * as T from 'three'
function Orbit({r,tilt,angle,speed,size,tint,phase}){
 const ref=useRef(),pivot=useRef()
 useFrame((_,dt)=>{pivot.current.rotation.z+=dt*speed;ref.current.rotation.z+=dt*speed*.21})
 return <group ref={ref} rotation={[0,0,angle]}>
 <group rotation={[tilt,0,0]}>
 {[0,.032].map((d,i)=><mesh key={i}><torusGeometry args={[r+d,i?.002:.006,6,180]}/><meshStandardMaterial color="#ffd291" metalness={.55} roughness={.38} emissive="#815638" transparent opacity={i?.5:.85}/></mesh>)}
 <group ref={pivot} rotation={[0,0,phase]}><mesh position={[r,0,0]}><sphereGeometry args={[size,40,28]}/><meshStandardMaterial color={tint} metalness={.33} roughness={.44}/></mesh>
 <mesh position={[-r,0,0]}><sphereGeometry args={[.027,12,12]}/><meshBasicMaterial color="#ffe6a7"/></mesh></group></group></group>
}
function System({aim}){
 const root=useRef(),dust=useRef()
 const dots=useMemo(()=>Float32Array.from({length:innerWidth<700?540:1350},()=>Math.random()*6-3),[])
 useFrame((_,dt)=>{
 root.current.rotation.y+=(-aim[0]*.35-root.current.rotation.y)*Math.min(1,dt*4)
 root.current.rotation.x+=(aim[1]*.35-root.current.rotation.x)*Math.min(1,dt*4)
 dust.current.rotation.z+=dt*.045
 })
 return <group ref={root}>
 <ambientLight intensity={.32}/><directionalLight position={[-4,6,4]} intensity={3.2} color="#fff3d9"/><pointLight intensity={9} color="#ffc897" position={[0,0,.6]}/>
 <mesh position={[0,0,-.01]}><circleGeometry args={[1.94,128]}/><meshBasicMaterial colorWrite={false}/></mesh>
 <Orbit r={2.43} tilt={1.04} angle={.52} speed={.22} phase={.34} size={.12} tint="#e4a37a"/>
 <Orbit r={2.36} tilt={-1.2} angle={-.88} speed={-.255} phase={3.36} size={.092} tint="#9ec1e9"/>
 <Orbit r={2.18} tilt={.28} angle={1.5} speed={.26} phase={1.84} size={.058} tint="#ffcb82"/>
 <points ref={dust}><bufferGeometry><bufferAttribute attach="attributes-position" args={[dots,3]}/></bufferGeometry>
 <shaderMaterial transparent depthWrite={false} blending={T.AdditiveBlending} vertexShader={`varying float v;void main(){v=fract(abs(position.x*27.));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=1.+4.*v;}`} fragmentShader={`varying float v;void main(){float a=max(0.,1.-length(gl_PointCoord-.5)*2.);gl_FragColor=vec4(1.,.82,.61,v*a*a);}`}/></points>
 </group>
}
function Scene({el,aim}){
 const [running,set]=useState(true)
 useEffect(()=>{let visible=true;const sync=()=>set(visible&&!document.hidden&&!document.querySelector('dialog[open]'))
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
 observer.observe(el);document.addEventListener('visibilitychange',sync)
 const modal=new MutationObserver(sync);modal.observe(document.querySelector('dialog'),{attributes:true})
 return ()=>{observer.disconnect();modal.disconnect();document.removeEventListener('visibilitychange',sync)}},[])
 return <Canvas orthographic camera={{position:[0,0,7],zoom:el.clientWidth/5.4}} onCreated={({camera})=>{new ResizeObserver(()=>{camera.zoom=el.clientWidth/5.4;camera.updateProjectionMatrix()}).observe(el)}} frameloop={running?'always':'never'} dpr={[1,innerWidth<700?1:1.5]} gl={{alpha:true,antialias:true}}><System aim={aim}/></Canvas>
}
export function mount(el,aim){createRoot(el).render(<Scene el={el} aim={aim}/>)}
