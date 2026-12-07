import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../component/Navbar';
import { LoadingSpinner } from '../component/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useWatchlist } from '../context/WatchlistContext';
import ProductCard from '../component/prodect_card/Product_card';

const Watchlist = () => {
  const { isBuyer } = useAuth();
  const { watchlistItems, loading, error, removeFromWatchlist } = useWatchlist();
  const [showAlert, setShowAlert] = useState(null);
  const [alertMessage, setAlertMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!isBuyer) {
      navigate('/');
    }
  }, [isBuyer, navigate]);

  const handleRemove = async (artworkId) => {
    try {
      await removeFromWatchlist(artworkId);
      setShowAlert('success');
      setAlertMessage('Item removed from watchlist');
      setTimeout(() => setShowAlert(null), 3000);
    } catch {
      setShowAlert('error');
      setAlertMessage('Failed to remove item from watchlist');
      setTimeout(() => setShowAlert(null), 3000);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <LoadingSpinner text="Loading your watchlist..." />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="bg-slate-50 w-full min-h-screen py-8 pt-[7rem]">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-4xl font-bold mb-8 text-slate-900">My Watchlist</h1>

          {error && (
            <div role="alert" className="alert alert-error mb-6 flex items-center bg-red-50 border border-red-300 text-red-800 p-4 rounded-md shadow">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {showAlert === 'success' && (
            <div role="alert" className="alert alert-success mb-6 flex items-center bg-green-50 border border-green-300 text-green-800 p-4 rounded-md shadow">
              <span>{alertMessage}</span>
            </div>
          )}
          {showAlert === 'error' && (
            <div role="alert" className="alert alert-error mb-6 flex items-center bg-red-50 border border-red-300 text-red-800 p-4 rounded-md shadow">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{alertMessage}</span>
            </div>
          )}

          {watchlistItems.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-xl text-slate-500 mb-4">Your watchlist is empty</p>
              <a href="/artworks" className="btn btn-primary !text-white">
                Browse Artworks
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {watchlistItems.map((item) => (
                <div key={item.artworkId} className="relative group">
                  <ProductCard
                    id={item.artworkId}
                    title={item.title}
                    image={item.image}
                  />
                  <button
                    onClick={() => handleRemove(item.artworkId)}
                    className="absolute top-2 right-2 btn btn-sm btn-circle btn-error text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Remove from watchlist"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Watchlist;
