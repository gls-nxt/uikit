import type React from 'react';
import styles from './TokenTable.module.css';
import { useTokenRefresh } from './useTokenRefresh';

// Previews that set a single CSS property to the token.
const PROPERTY = {
  'border-width': 'borderTopWidth',
  'font-family': 'fontFamily',
  'font-size': 'fontSize',
  'font-weight': 'fontWeight',
  'letter-spacing': 'letterSpacing',
  'line-height': 'lineHeight',
  radius: 'borderRadius',
} as const;

type Preview = keyof typeof PROPERTY | 'none' | 'shadow' | 'size' | 'spacing' | 'text-style';

type TokenTableProps = {
  /** CSS custom property names, or text style prefixes such as `--unity-body-3` for `text-style`. */
  tokens: string[];
  preview?: Preview;
};

function previewStyle(preview: Preview, token: string): React.CSSProperties {
  const v = `var(${token})`;
  if (preview in PROPERTY) {
    return { [PROPERTY[preview as keyof typeof PROPERTY]]: v };
  }
  if (preview === 'shadow') {
    return { boxShadow: `0 4px 12px ${v}` };
  }
  if (preview === 'size' || preview === 'spacing') {
    return { height: v, width: v };
  }
  if (preview === 'text-style') {
    return {
      fontSize: `var(${token}-font-size)`,
      letterSpacing: `var(${token}-letter-spacing, normal)`,
      lineHeight: `var(${token}-line-height)`,
    };
  }
  return {};
}

function resolve(token: string, preview: Preview): string {
  const root = getComputedStyle(document.documentElement);
  if (preview !== 'text-style') {
    return root.getPropertyValue(token).trim();
  }
  return ['font-size', 'line-height', 'letter-spacing']
    .map((p) => root.getPropertyValue(`${token}-${p}`).trim())
    .filter(Boolean)
    .join(' / ');
}

const TEXT_PREVIEWS = new Set<Preview>([
  'font-family',
  'font-size',
  'font-weight',
  'letter-spacing',
  'line-height',
  'text-style',
]);

export function TokenTable({ tokens, preview = 'none' }: TokenTableProps) {
  // Renders again after a theme or viewport change, so resolve() reads the new values.
  useTokenRefresh();

  return (
    <table className={`${styles.table} sb-unstyled`}>
      <thead>
        <tr>
          <th>Token</th>
          <th>Value</th>
          {preview !== 'none' && <th>Preview</th>}
        </tr>
      </thead>
      <tbody>
        {tokens.map((token) => (
          <tr key={token}>
            <td>
              <code>{token}</code>
            </td>
            <td>
              <code>{resolve(token, preview)}</code>
            </td>
            {preview !== 'none' && (
              <td>
                {TEXT_PREVIEWS.has(preview) ? (
                  <span className={styles.text} style={previewStyle(preview, token)}>
                    Parcel on its way
                  </span>
                ) : (
                  <div
                    className={`${styles.box} ${styles[`box--${preview}`] ?? ''}`}
                    style={previewStyle(preview, token)}
                  />
                )}
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
