export interface Param {
  id: string;
  name: string;
  type: string;
  description: string;
}

export interface EntityField {
  id: string;
  field: string;
  type: string;
  description: string;
}

export interface RespField {
  id: string;
  field: string;
  type: string;
  description: string;
}

export type FilledBy = "none" | "frontend" | "backend";
