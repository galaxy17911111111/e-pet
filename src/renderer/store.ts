import { create } from "zustand";
import type { PetSnapshot } from "../shared/types";
interface UiState { snapshot:PetSnapshot|null; setSnapshot:(snapshot:PetSnapshot)=>void }
export const useUiStore=create<UiState>((set)=>({snapshot:null,setSnapshot:(snapshot)=>set({snapshot})}));
