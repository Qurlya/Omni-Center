import styles from "./IconBtn.module.scss";

interface IconBtnProps {
  onClick: () => void;
  title?: string;
  icon: string;
  disabled?: boolean;
}

export function IconBtn({ onClick, title, icon, disabled }: IconBtnProps) {
    return (
        <button
            className={ styles.btn }
            onClick={ onClick }
            title={ title }
            disabled={ disabled }
            style={ { opacity: disabled ? 0.3 : 1, cursor: disabled ? "default" : "pointer" } }
        >
            {icon}
        </button>
    );
}
