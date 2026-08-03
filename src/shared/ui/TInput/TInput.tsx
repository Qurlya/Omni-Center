import type { CSSProperties } from "react";
import styles from "./TInput.module.scss";

interface TInputProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  mono?: boolean;
  style?: CSSProperties;
}

export function TInput({
    value, onChange, placeholder, mono, style,
}: TInputProps) {
    return (
        <input
            className={ `${styles.input} ${mono ? styles.mono : ""}` }
            value={ value }
            onChange={ (e) => onChange(e.target.value) }
            placeholder={ placeholder }
            style={ style }
        />
    );
}
