import { Children, cloneElement, isValidElement, type CSSProperties, type ReactElement, type ReactNode } from "react";

type Counter = { i: number };
type WithChildren = { children?: ReactNode; "data-atomic"?: boolean };

/**
 * Wraps every word of `children` in a clipping mask so it can rise into view
 * (see [data-reveal="words"] in globals.css). Nested elements keep their own
 * styling; mark an element `data-atomic` to animate it as one unit (e.g.
 * gradient text, which can't be split without breaking background-clip).
 */
export function splitWords(children: ReactNode, counter: Counter = { i: 0 }): ReactNode {
  return Children.map(children, (child) => {
    if (typeof child === "string" || typeof child === "number") {
      return String(child)
        .split(/(\s+)/)
        .map((part, index) =>
          /^\s+$/.test(part) || part === "" ? (
            part
          ) : (
            <span key={index} className="word-mask">
              <span style={{ "--i": counter.i++ } as CSSProperties}>{part}</span>
            </span>
          ),
        );
    }
    if (isValidElement<WithChildren>(child)) {
      if (child.props["data-atomic"]) {
        return (
          <span className="word-mask">
            <span style={{ "--i": counter.i++ } as CSSProperties}>{child}</span>
          </span>
        );
      }
      return cloneElement(child as ReactElement<WithChildren>, undefined, splitWords(child.props.children, counter));
    }
    return child;
  });
}
