import "react";

declare module "react" {
  /** CSS custom properties in `style`, e.g. the reveal delay `{ "--d": "0.2s" }`. */
  interface CSSProperties {
    [property: `--${string}`]: string | number | undefined;
  }
}
