import type { Param, EntityField, RespField } from "../model/types";

export const KNOWN_TYPES = [ "string", "number", "integer", "boolean", "null" ];

export const METHOD_COLORS: Record<string, { bg: string; text: string; border: string }> = {
    GET:    { bg: "rgba(152,195,121,0.14)", text: "#98c379", border: "rgba(152,195,121,0.35)" },
    POST:   { bg: "rgba(97,175,239,0.14)", text: "#61afef", border: "rgba(97,175,239,0.35)" },
    PUT:    { bg: "rgba(229,192,123,0.14)", text: "#e5c07b", border: "rgba(229,192,123,0.35)" },
    DELETE: { bg: "rgba(224,108,117,0.14)", text: "#e06c75", border: "rgba(224,108,117,0.35)" },
    PATCH:  { bg: "rgba(198,120,221,0.14)", text: "#c678dd", border: "rgba(198,120,221,0.35)" },
};

let _id = 100;
export const uid = () => String(++_id);

export const mkParam = (): Param => ({ id: uid(), name: "", type: "string", description: "" });
export const mkEF = (): EntityField => ({ id: uid(), field: "", type: "string", description: "" });
export const mkRF = (): RespField => ({ id: uid(), field: "", type: "string", description: "" });

export const INIT_PARAMS: Param[] = [];

export const INIT_ENTITY: Record<string, EntityField[]> = {};

export const INIT_RESP: RespField[] = [];
