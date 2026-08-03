import { useState, useMemo, useEffect, useCallback } from "react";
import styles from "./ApiConfigurationPage.module.scss";
import { ApiSettingsPanel } from "@/widgets/ApiSettingsPanel/ApiSettingsPanel";
import { ApiPreviewPanel } from "@/widgets/ApiPreviewPanel/ApiPreviewPanel";
import { KNOWN_TYPES, INIT_PARAMS, INIT_ENTITY, INIT_RESP, mkParam, mkEF, mkRF } from "@/entities/apiEndpoint/lib/constants";
import type { Param, EntityField, RespField } from "@/entities/apiEndpoint/model/types";

export default function ApiConfigurationPage() {
    const loadState = (key: string, defaultVal: any) => {
        try {
            const saved = localStorage.getItem(`api_config_${key}`);
            return saved ? JSON.parse(saved) : defaultVal;
        } catch {
            return defaultVal;
        }
    };

    const [ method, setMethod ] = useState(() => loadState("method", "POST"));
    const [ path, setPath ] = useState(() => loadState("path", ""));
    const [ description, setDescription ] = useState(() => loadState("description", ""));

    const [ params, setParams ] = useState<Param[]>(() => loadState("params", INIT_PARAMS));
    const [ entityTables, setEntityTables ] = useState<Record<string, EntityField[]>>(() => loadState("entityTables", INIT_ENTITY));
    const [ hiddenEntities, setHiddenEntities ] = useState<Record<string, boolean>>(() => loadState("hiddenEntities", {}));
    const [ respFields, setRespFields ] = useState<RespField[]>(() => loadState("respFields", INIT_RESP));

    const [ reqFilledByBackend, setReqFilledByBackend ] = useState(() => loadState("reqFilledByBackend", false));
    const [ respFilledByFront, setRespFilledByFront ] = useState(() => loadState("respFilledByFront", false));

    const [ exampleMode, setExampleMode ] = useState<"auto" | "manual">(() => loadState("exampleMode", "auto"));
    const [ exampleValues, setExampleValues ] = useState<Record<string, string>>(() => loadState("exampleValues", {}));
    const [ manualExample, setManualExample ] = useState(() => loadState("manualExample", ""));

    const [ respExampleMode, setRespExampleMode ] = useState<"auto" | "manual">(() => loadState("respExampleMode", "auto"));
    const [ respExampleValues, setRespExampleValues ] = useState<Record<string, string>>(() => loadState("respExampleValues", {}));
    const [ respManualExample, setRespManualExample ] = useState(() => loadState("respManualExample", ""));


    useEffect(() => {
        localStorage.setItem("api_config_method", JSON.stringify(method));
        localStorage.setItem("api_config_path", JSON.stringify(path));
        localStorage.setItem("api_config_description", JSON.stringify(description));
        localStorage.setItem("api_config_params", JSON.stringify(params));
        localStorage.setItem("api_config_entityTables", JSON.stringify(entityTables));
        localStorage.setItem("api_config_hiddenEntities", JSON.stringify(hiddenEntities));
        localStorage.setItem("api_config_respFields", JSON.stringify(respFields));
        localStorage.setItem("api_config_reqFilledByBackend", JSON.stringify(reqFilledByBackend));
        localStorage.setItem("api_config_respFilledByFront", JSON.stringify(respFilledByFront));
        localStorage.setItem("api_config_exampleMode", JSON.stringify(exampleMode));
        localStorage.setItem("api_config_exampleValues", JSON.stringify(exampleValues));
        localStorage.setItem("api_config_manualExample", JSON.stringify(manualExample));
        localStorage.setItem("api_config_respExampleMode", JSON.stringify(respExampleMode));
        localStorage.setItem("api_config_respExampleValues", JSON.stringify(respExampleValues));
        localStorage.setItem("api_config_respManualExample", JSON.stringify(respManualExample));
    }, [ method, path, description, params, entityTables, hiddenEntities, respFields, reqFilledByBackend, respFilledByFront, exampleMode, exampleValues, manualExample, respExampleMode, respExampleValues, respManualExample ]);

    const clearAll = () => {
        if (confirm("Очистить все данные?")) {
            setMethod("POST"); setPath(""); setDescription("");
            setParams(INIT_PARAMS); setEntityTables(INIT_ENTITY); setHiddenEntities({});
            setRespFields(INIT_RESP);
            setReqFilledByBackend(false); setRespFilledByFront(false);
            setExampleMode("auto"); setExampleValues({}); setManualExample("");
            setRespExampleMode("auto"); setRespExampleValues({}); setRespManualExample("");
        }
    };

    const clearParams = () => {
        if (confirm("Очистить параметры запроса?")) {
            setParams(INIT_PARAMS);
            setExampleValues({});
            setManualExample("");
        }
    };

    const clearResp = () => {
        if (confirm("Очистить параметры ответа?")) {
            setRespFields(INIT_RESP);
            setRespExampleValues({});
            setRespManualExample("");
        }
    };

    const getBaseType = (t: string) => {
        const base = t.replace(/\[\]/g, "").replace(/\?/g, "").toLowerCase().trim();
        if (base === "str") return "string";
        if (base === "int") return "integer";
        if (base === "bool") return "boolean";
        return t.replace(/\[\]/g, "").replace(/\?/g, "").trim();
    };

    const customTypes = useMemo(() => {
        const s = new Set<string>();
        const processType = (t: string) => {
            const base = getBaseType(t);
            if (base && !KNOWN_TYPES.includes(base.toLowerCase())) s.add(base);
        };
        params.forEach((p) => processType(p.type));
        respFields.forEach((f) => processType(f.type));
        Object.values(entityTables).flat().forEach((ef) => processType(ef.type));
        return s;
    }, [ params, respFields, entityTables ]);

    const updateParam = (id: string, field: keyof Param, value: string) => {
        setParams((prev) => prev.map((p) => {
            if (p.id !== id) return p;
            const updated = { ...p, [field]: value };
            if (field === "type" && value) {
                const base = getBaseType(value);
                if (!KNOWN_TYPES.includes(base.toLowerCase())) {
                    setEntityTables((et) => et[base] ? et : { ...et, [base]: [ mkEF() ] });
                }
            }
            return updated;
        }));
    };
    const addParam = () => setParams((prev) => [ ...prev, mkParam() ]);
    const removeParam = (id: string) => setParams((prev) => prev.filter((p) => p.id !== id));
    const moveParam = (id: string, dir: -1 | 1) => {
        setParams((prev) => {
            const idx = prev.findIndex((p) => p.id === id);
            if (idx < 0 || idx + dir < 0 || idx + dir >= prev.length) return prev;
            const arr = [ ...prev ];
            const temp = arr[idx];
            arr[idx] = arr[idx + dir];
            arr[idx + dir] = temp;
            return arr;
        });
    };

    const updateEF = (type: string, id: string, field: keyof EntityField, value: string | boolean) => {
        setEntityTables((prev) => {
            const updatedList = (prev[type] ?? []).map((f) => {
                if (f.id !== id) return f;
                const updated = { ...f, [field]: value };
                if (field === "type" && typeof value === "string") {
                    const base = getBaseType(value);
                    if (!KNOWN_TYPES.includes(base.toLowerCase())) {
                        // Create nested entity table if it doesn't exist
                        if (!prev[base]) {
                            return updated;
                        }
                    }
                }
                return updated;
            });
            return { ...prev, [type]: updatedList };
        });
    };
    const addEF = (type: string) => setEntityTables((prev) => ({ ...prev, [type]: [ ...(prev[type] ?? []), mkEF() ] }));
    const removeEF = (type: string, id: string) => setEntityTables((prev) => ({ ...prev, [type]: (prev[type] ?? []).filter((f) => f.id !== id) }));
    const toggleEntityHidden = (type: string) => setHiddenEntities((prev) => ({ ...prev, [type]: !prev[type] }));

    const updateRF = (id: string, field: keyof RespField, value: string) => {
        setRespFields((prev) => prev.map((f) => {
            if (f.id !== id) return f;
            const updated = { ...f, [field]: value };
            if (field === "type" && value) {
                const base = getBaseType(value);
                if (!KNOWN_TYPES.includes(base.toLowerCase())) {
                    setEntityTables((et) => et[base] ? et : { ...et, [base]: [ mkEF() ] });
                }
            }
            return updated;
        }));
    };
    const addRF = () => setRespFields((prev) => [ ...prev, mkRF() ]);
    const removeRF = (id: string) => setRespFields((prev) => prev.filter((f) => f.id !== id));
    const moveRF = (id: string, dir: -1 | 1) => {
        setRespFields((prev) => {
            const idx = prev.findIndex((f) => f.id === id);
            if (idx < 0 || idx + dir < 0 || idx + dir >= prev.length) return prev;
            const arr = [ ...prev ];
            const temp = arr[idx];
            arr[idx] = arr[idx + dir];
            arr[idx + dir] = temp;
            return arr;
        });
    };

    const generateJson = useCallback((fields: {name: string, type: string, id: string}[], values: Record<string, string>) => {
        const obj: Record<string, unknown> = {};
        fields.filter((f) => f.name).forEach((f) => {
            const raw = values[f.id];
            const isArray = f.type.includes("[]");
            const baseT = getBaseType(f.type).toLowerCase();

            const parseVal = (v: string) => {
                if (v === "true") return true;
                if (v === "false") return false;
                if (!isNaN(Number(v)) && v.trim() !== "") return Number(v);
                if (v === "null") return null;
                return v;
            };

            if (raw !== undefined && raw !== "") {
                if (isArray && raw.includes(",")) obj[f.name] = raw.split(",").map((v) => parseVal(v.trim()));
                else obj[f.name] = isArray ? [ parseVal(raw) ] : parseVal(raw);
            } else {
                const getDefault = (t: string) => {
                    if (t === "integer" || t === "number" || t === "int") return 1;
                    if (t === "boolean" || t === "bool") return true;
                    if (t === "array") return [];
                    if (t === "null") return null;
                    if (!KNOWN_TYPES.includes(t)) {
                        const nested: Record<string, unknown> = {};
                        (entityTables[t] ?? []).forEach((ef) => {
                            if (!ef.field) return;
                            const efBase = getBaseType(ef.type).toLowerCase();
                            const efIsArr = ef.type.includes("[]");
                            nested[ef.field] = efIsArr ? [ getDefault(efBase) ] : getDefault(efBase);
                        });
                        return nested;
                    }
                    return "string";
                };
                obj[f.name] = isArray ? [ getDefault(baseT) ] : getDefault(baseT);
            }
        });
        return obj;
    }, [ entityTables ]);

    const markdown = useMemo(() => {
        const L: string[] = [];

        L.push(`## ${method} ${path || "/path"}`);
        L.push("");
        if (description) { L.push(description); L.push(""); }

        // Custom entities
        customTypes.forEach((typeName) => {
            if (hiddenEntities[typeName]) return;
            const fields = entityTables[typeName];
            if (!fields?.length) return;
            L.push(`#### Структура \`${typeName}\``);
            L.push("");
            L.push("| Поле | Тип | Описание |");
            L.push("|------|-----|----------|");
            fields.forEach((f) => {
                L.push(`| \`${f.field || "—"}\` | \`${f.type || "—"}\` | ${f.description || "—"} |`);
            });
            L.push("");
        });

        // Request params
        L.push("### Параметры запроса");
        L.push("");
        if (reqFilledByBackend) {
            L.push("> ℹ️ Данные заполняются бекендом");
        } else {
            if (params.length > 0) {
                L.push("| Имя | Тип | Описание |");
                L.push("|-----|-----|----------|");
                params.forEach((p) => {
                    L.push(`| \`${p.name || "—"}\` | \`${p.type || "—"}\` | ${p.description || "—"} |`);
                });
            } else {
                L.push("*Нет параметров*");
            }
        }

        L.push("");
        L.push("### Ответ");
        L.push("");
        if (respFilledByFront) {
            L.push("> ℹ️ Данные заполняются фронтендом");
        } else {
            if (respFields.length > 0) {
                L.push("| Поле | Тип | Описание |");
                L.push("|------|-----|----------|");
                respFields.forEach((f) => {
                    L.push(`| \`${f.field || "—"}\` | \`${f.type || "—"}\` | ${f.description || "—"} |`);
                });
            } else {
                L.push("*Нет полей ответа*");
            }
        }

        if (!reqFilledByBackend) {
            L.push("");
            L.push("### Пример запроса");
            L.push("");
            if (exampleMode === "auto") {
                const obj = generateJson(params.map((p) => ({ name: p.name, type: p.type, id: p.id })), exampleValues);
                L.push("```json");
                L.push(JSON.stringify(obj, null, 2));
                L.push("```");
            } else {
                L.push("```json");
                L.push(manualExample || "{\n  \n}");
                L.push("```");
            }
        }

        if (!respFilledByFront) {
            L.push("");
            L.push("### Пример ответа");
            L.push("");
            if (respExampleMode === "auto") {
                const obj = generateJson(respFields.map((f) => ({ name: f.field, type: f.type, id: f.id })), respExampleValues);
                L.push("```json");
                L.push(JSON.stringify(obj, null, 2));
                L.push("```");
            } else {
                L.push("```json");
                L.push(respManualExample || "{\n  \n}");
                L.push("```");
            }
        }

        return L.join("\n");
    }, [ method, path, description, params, entityTables, customTypes, hiddenEntities, respFields, reqFilledByBackend, respFilledByFront, exampleMode, exampleValues, manualExample, respExampleMode, respExampleValues, respManualExample, generateJson ]);

    const getExampleJson = (type: "req" | "resp") => {
        if (type === "req") {
            return exampleMode === "auto" ? JSON.stringify(generateJson(params.map((p) => ({ name: p.name, type: p.type, id: p.id })), exampleValues), null, 2) : manualExample;
        } else {
            return respExampleMode === "auto" ? JSON.stringify(generateJson(respFields.map((f) => ({ name: f.field, type: f.type, id: f.id })), respExampleValues), null, 2) : respManualExample;
        }
    };

    return (
        <div className={ styles.container }>
            <ApiSettingsPanel
                method={ method } setMethod={ setMethod }
                path={ path } setPath={ setPath }
                description={ description } setDescription={ setDescription }
                params={ params } updateParam={ updateParam } addParam={ addParam } removeParam={ removeParam } moveParam={ moveParam }
                reqFilledByBackend={ reqFilledByBackend } setReqFilledByBackend={ setReqFilledByBackend }
                customTypes={ customTypes } entityTables={ entityTables }
                hiddenEntities={ hiddenEntities } toggleEntityHidden={ toggleEntityHidden }
                updateEF={ updateEF } removeEF={ removeEF } addEF={ addEF }
                respFields={ respFields } updateRF={ updateRF } removeRF={ removeRF } addRF={ addRF } moveRF={ moveRF }
                respFilledByFront={ respFilledByFront } setRespFilledByFront={ setRespFilledByFront }
                exampleMode={ exampleMode } setExampleMode={ setExampleMode }
                exampleValues={ exampleValues } setExampleValues={ setExampleValues }
                manualExample={ manualExample } setManualExample={ setManualExample }
                respExampleMode={ respExampleMode } setRespExampleMode={ setRespExampleMode }
                respExampleValues={ respExampleValues } setRespExampleValues={ setRespExampleValues }
                respManualExample={ respManualExample } setRespManualExample={ setRespManualExample }
                getExampleJson={ getExampleJson }
                clearAll={ clearAll } clearParams={ clearParams } clearResp={ clearResp }
            />
            <ApiPreviewPanel markdown={ markdown } />
        </div>
    );
}
