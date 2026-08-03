import type { ReactNode } from "react";
import styles from "./SectionHeader.module.scss";

interface SectionHeaderProps {
  title: string;
  children?: ReactNode;
}

export function SectionHeader({ title, children }: SectionHeaderProps) {
    return (
        <div className={ styles.header }>
            <span className={ styles.title }>{title}</span>
            {children}
        </div>
    );
}
