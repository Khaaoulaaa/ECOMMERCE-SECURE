import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const endpoints = [
  { label: "Catalogue", path: "/catalogue/health", detail: "Node.js + MongoDB", accent: "teal" },
  { label: "Commandes", path: "/commandes/health", detail: "Python + PostgreSQL", accent: "blue" },
  { label: "Paiements", path: "/paiements/health", detail: "Go distroless", accent: "violet" }
];

const products = [
  { sku: "SEC-101", name: "Clavier mécanique", stock: 42, price: "89.90 EUR", status: "Actif" },
  { sku: "SEC-204", name: "Casque sans fil", stock: 18, price: "129.00 EUR", status: "Actif" },
  { sku: "SEC-330", name: "Hub USB-C", stock: 7, price: "49.50 EUR", status: "Stock bas" }
];

const orders = [
  { id: "#1048", customer: "Nora B.", total: "218.90 EUR", state: "Payée" },
  { id: "#1047", customer: "Samir K.", total: "49.50 EUR", state: "Préparation" },
  { id: "#1046", customer: "Julie M.", total: "129.00 EUR", state: "Validation" }
];

const securityChecks = [
  "Conteneurs non-root",
  "Réseaux backend isolés",
  "Secrets Docker",
  "Filesystem read-only",
  "Capabilities minimales",
  "Monitoring Prometheus"
];

function App() {
  const [states, setStates] = useState({});
  const [selectedOrder, setSelectedOrder] = useState(orders[0]);

  const onlineCount = useMemo(
    () => endpoints.filter((endpoint) => states[endpoint.label] === "online").length,
    [states]
  );

  useEffect(() => {
    endpoints.forEach(async (endpoint) => {
      try {
        const response = await fetch(`https://localhost:8443${endpoint.path}`);
        setStates((current) => ({
          ...current,
          [endpoint.label]: response.ok ? "online" : "degraded"
        }));
      } catch {
        setStates((current) => ({ ...current, [endpoint.label]: "offline" }));
      }
    });
  }, []);

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">DockerMaster</p>
          <h1>E-Commerce Sécurisé</h1>
        </div>
        <div className="environment-pill">
          <span className="pulse" />
          Production simulée
        </div>
      </header>

      <section className="hero-panel">
        <div className="hero-copy">
          <p className="section-label">Vue d'exploitation</p>
          <h2>Architecture microservices prête à être validée</h2>
          <p>
            Suivi des APIs, état des commandes, catalogue et contrôles de sécurité
            regroupés dans une interface claire pour la démonstration.
          </p>
        </div>
        <div className="hero-metrics" aria-label="Résumé infrastructure">
          <article>
            <strong>{onlineCount}/3</strong>
            <span>APIs disponibles</span>
          </article>
          <article>
            <strong>4</strong>
            <span>Réseaux Docker</span>
          </article>
          <article>
            <strong>0</strong>
            <span>Accès DB public</span>
          </article>
        </div>
      </section>

      <section className="dashboard-grid">
        <div className="panel services-panel">
          <div className="panel-heading">
            <div>
              <p className="section-label">Services</p>
              <h2>État des microservices</h2>
            </div>
            <span className="tag">Live healthcheck</span>
          </div>
          <div className="status-grid" aria-label="État des services">
            {endpoints.map((endpoint) => (
              <article key={endpoint.label} className={`service-card ${endpoint.accent}`}>
                <span className={`dot ${states[endpoint.label] ?? "checking"}`} />
                <div>
                  <h3>{endpoint.label}</h3>
                  <p>{endpoint.detail}</p>
                </div>
                <strong>{states[endpoint.label] ?? "checking"}</strong>
              </article>
            ))}
          </div>
        </div>

        <div className="panel security-panel">
          <div className="panel-heading">
            <div>
              <p className="section-label">Sécurité</p>
              <h2>Contrôles appliqués</h2>
            </div>
          </div>
          <div className="check-list">
            {securityChecks.map((check) => (
              <span key={check}>
                <b>✓</b>
                {check}
              </span>
            ))}
          </div>
        </div>

        <div className="panel catalogue-panel">
          <div className="panel-heading">
            <div>
              <p className="section-label">Catalogue</p>
              <h2>Produits récents</h2>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Produit</th>
                <th>Stock</th>
                <th>Prix</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.sku}>
                  <td>{product.sku}</td>
                  <td>{product.name}</td>
                  <td>{product.stock}</td>
                  <td>{product.price}</td>
                  <td>
                    <span className={product.status === "Actif" ? "badge ok" : "badge warn"}>
                      {product.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="panel orders-panel">
          <div className="panel-heading">
            <div>
              <p className="section-label">Commandes</p>
              <h2>Flux de traitement</h2>
            </div>
          </div>
          <div className="orders-layout">
            <div className="order-list">
              {orders.map((order) => (
                <button
                  key={order.id}
                  className={selectedOrder.id === order.id ? "active" : ""}
                  onClick={() => setSelectedOrder(order)}
                  type="button"
                >
                  <span>{order.id}</span>
                  <strong>{order.customer}</strong>
                  <em>{order.state}</em>
                </button>
              ))}
            </div>
            <aside className="order-detail">
              <p className="section-label">Commande sélectionnée</p>
              <h3>{selectedOrder.id}</h3>
              <dl>
                <div>
                  <dt>Client</dt>
                  <dd>{selectedOrder.customer}</dd>
                </div>
                <div>
                  <dt>Total</dt>
                  <dd>{selectedOrder.total}</dd>
                </div>
                <div>
                  <dt>Statut</dt>
                  <dd>{selectedOrder.state}</dd>
                </div>
              </dl>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
