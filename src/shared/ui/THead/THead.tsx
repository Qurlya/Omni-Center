import styles from "./THead.module.scss";

interface THeadProps {
  columns: string[];
  gridTemplate?: string;
}

export function THead({ columns, gridTemplate }: THeadProps) {
    return (
        <div
            className={ styles.thead }
            style={ gridTemplate ? { gridTemplateColumns: gridTemplate } : {} }
        >
            {columns.map((c, i) => (
                <span key={ i } className={ styles.label }>
                    {c}
                </span>
            ))}
        </div>
    );
}
