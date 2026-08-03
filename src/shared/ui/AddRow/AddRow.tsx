import styles from "./AddRow.module.scss";

interface AddRowProps {
  onClick: () => void;
  label?: string;
}

export function AddRow({ onClick, label }: AddRowProps) {
    return (
        <button className={ styles.btn } onClick={ onClick }>
            <span className={ styles.icon }>+</span>
            {label ?? "Добавить строку"}
        </button>
    );
}
