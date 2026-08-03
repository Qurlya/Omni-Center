import { useState } from "react";
import styles from "./ApiPreviewPanel.module.scss";
import { MarkdownDisplay } from "@/shared/ui/MarkdownDisplay/MarkdownDisplay";

interface ApiPreviewPanelProps {
  markdown: string;
}

export function ApiPreviewPanel({ markdown }: ApiPreviewPanelProps) {
    const [ rightView, setRightView ] = useState<"preview" | "markdown">("preview");
    const [ copied, setCopied ] = useState(false);

    const copyMd = () => {
        try {
            const ta = document.createElement("textarea");
            ta.value = markdown;
            ta.style.cssText = "position:fixed;top:-9999px;left:-9999px;opacity:0";
            document.body.appendChild(ta);
            ta.focus();
            ta.select();
            document.execCommand("copy");
            document.body.removeChild(ta);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            navigator.clipboard?.writeText(markdown).then(() => {
                setCopied(true); setTimeout(() => setCopied(false), 2000);
            }).catch(() => {});
        }
    };

    return (
        <div className={ styles.panel }>
            {/* Right panel toolbar */}
            <div className={ styles.toolbar }>
                <div className={ styles.tabsContainer }>
                    {([ "preview", "markdown" ] as const).map((view, i) => {
                        const active = rightView === view;
                        return (
                            <button
                                key={ view }
                                onClick={ () => setRightView(view) }
                                className={ `${styles.tabBtn} ${active ? styles.tabBtnActive : ""} ${i === 0 ? styles.tabBtnFirst : ""}` }
                            >
                                {view === "preview" ? "Превью" : "Markdown"}
                            </button>
                        );
                    })}
                </div>

                <button onClick={ copyMd } className={ `${styles.copyBtn} ${copied ? styles.copyBtnSuccess : ""}` }>
                    <span style={ { fontSize: 12 } }>{copied ? "✓" : "⎘"}</span>
                    {copied ? "Скопировано!" : "Скопировать"}
                </button>
            </div>

            {/* Panel content */}
            <div className={ styles.contentScroll }>
                {rightView === "preview" ? (
                    <div className={ styles.previewContent }>
                        <MarkdownDisplay md={ markdown } />
                    </div>
                ) : (
                    <div className={ styles.markdownContentWrapper }>
                        <div className={ styles.langBadge }>
                            <span className={ styles.langBadgeText }>markdown</span>
                        </div>
                        <pre className={ styles.pre }>
                            {markdown}
                        </pre>
                    </div>
                )}
            </div>
        </div>
    );
}
