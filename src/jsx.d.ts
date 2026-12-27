declare namespace JSX {
  type IntrinsicProps<K extends keyof HTMLElementTagNameMap> = {
    ref?: (e: HTMLElementTagNameMap[K]) => void;
  } & { [key: string]: any };

  type IntrinsicElementsBase = {
    [K in keyof HTMLElementTagNameMap]: IntrinsicProps<K>;
  };

  interface IntrinsicElements extends IntrinsicElementsBase {
    [elemName: string]: any;
  }
}
