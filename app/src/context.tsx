import {createContext,useContext,type Dispatch,type SetStateAction} from 'react'
import {fresh, type Progress} from './store.ts'
export const Shared=createContext<{s:Progress,set:Dispatch<SetStateAction<Progress>>,saved:boolean,importKey:number,restart:()=>void}>({s:fresh(),set:()=>{},saved:true,importKey:0,restart:()=>{}})
export const useProgress=()=>useContext(Shared)
export const route=(name:string)=>{window.location.hash=name}
