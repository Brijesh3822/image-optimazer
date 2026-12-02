import type { LoaderFunctionArgs } from "react-router";
import { redirect, Form, useLoaderData } from "react-router";

import { login } from "../../shopify.server";

import styles from "./styles.module.css";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);

  if (url.searchParams.get("shop")) {
    throw redirect(`/app?${url.searchParams.toString()}`);
  }

  return { showForm: Boolean(login) };
};

export default function App() {
  const { showForm } = useLoaderData<typeof loader>();

  return (
    <div className={styles.index}>
      <div className={styles.content}>
        <h1 className={styles.heading}>Image Optimizer for Shopify</h1>
        <p className={styles.text}>
          Compress, convert, and monitor your Shopify product and Content &gt; Files media assets
          with safe original protection, AVIF &amp; WebP support, and SEO diagnostics.
        </p>
        {showForm && (
          <Form className={styles.form} method="post" action="/auth/login">
            <label className={styles.label}>
              <span>Shop domain</span>
              <input className={styles.input} type="text" name="shop" />
              <span>e.g: my-shop-domain.myshopify.com</span>
            </label>
            <button className={styles.button} type="submit">
              Log in
            </button>
          </Form>
        )}
        <ul className={styles.list}>
          <li>
            <strong>Modern Compression (WebP &amp; AVIF)</strong> — Reduce image file weights safely
            while automatically skipping files whose output would not be smaller.
          </li>
          <li>
            <strong>Reliable Bulk &amp; Auto Optimization</strong> — Queue bulk batches or enable
            webhook-driven background optimization with persistent worker leases and quota protection.
          </li>
          <li>
            <strong>Before/After Inspection &amp; SEO Audit</strong> — Inspect transparency and edges
            before applying, manage alt text, and track storage savings over time.
          </li>
        </ul>
      </div>
    </div>
  );
}
