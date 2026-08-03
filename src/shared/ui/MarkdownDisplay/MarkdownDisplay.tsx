import { useState } from "react";
import type { ReactNode } from "react";
import styles from "./MarkdownDisplay.module.scss";

interface MarkdownDisplayProps {
  md: string;
}

export function MarkdownDisplay({ md }: MarkdownDisplayProps) {
    const lines = md.split("\n");
    const els: ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
        const line = lines[i];
        if (line.startsWith("## ")) {
            els.push(
                <h2 key={ i } className={ styles.h2 }>
                    {renderInline(line.slice(3))}
                </h2>,
            );
        } else if (line.startsWith("### ")) {
            els.push(
                <h3 key={ i } className={ styles.h3 }>
                    {renderInline(line.slice(4))}
                </h3>,
            );
        } else if (line.startsWith("#### ")) {
            els.push(
                <h4 key={ i } className={ styles.h4 }>
                    {renderInline(line.slice(5))}
                </h4>,
            );
        } else if (line.startsWith("> ")) {
            els.push(
                <blockquote key={ i } className={ styles.blockquote }>
                    {renderInline(line.slice(2))}
                </blockquote>,
            );
        } else if (line.startsWith("```")) {
            const lang = line.slice(3).trim();
            const codeLines: string[] = [];
            i++;
            while (i < lines.length && !lines[i].startsWith("```")) {
                codeLines.push(lines[i]);
                i++;
            }
            els.push(<CodeBlock key={ i } lang={ lang } codeLines={ codeLines } />);
        } else if (line.startsWith("|")) {
            const rows: string[][] = [];
            const rawMdLines: string[] = [];
            while (i < lines.length && lines[i].startsWith("|")) {
                rawMdLines.push(lines[i]);
                if (!lines[i].trim().match(/^\|[-:| ]+\|$/)) {
                    rows.push(lines[i].split("|").slice(1, -1).map((c) => c.trim()));
                }
                i++;
            }
            if (rows.length > 0) {
                const [ head, ...body ] = rows;
                els.push(
                    <CopyWrapper key={ `t-${i}` } rawMd={ rawMdLines.join("\n") }>
                        <table className={ styles.table }>
                            <thead>
                                <tr>
                                    {head.map((h, ci) => (
                                        <th key={ ci } className={ styles.th }>
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {body.map((row, ri) => (
                                    <tr key={ ri } className={ ri % 2 === 0 ? "" : styles.trOdd }>
                                        {row.map((cell, ci) => (
                                            <td key={ ci } className={ styles.td }>
                                                {renderInline(cell)}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </CopyWrapper>,
                );
                continue;
            }
        } else if (line.trim()) {
            els.push(
                <p key={ i } className={ styles.p }>
                    {renderInline(line)}
                </p>,
            );
        } else {
            els.push(<div key={ i } style={ { height: 4 } } />);
        }
        i++;
    }
    return <div>{els}</div>;
}

function CodeBlock({ lang, codeLines }: { lang: string, codeLines: string[] }) {
    const [ copied, setCopied ] = useState(false);
    const handleCopy = () => {
        navigator.clipboard.writeText(codeLines.join("\n")).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    return (
        <div className={ styles.codeBlock }>
            <div className={ styles.codeHeader }>
                <span className={ styles.codeLang }>{lang || "text"}</span>
                <button className={ `${styles.copyBtn} ${copied ? styles.copied : ""}` } onClick={ handleCopy }>
                    {copied ? "✓ Скопировано" : "⎘ Копировать"}
                </button>
            </div>
            <pre className={ styles.pre }>
                {codeLines.map((l, idx) => renderJsonLine(l, idx))}
            </pre>
        </div>
    );
}

function CopyWrapper({ rawMd, children }: { rawMd: string, children: ReactNode }) {
    const [ copied, setCopied ] = useState(false);
    const handleCopy = () => {
        navigator.clipboard.writeText(rawMd).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    return (
        <div className={ styles.copyWrapper }>
            <button className={ `${styles.copyBtnFloat} ${copied ? styles.copied : ""}` } onClick={ handleCopy }>
                {copied ? "✓" : "⎘"}
            </button>
            {children}
        </div>
    );
}

function renderInline(text: string): ReactNode {
    const parts = text.split(/(`[^`]+`)/g);
    return parts.map((p, i) => {
        if (p.startsWith("`") && p.endsWith("`")) {
            return (
                <code key={ i } className={ styles.inlineCode }>
                    {p.slice(1, -1)}
                </code>
            );
        }
        // Bold
        const boldParts = p.split(/(\*\*[^*]+\*\*)/g);
        return boldParts.map((bp, bi) => {
            if (bp.startsWith("**") && bp.endsWith("**")) {
                return <strong key={ bi } className={ styles.bold }>{bp.slice(2, -2)}</strong>;
            }
            return bp;
        });
    });
}

function renderJsonLine(line: string, idx: number): ReactNode {
    const key = line.match(/^(\s*)"([^"]+)"(\s*:)/);
    const strVal = line.match(/:\s*"([^"]*)"/);
    const numVal = line.match(/:\s*(\d+(?:\.\d+)?)(,?)$/);
    const boolVal = line.match(/:\s*(true|false)(,?)$/);

    if (!key && !strVal && !numVal && !boolVal) {
        return <div key={ idx }><span className={ styles.jsonDimmed }>{line}</span>{"\n"}</div>;
    }

    const parts: ReactNode[] = [];
    let rest = line;
    if (key) {
        parts.push(<span key="indent">{key[1]}</span>);
        parts.push(<span key="k" className={ styles.jsonKey }>"{key[2]}"</span>);
        parts.push(<span key="colon" className={ styles.jsonPunct }>{key[3]}</span>);
        rest = line.slice(key[0].length);
    }

    if (strVal) {
        const vIdx = rest.indexOf('"');
        parts.push(<span key="pre-v">{rest.slice(0, vIdx)}</span>);
        parts.push(<span key="v" className={ styles.jsonStr }>"{strVal[1]}"</span>);
        rest = rest.slice(vIdx + strVal[1].length + 2);
        parts.push(<span key="post-v" className={ styles.jsonPunct }>{rest}</span>);
    } else if (numVal) {
        const vIdx = rest.indexOf(numVal[1]);
        parts.push(<span key="pre-v">{rest.slice(0, vIdx)}</span>);
        parts.push(<span key="v" className={ styles.jsonNum }>{numVal[1]}</span>);
        if (numVal[2]) parts.push(<span key="comma" className={ styles.jsonPunct }>,</span>);
    } else if (boolVal) {
        const vIdx = rest.indexOf(boolVal[1]);
        parts.push(<span key="pre-v">{rest.slice(0, vIdx)}</span>);
        parts.push(<span key="v" className={ styles.jsonBool }>{boolVal[1]}</span>);
        if (boolVal[2]) parts.push(<span key="comma" className={ styles.jsonPunct }>,</span>);
    } else {
        parts.push(<span key="rest" className={ styles.jsonPunct }>{rest}</span>);
    }

    return <div key={ idx }>{parts}{"\n"}</div>;
}
