/// <reference types="vite/client" />
/// <reference types="@react-router/node" />

declare module "*.css";

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "s-app-nav": any;
      "s-link": any;
    }
  }
  namespace React {
    namespace JSX {
      interface IntrinsicElements {
        "s-app-nav": any;
        "s-link": any;
      }
    }
  }
}

export {};
