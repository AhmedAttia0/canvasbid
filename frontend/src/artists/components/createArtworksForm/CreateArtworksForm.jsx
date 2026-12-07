import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { artworkService } from "../../../services/artworkService";

const CreateArtworksForm = ({ tags }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { title, description, initialPrice, category, auctionStartTime, auctionEndTime, images } = formData;

    if (!title || !description || !initialPrice || !category || category === "Select Artwork Category" || !auctionStartTime || !auctionEndTime) {
      alert("Please fill in all required fields.");
      return;
    }

    if (!images || images.length === 0) {
      alert("Please upload at least one image.");
      return;
    }

    const start = new Date(auctionStartTime);
    const end = new Date(auctionEndTime);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
      alert("Auction start time cannot be before today.");
      return;
    }

    if (start >= end) {
      alert("Auction start time must be before the end time.");
      return;
    }

    setLoading(true);

    try {
      const { getUserIdFromToken } = await import("../../../services/tokenService");
      const artistId = getUserIdFromToken();
      let imageFile = null;
      if (formData.images && formData.images.length > 0) {
        imageFile = formData.images[0];
      }

      await artworkService.create(
        formData.title,
        formData.description,
        parseFloat(formData.initialPrice) || 0,
        parseFloat(formData.initialPrice) * 1.5 || 0,
        formData.category,
        imageFile,
        formData.tags,
        artistId,
        formData.auctionStartTime,
        formData.auctionEndTime
      );

      alert("Artwork created successfully!");
      navigate("/artists/");
    } catch (err) {
      alert("Failed to create artwork: " + (err.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  };
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  const handleTagChange = (tag) => {
    if (formData.tags.includes(tag)) {
      setFormData({ ...formData, tags: formData.tags.filter((t) => t !== tag) });
    } else {
      setFormData({ ...formData, tags: [...formData.tags, tag] });
    }
  };
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);

    setFormData({ ...formData, images: [...formData.images, ...files] });
  };
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    initialPrice: "",
    auctionStartTime: "",
    auctionEndTime: "",
    category: "Select Artwork Category",
    tags: [],
    images: [],
  });


  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-6 bg-white border border-slate-200 shadow-lg rounded-2xl p-6 sm:p-8 w-full max-w-3xl text-slate-900"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full">
        <div>
          <label className="block text-slate-700 font-medium text-sm mb-1.5">
            Artwork Title
          </label>
          <input
            name="title"
            type="text"
            className="input input-bordered w-full bg-slate-50 text-slate-900 border-slate-300 focus:border-indigo-500"
            placeholder="e.g. Sunset Overdrive"
            value={formData.title}
            onChange={(e) => handleChange(e)}
          />
        </div>
        <div>
          <label className="block text-slate-700 font-medium text-sm mb-1.5">
            Description
          </label>
          <input
            name="description"
            type="text"
            className="input input-bordered w-full bg-slate-50 text-slate-900 border-slate-300 focus:border-indigo-500"
            placeholder="Brief description of the piece"
            value={formData.description}
            onChange={(e) => handleChange(e)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full">
        <div>
          <label className="block text-slate-700 font-medium text-sm mb-1.5">
            Initial Price ($)
          </label>
          <input
            name="initialPrice"
            type="number"
            className="input input-bordered w-full bg-slate-50 text-slate-900 border-slate-300 focus:border-indigo-500"
            placeholder="0.00"
            value={formData.initialPrice}
            onChange={(e) => handleChange(e)}
          />
        </div>

        <div>
          <label className="block text-slate-700 font-medium text-sm mb-1.5">
            Category
          </label>
          <select
            value={formData.category}
            className="select select-bordered w-full bg-slate-50 text-slate-900 border-slate-300 focus:border-indigo-500"
            name="category"
            onChange={(e) => handleChange(e)}
          >
            <option disabled={true}>Select Artwork Category</option>
            <option>Painting</option>
            <option>Pixel Art</option>
            <option>Digital Art</option>
            <option>Graffiti</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full">
        <div>
          <label className="block text-slate-700 font-medium text-sm mb-1.5">
            Auction Start Time
          </label>
          <input
            name="auctionStartTime"
            type="datetime-local"
            className="input input-bordered min-w-0 w-full bg-slate-50 text-slate-900 border-slate-300 focus:border-indigo-500"
            onChange={(e) => handleChange(e)}
          />
        </div>
        <div>
          <label className="block text-slate-700 font-medium text-sm mb-1.5">
            Auction End Time
          </label>
          <input
            name="auctionEndTime"
            type="datetime-local"
            className="input input-bordered min-w-0 w-full bg-slate-50 text-slate-900 border-slate-300 focus:border-indigo-500"
            onChange={(e) => handleChange(e)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full items-start">
        <fieldset className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 w-full">
          <legend className="text-sm font-semibold text-slate-700 px-1">Tags</legend>
          <div className="grid grid-cols-2 gap-2 mt-1">
            {tags.map((tag, index) => (
              <label key={index} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  name="tags"
                  type="checkbox"
                  className="checkbox checkbox-sm checkbox-primary"
                  checked={formData.tags.includes(tag)}
                  onChange={() => handleTagChange(tag)}
                />
                {tag}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label className="block text-slate-700 font-medium text-sm mb-1.5">
            Artwork Image
          </label>
          <input
            name="images"
            type="file"
            className="file-input file-input-bordered w-full bg-slate-50 text-slate-900 border-slate-300"
            onChange={(e) => handleFileChange(e)}
          />
        </div>
      </div>

      <div className="pt-2 flex justify-end w-full">
        <button type="submit" disabled={loading} className="btn bg-[#FF9E0C] hover:bg-[#e68f0b] border-none text-white px-8 font-semibold">
          {loading ? "Submitting..." : "Submit Artwork"}
        </button>
      </div>
    </form>
  );
};

export default CreateArtworksForm;
