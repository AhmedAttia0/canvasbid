import UpdateModal from "../updateModal/UpdateModal";
import DeleteArtworkModal from "./../deleteArtworkModal/DeleteArtworkModal";
import { formatImage } from "../../../utils/imageUtils";

const ArtworksCard = ({ artwork, tags, setArtworks, artworks }) => {
  const formatDateTime = (dateStr) => {
    if (!dateStr) return "";
    return dateStr.replace('T', ' ').substring(0, 16);
  };
{console.log(artwork.status)}
  const statusLabel =
    artwork.status === 0 ? "Pending" : artwork.status === 1 ? "Active" : artwork.status === 2 ? "Sold" : artwork.status;
  const statusBadgeClass =
    artwork.status === 0 || artwork.status === "Pending"
      ? "bg-amber-100 text-amber-800 border-amber-200"
      : artwork.status === 1 || artwork.status === "Active"
        ? "bg-emerald-100 text-emerald-800 border-emerald-200"
        : "bg-indigo-100 text-indigo-800 border-indigo-200";

  return (
    <div className="card sm:card-side bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      <figure className="sm:w-52 shrink-0 bg-slate-100">
        <img
          className="w-full h-56 sm:h-full object-cover"
          src={
            artwork.images && artwork.images[0] instanceof File
              ? URL.createObjectURL(artwork.images[0])
              : formatImage((artwork.images && artwork.images[0]) || artwork.image, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=150', artwork.artworkId || artwork.id)
          }
          alt={artwork.title || "Artwork"}
        />
      </figure>
      <div className="card-body items-start flex-1 p-5 text-slate-700">
        <div className="flex items-start justify-between gap-3 w-full">
          <h2 className="text-xl font-bold text-slate-900">{artwork.title}</h2>
          <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${statusBadgeClass}`}>
            {statusLabel}
          </span>
        </div>
        <p className="text-sm text-slate-600 line-clamp-2">{artwork.discreption}</p>
        <div className="grid grid-cols-1 gap-1 text-sm w-full mt-1">
          <div className="flex flex-row gap-1.5 items-center">
            <span className="font-semibold text-slate-800">Artist:</span>
            <span className="text-slate-600">{artwork.ownerName || artwork.artistName || artwork.user?.name || "Unknown"}</span>
          </div>
          <div className="flex flex-row gap-1.5 items-center">
            <span className="font-semibold text-slate-800">Initial price:</span>
            <span className="font-semibold text-[#5937E0]">${artwork.intialPrice || artwork.initialPrice}</span>
          </div>
          <div className="flex flex-row gap-1.5 items-center">
            <span className="font-semibold text-slate-800">Start:</span>
            <span className="text-slate-600">{formatDateTime(artwork.startTime || artwork.auctionStartTime)}</span>
          </div>
          <div className="flex flex-row gap-1.5 items-center">
            <span className="font-semibold text-slate-800">End:</span>
            <span className="text-slate-600">{formatDateTime(artwork.endTime || artwork.auctionEndTime)}</span>
          </div>
          <div className="flex flex-row gap-1.5 items-center">
            <span className="font-semibold text-slate-800">Category:</span>
            <span className="text-slate-600">{artwork.category}</span>
          </div>
          <div className="flex flex-row flex-wrap gap-1 items-center">
            <span className="font-semibold text-slate-800">Tags:</span>
            {(artwork.artworkTags || artwork.tags || []).map((tag, index) => (
              <span key={index} className="text-slate-600">
                {tag?.tagName || tag}
                {index !== (artwork.artworkTags || artwork.tags || []).length - 1 && ","}
              </span>
            ))}
          </div>
        </div>
        <div className="card-actions self-end mt-3">
          <UpdateModal
            artwork={artwork}
            artworks={artworks}
            tags={tags}
            setArtworks={setArtworks}
          />
          <DeleteArtworkModal artwork={artwork} setArtworks={setArtworks} />
        </div>
      </div>
    </div>
  );
};

export default ArtworksCard;
