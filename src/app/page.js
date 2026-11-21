
"use client";

import Link from "next/link";
import { useState } from "react";
import {
  FaArrowRight,
  FaStore,
  FaShoppingBag,
  FaUtensils,
  FaChair,
  FaClipboardList,
  FaQuestionCircle,
  FaWhatsapp,
  FaMapMarkerAlt,
  FaQrcode,
} from "react-icons/fa";


export default function HomePage() {
  const [activeTab, setActiveTab] = useState("Beranda");

  const navigation = [
    { name: "Beranda", icon: FaStore, href: "/" },
    { name: "Menu", icon: FaUtensils, href: "/menu" },
    { name: "Meja", icon: FaChair, href: "/booking" },
    { name: "Pesanan", icon: FaClipboardList, href: "/orders" },
    { name: "Bantuan", icon: FaQuestionCircle, href: "/help" },
  ];

  return (
    <main className="customer-page">
      <div className="page-content">

        {/* HEADER */}
        <header className="hero">
          <div className="logo-container">
            <img
              src="/images/naichi-logo.png"
              alt="Naichi Cafe Logo"
              className="logo"
            />
          </div>

          <h1>
            Selamat Datang di
            <br />
            <span>Naichi Cafe & Resto</span>
          </h1>
        </header>

        {/* MAIN ACTION */}
        <section className="main-actions">

          <Link href="/booking" className="action-card reservation">
            <div className="action-icon">
              <FaChair />
            </div>

            <span>Reservasi Meja</span>
            <FaArrowRight className="arrow" />
          </Link>

          <Link href="/takeaway" className="action-card takeaway">
            <div className="action-icon">
              <FaShoppingBag />
            </div>

            <span>Take Away</span>
            <FaArrowRight className="arrow" />
          </Link>

        </section>

        {/* ACTIVE TABLE NOTIFICATION */}
        <section className="active-table">
          <div className="qr-icon">
            <FaQrcode />
          </div>

          <div className="active-table-content">
            <h3>Sudah berada di meja kafé?</h3>
            <p>
              Scan kode QR di meja Anda untuk memesan langsung
              tanpa antre kasir.
            </p>
          </div>

          <a href="/scan" className="scan-button">
            Scan
          </a>
        </section>

        {/* CAFE LOCATION */}
        <section className="location-section">
          <div className="location-heading">
            <FaStore />
            <span>Naichi Cafe</span>
          </div>

          <div className="map-container">
            <iframe
              title="Lokasi Naichi Cafe"
              src="https://www.google.com/maps?q=Naichi%20Cafe%20Makassar&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>

          <div className="location-footer">
            <div className="contact-info">
              <p>Buruh bantuan khusus / pertanyaan?</p>
              <strong>0852-4222-2234</strong>
            </div>

            <Link
              href="https://wa.me/6285242222234"
              target="_blank"
              rel="noreferrer"
              className="whatsapp-button"
            >
              <FaWhatsapp />
              WhatsApp
            </Link>
          </div>
        </section>

      </div>

      {/* BOTTOM NAVIGATION */}
      <nav className="bottom-navigation">
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.name;

          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setActiveTab(item.name)}
              className={`nav-item ${isActive ? "active" : ""}`}
            >
              <Icon />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </main>
  );
}
