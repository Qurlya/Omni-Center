import styles from "./FilledByToggle.module.scss";
import type { FilledBy } from "@/entities/apiEndpoint/model/types";

interface FilledByToggleProps {
  value: FilledBy;
  onChange: (v: FilledBy) => void;
}

export function FilledByToggle({ value, onChange }: FilledByToggleProps) {
    return (
        <div className={ styles.toggleContainer }>
            <span className={ styles.label }>Заполняется:</span>
            {([ "frontend", "backend" ] as const).map((opt) => {
                const active = value === opt;
                return (
                    <label key={ opt } className={ styles.radioLabel }>
                        <input
                            type="checkbox"
                            checked={ active }
                            onChange={ () => onChange(active ? "none" : opt) }
                            className={ styles.checkbox }
                        />
                        <span className={ `${styles.text} ${active ? styles.activeText : ""}` }>
                            {opt === "frontend" ? "Фронт" : "Бэк"}
                        </span>
                    </label>
                );
            })}
        </div>
    );
}
