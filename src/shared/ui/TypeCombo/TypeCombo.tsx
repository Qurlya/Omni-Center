import { useState, useRef, useEffect } from "react";
import styles from "./TypeCombo.module.scss";
import { KNOWN_TYPES } from "@/entities/apiEndpoint/lib/constants";

interface TypeComboProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}

export function TypeCombo({ value, onChange, placeholder }: TypeComboProps) {
    const [ open, setOpen ] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div ref={ containerRef } className={ styles.container }>
            <input
                className={ styles.input }
                value={ value }
                onChange={ (e) => onChange(e.target.value) }
                onFocus={ () => setOpen(true) }
                onClick={ () => setOpen(true) }
                placeholder={ placeholder ?? "тип…" }
            />
            {open && (
                <div className={ styles.dropdown }>
                    {KNOWN_TYPES.map((t) => (
                        <div
                            key={ t }
                            className={ styles.dropdownItem }
                            onMouseDown={ (e) => {
                                e.preventDefault(); // prevent input blur
                                onChange(t);
                                setOpen(false);
                            } }
                        >
                            {t}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
