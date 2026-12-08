import React from "react";
import { Link } from "react-router-dom";
import { formatImage } from "../../utils/imageUtils";

const ProductCard = ({ id, title, image, artistName }) => {
  return (
    <Link to={`/product/${id}`} className="hover:scale-105 transition-transform w-full max-w-sm">
      <div className="card bg-base-100 w-full shadow-sm cursor-pointer border border-slate-200/80">
        <figure className="w-full aspect-[4/3] bg-slate-200 overflow-hidden rounded-lg">
          <img
            src={formatImage(image, "https://img.daisyui.com/images/stock/photo-1606107557195-0e29a4b5b4aa.webp", id)}
            alt={title}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        </figure>

        <div className="card-body">
          <h2 className="card-title">{title}</h2>
          {artistName && <p className="text-sm font-semibold text-slate-500 -mt-1 mb-2">By {artistName}</p>}
          <p>Click to view details and place a bid.</p>

          <div className="card-actions justify-end">
            <button className="btn !bg-[#FF9E0C] !border-[#FF9E0C] text-white hover:!bg-[#e68f0b]">
              Place Bid
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;