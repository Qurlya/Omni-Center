import { useRef, useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import styles from "./ApiSettingsPanel.module.scss";
import { SectionHeader } from "@/shared/ui/SectionHeader/SectionHeader";
import { TInput } from "@/shared/ui/TInput/TInput";
import { TypeCombo } from "@/shared/ui/TypeCombo/TypeCombo";
import { IconBtn } from "@/shared/ui/IconBtn/IconBtn";
import { AddRow } from "@/shared/ui/AddRow/AddRow";
import { THead } from "@/shared/ui/THead/THead";
import type { Param, EntityField, RespField } from "@/entities/apiEndpoint/model/types";
import { METHOD_COLORS } from "@/entities/apiEndpoint/lib/constants";

interface ApiSettingsPanelProps {
  method: string;
  setMethod: (v: string) => void;
  path: string;
  setPath: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;

  params: Param[];
  updateParam: (id: string, field: keyof Param, value: string) => void;
  addParam: () => void;
  removeParam: (id: string) => void;
  moveParam: (id: string, dir: -1 | 1) => void;
  reqFilledByBackend: boolean;
  setReqFilledByBackend: (v: boolean) => void;

  customTypes: Set<string>;
  entityTables: Record<string, EntityField[]>;
  hiddenEntities: Record<string, boolean>;
  toggleEntityHidden: (type: string) => void;
  updateEF: (type: string, id: string, field: keyof EntityField, value: string | boolean) => void;
  removeEF: (type: string, id: string) => void;
  addEF: (type: string) => void;

  respFields: RespField[];
  updateRF: (id: string, field: keyof RespField, value: string) => void;
  removeRF: (id: string) => void;
  addRF: () => void;
  moveRF: (id: string, dir: -1 | 1) => void;
  respFilledByFront: boolean;
  setRespFilledByFront: (v: boolean) => void;

  exampleMode: "auto" | "manual";
  setExampleMode: (v: "auto" | "manual") => void;
  exampleValues: Record<string, string>;
  setExampleValues: Dispatch<SetStateAction<Record<string, string>>>;
  manualExample: string;
  setManualExample: (v: string) => void;

  respExampleMode: "auto" | "manual";
  setRespExampleMode: (v: "auto" | "manual") => void;
  respExampleValues: Record<string, string>;
  setRespExampleValues: Dispatch<SetStateAction<Record<string, string>>>;
  respManualExample: string;
  setRespManualExample: (v: string) => void;

  getExampleJson: (type: "req" | "resp") => string;
  clearAll: () => void;
  clearParams: () => void;
  clearResp: () => void;
}

export function ApiSettingsPanel(props: ApiSettingsPanelProps) {
    const methodRef = useRef<HTMLDivElement>(null);
    const [ methodOpen, setMethodOpen ] = useState(false);
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (methodRef.current && !methodRef.current.contains(event.target as Node)) {
                setMethodOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const currentMethodColor = METHOD_COLORS[props.method] || METHOD_COLORS.GET;

    return (
        <div className={ styles.panel }>
            <div className={ styles.content }>

                {/* Method & Path */}
                <div className={ styles.card }>
                    <SectionHeader title="Маршрут" />
                    <div className={ styles.row }>
                        <div className={ styles.methodSelector } ref={ methodRef }>
                            <button
                                className={ styles.methodBtn }
                                style={ {
                                    color: currentMethodColor.text,
                                    backgroundColor: currentMethodColor.bg,
                                    borderColor: currentMethodColor.border,
                                } }
                                onClick={ () => setMethodOpen(!methodOpen) }
                            >
                                {props.method} ▾
                            </button>
                            {methodOpen && (
                                <div className={ styles.dropdown }>
                                    {Object.keys(METHOD_COLORS).map((m) => (
                                        <div
                                            key={ m }
                                            className={ styles.dropdownItem }
                                            style={ { color: METHOD_COLORS[m].text } }
                                            onClick={ () => { props.setMethod(m); setMethodOpen(false); } }
                                        >
                                            {m}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        <div className={ styles.pathInputWrapper }>
                            <TInput
                                value={ props.path }
                                onChange={ props.setPath }
                                placeholder="/api/v1/resource"
                                mono
                            />
                        </div>
                    </div>
                </div>

                {/* Description */}
                <div className={ styles.card }>
                    <SectionHeader title="Описание" />
                    <div className={ styles.descWrapper }>
                        <textarea
                            className={ styles.textarea }
                            value={ props.description }
                            onChange={ (e) => props.setDescription(e.target.value) }
                            placeholder="Описание эндпоинта..."
                            rows={ 2 }
                        />
                    </div>
                </div>

                {/* Custom Entities */}
                {Array.from(props.customTypes).map((typeName) => {
                    const isHidden = props.hiddenEntities[typeName];
                    return (
                        <div key={ typeName } className={ styles.card }>
                            <SectionHeader title={ `Структура ${typeName}` }>
                                <label className={ styles.checkboxLabel }>
                                    <input type="checkbox" checked={ isHidden } onChange={ () => props.toggleEntityHidden(typeName) } />
                                    Скрыть таблицу
                                </label>
                            </SectionHeader>
                            {!isHidden && (
                                <div className={ styles.table }>
                                    <THead columns={ [ "Поле", "Тип", "Описание", "" ] } gridTemplate="1.5fr 1fr 3fr auto" />
                                    <div className={ styles.tbody }>
                                        {(props.entityTables[typeName] ?? []).map((f) => (
                                            <div key={ f.id } className={ styles.tr } style={ { gridTemplateColumns: "1.5fr 1fr 3fr auto" } }>
                                                <TInput value={ f.field } onChange={ (v) => props.updateEF(typeName, f.id, "field", v) } placeholder="Поле" mono />
                                                <TypeCombo value={ f.type } onChange={ (v) => props.updateEF(typeName, f.id, "type", v) } />
                                                <TInput value={ f.description } onChange={ (v) => props.updateEF(typeName, f.id, "description", v) } placeholder="Описание" />
                                                <div className={ styles.actions }>
                                                    <IconBtn icon="✕" onClick={ () => props.removeEF(typeName, f.id) } />
                                                </div>
                                            </div>
                                        ))}
                                        <AddRow onClick={ () => props.addEF(typeName) } label="Добавить поле" />
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}

                {/* Request Params */}
                <div className={ styles.card }>
                    <SectionHeader title="Параметры запроса">
                        <div className={ styles.sectionHeaderActions }>
                            <button className={ styles.clearBtnInline } onClick={ props.clearParams }>Очистить</button>
                            <label className={ styles.checkboxLabel }>
                                <input
                                    type="checkbox"
                                    checked={ props.reqFilledByBackend }
                                    onChange={ (e) => props.setReqFilledByBackend(e.target.checked) }
                                />
                                Заполняет бекенд
                            </label>
                        </div>
                    </SectionHeader>

                    {!props.reqFilledByBackend && (
                        <div className={ styles.table }>
                            <THead columns={ [ "Имя", "Тип", "Описание", "" ] } gridTemplate="1.5fr 1fr 3fr auto" />
                            <div className={ styles.tbody }>
                                {props.params.map((p, i) => (
                                    <div key={ p.id } className={ styles.tr } style={ { gridTemplateColumns: "1.5fr 1fr 3fr auto" } }>
                                        <TInput value={ p.name } onChange={ (v) => props.updateParam(p.id, "name", v) } placeholder="Имя" mono />
                                        <TypeCombo value={ p.type } onChange={ (v) => props.updateParam(p.id, "type", v) } />
                                        <TInput value={ p.description } onChange={ (v) => props.updateParam(p.id, "description", v) } placeholder="Описание" />
                                        <div className={ styles.actions }>
                                            <IconBtn icon="↑" onClick={ () => props.moveParam(p.id, -1) } disabled={ i === 0 } />
                                            <IconBtn icon="↓" onClick={ () => props.moveParam(p.id, 1) } disabled={ i === props.params.length - 1 } />
                                            <IconBtn icon="✕" onClick={ () => props.removeParam(p.id) } />
                                        </div>
                                    </div>
                                ))}
                                <AddRow onClick={ props.addParam } label="Добавить параметр" />
                            </div>
                        </div>
                    )}


                </div>

                {/* Response Params */}
                <div className={ styles.card }>
                    <SectionHeader title="Ответ">
                        <div className={ styles.sectionHeaderActions }>
                            <button className={ styles.clearBtnInline } onClick={ props.clearResp }>Очистить</button>
                            <label className={ styles.checkboxLabel }>
                                <input
                                    type="checkbox"
                                    checked={ props.respFilledByFront }
                                    onChange={ (e) => props.setRespFilledByFront(e.target.checked) }
                                />
                                Заполняет фронт
                            </label>
                        </div>
                    </SectionHeader>

                    {!props.respFilledByFront && (
                        <div className={ styles.table }>
                            <THead columns={ [ "Поле", "Тип", "Описание", "" ] } gridTemplate="1.5fr 1fr 3fr auto" />
                            <div className={ styles.tbody }>
                                {props.respFields.map((f, i) => (
                                    <div key={ f.id } className={ styles.tr } style={ { gridTemplateColumns: "1.5fr 1fr 3fr auto" } }>
                                        <TInput value={ f.field } onChange={ (v) => props.updateRF(f.id, "field", v) } placeholder="Поле" mono />
                                        <TypeCombo value={ f.type } onChange={ (v) => props.updateRF(f.id, "type", v) } />
                                        <TInput value={ f.description } onChange={ (v) => props.updateRF(f.id, "description", v) } placeholder="Описание" />
                                        <div className={ styles.actions }>
                                            <IconBtn icon="↑" onClick={ () => props.moveRF(f.id, -1) } disabled={ i === 0 } />
                                            <IconBtn icon="↓" onClick={ () => props.moveRF(f.id, 1) } disabled={ i === props.respFields.length - 1 } />
                                            <IconBtn icon="✕" onClick={ () => props.removeRF(f.id) } />
                                        </div>
                                    </div>
                                ))}
                                <AddRow onClick={ props.addRF } label="Добавить поле" />
                            </div>
                        </div>
                    )}
                </div>

                {/* Request Example */}
                {!props.reqFilledByBackend && (
                    <div className={ styles.card }>
                        <div className={ styles.exampleHeader }>
                            <span className={ styles.exampleTitle }>Пример запроса</span>
                            <div className={ styles.exampleActions }>
                                <div className={ styles.exampleTabs }>
                                    <button className={ `${styles.exTab} ${props.exampleMode === "auto" ? styles.exTabActive : ""}` } onClick={ () => props.setExampleMode("auto") }>Авто</button>
                                    <button className={ `${styles.exTab} ${props.exampleMode === "manual" ? styles.exTabActive : ""}` } onClick={ () => props.setExampleMode("manual") }>Вручную</button>
                                </div>
                            </div>
                        </div>

                        {props.exampleMode === "auto" ? (
                            <div className={ styles.autoExampleBox }>
                                {props.params.filter((p) => p.name).length === 0 ? (
                                    <div className={ styles.emptyExample }>Нет параметров для заполнения</div>
                                ) : (
                                    props.params.filter((p) => p.name).map((p) => (
                                        <div key={ p.id } className={ styles.autoExampleRow }>
                                            <div className={ styles.autoExampleLabel }>{p.name} <span className={ styles.autoExampleType }>{p.type}</span></div>
                                            <div className={ styles.autoExampleInput }>
                                                <TInput
                                                    value={ props.exampleValues[p.id] ?? "" }
                                                    onChange={ (v) => props.setExampleValues((prev) => ({ ...prev, [p.id]: v })) }
                                                    placeholder="Авто"
                                                    mono
                                                />
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        ) : (
                            <textarea
                                className={ styles.manualTextarea }
                                value={ props.manualExample }
                                onChange={ (e) => props.setManualExample(e.target.value) }
                                placeholder="Введите JSON..."
                                spellCheck={ false }
                            />
                        )}
                    </div>
                )}

                {/* Response Example */}
                {!props.respFilledByFront && (
                    <div className={ styles.card }>
                        <div className={ styles.exampleHeader }>
                            <span className={ styles.exampleTitle }>Пример ответа</span>
                            <div className={ styles.exampleActions }>
                                <div className={ styles.exampleTabs }>
                                    <button className={ `${styles.exTab} ${props.respExampleMode === "auto" ? styles.exTabActive : ""}` } onClick={ () => props.setRespExampleMode("auto") }>Авто</button>
                                    <button className={ `${styles.exTab} ${props.respExampleMode === "manual" ? styles.exTabActive : ""}` } onClick={ () => props.setRespExampleMode("manual") }>Вручную</button>
                                </div>
                            </div>
                        </div>

                        {props.respExampleMode === "auto" ? (
                            <div className={ styles.autoExampleBox }>
                                {props.respFields.filter((f) => f.field).length === 0 ? (
                                    <div className={ styles.emptyExample }>Нет полей для заполнения</div>
                                ) : (
                                    props.respFields.filter((f) => f.field).map((f) => (
                                        <div key={ f.id } className={ styles.autoExampleRow }>
                                            <div className={ styles.autoExampleLabel }>{f.field} <span className={ styles.autoExampleType }>{f.type}</span></div>
                                            <div className={ styles.autoExampleInput }>
                                                <TInput
                                                    value={ props.respExampleValues[f.id] ?? "" }
                                                    onChange={ (v) => props.setRespExampleValues((prev) => ({ ...prev, [f.id]: v })) }
                                                    placeholder="Авто"
                                                    mono
                                                />
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        ) : (
                            <textarea
                                className={ styles.manualTextarea }
                                value={ props.respManualExample }
                                onChange={ (e) => props.setRespManualExample(e.target.value) }
                                placeholder="Введите JSON..."
                                spellCheck={ false }
                            />
                        )}
                    </div>
                )}

                <div className={ styles.bottomActions }>
                    <button className={ styles.clearBtnGlobal } onClick={ props.clearAll }>
                        ✕ Очистить всё
                    </button>
                </div>

            </div>
        </div>
    );
}
