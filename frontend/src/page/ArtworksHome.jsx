import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "../component/Navbar";
import SearchBar from "../component/search_bar/Search_bar";
import ProductCard from "../component/prodect_card/Product_card";
import { artworkService } from "../services/artworkService";

const ArtworksHome = () => {
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const location = useLocation();

  useEffect(() => {
    const fetchArtworks = async () => {
      try {
        setLoading(true);
        const data = await artworkService.getAll();
        const deletedList = JSON.parse(localStorage.getItem('deletedArtworks') || '[]');
        const activeArtworks = (Array.isArray(data) ? data : []).filter(
          art => !deletedList.includes(art.artworkId || art.id)
        );
        setArtworks(activeArtworks);
      } catch (err) {
        setError(err.message || "Failed to load artworks");
        setArtworks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchArtworks();
  }, []);

  const searchParams = new URLSearchParams(location.search);
  const query = searchParams.get("q")?.toLowerCase() || "";
  const category = searchParams.get("category")?.toLowerCase() || "";
  const tagsParam = searchParams.get("tags") || "";
  const tagsArray = tagsParam ? tagsParam.split(",").map(t => t.toLowerCase()) : [];

  const filteredArtworks = artworks.filter((artwork) => {
    if (query) {
      const titleMatch = artwork.title?.toLowerCase().includes(query);
      const artistMatch = (artwork.artistName || artwork.ownerName || artwork.user?.userName || artwork.user?.name || "").toLowerCase().includes(query);
      if (!titleMatch && !artistMatch) return false;
    }
    if (category && artwork.category?.toLowerCase() !== category.toLowerCase()) return false;
    if (tagsArray.length > 0) {
      const artworkTags = (artwork.tags || []).map(t => typeof t === 'string' ? t.toLowerCase() : (t.tagName?.toLowerCase() || ""));
      const hasTag = tagsArray.some(tag => artworkTags.includes(tag));
      if (!hasTag) return false;
    }
    return true;
  });

  return (
    <>
      <Navbar />
      <div className="pt-[5rem]">
        <SearchBar />
      </div>

      {error && (
        <div className="mx-auto mt-10 max-w-4xl p-4 bg-red-50 border border-red-300 text-red-700 rounded-lg">
          Error: {error}
        </div>
      )}

      {loading ? (
        <div className="flex flex-wrap justify-center gap-6 mt-10 px-4 pb-10">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="card bg-white w-full max-w-sm shadow-sm border border-slate-200/80 rounded-2xl overflow-hidden animate-pulse"
            >
              <div className="w-full aspect-[4/3] bg-slate-200 rounded-lg" />
              <div className="card-body p-6 space-y-3">
                <div className="h-6 bg-slate-200 rounded w-3/4" />
                <div className="h-4 bg-slate-200 rounded w-1/3" />
                <div className="h-4 bg-slate-100 rounded w-full" />
                <div className="flex justify-end pt-2">
                  <div className="h-10 bg-slate-200 rounded-lg w-28" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredArtworks.length === 0 ? (
        <div className="flex justify-center items-center py-20">
          <p className="text-slate-500 text-lg">
            No artworks available yet.
          </p>
        </div>
      ) : (
        <div className="flex flex-wrap justify-center gap-6 mt-10 px-4 pb-10">
          {filteredArtworks.map((artwork) => (
            <ProductCard
              key={artwork.artworkId || artwork.id}
              id={artwork.artworkId || artwork.id}
              title={artwork.title}
              image={artwork.image || "https://img.daisyui.com/images/stock/photo-1606107557195-0e29a4b5b4aa.webp"}
              artistName={artwork.artistName || artwork.ownerName || artwork.user?.userName || artwork.user?.name || "Unknown Artist"}
            />
          ))}
        </div>
      )}
    </>
  );
};

export default ArtworksHome;