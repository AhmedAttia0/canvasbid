import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="footer sm:footer-horizontal bg-white border-t border-slate-200 text-slate-700 p-10">
      <aside>
        <div className="flex items-center gap-3 mb-2">
          <img src="/canvasbid-logo.svg" alt="CanvasBid Logo" className="w-10 h-10" />
          <span className="text-2xl font-black text-[#5937E0]">CanvasBid</span>
        </div>
        <p className="text-slate-600 max-w-xs">
          CanvasBid Art Marketplace — Curated Digital &amp; Fine Art Auctions.
          <br />
          <span className="text-xs text-slate-400 mt-1 inline-block">
            &copy; 2026 CanvasBid. All rights reserved.
          </span>
        </p>
      </aside>
      <nav>
        <h6 className="footer-title text-slate-900">Marketplace</h6>
        <Link to="/artworks" className="link link-hover text-slate-600">Live Auctions</Link>
        <Link to="/watchlist" className="link link-hover text-slate-600">My Watchlist</Link>
        <Link to="/notifications" className="link link-hover text-slate-600">Bid Alerts</Link>
      </nav>
      <nav>
        <h6 className="footer-title text-slate-900">Creators &amp; Collectors</h6>
        <Link to="/artists/" className="link link-hover text-slate-600">Artist Studio</Link>
        <Link to="/register" className="link link-hover text-slate-600">Become an Artist</Link>
        <Link to="/login" className="link link-hover text-slate-600">Sign In</Link>
      </nav>
      <nav>
        <h6 className="footer-title text-slate-900">Support</h6>
        <Link to="/contact" className="link link-hover text-slate-600">Contact Us</Link>
        <a href="#featured" className="link link-hover text-slate-600">Auction Guidelines</a>
        <a href="#top" className="link link-hover text-slate-600">Back to Top</a>
      </nav>
    </footer>
  );
};

export default Footer;
