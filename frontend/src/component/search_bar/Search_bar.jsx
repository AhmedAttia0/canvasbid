import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const tags = [
  "Abstract",
  "Realism",
  "Nature",
  "Portrait",
  "Digital",
  "Oil",
  "Watercolor",
  "Limited Edition",
  "Signed",
  "Modern",
];

const SearchBar = () => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(""); // dropdown state
  const [selectedTags, setSelectedTags] = useState([]); // for tag checkboxes
  const navigate = useNavigate();

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (query.trim()) params.append("q", query.trim());
    if (category) params.append("category", category);
    if (selectedTags.length > 0) params.append("tags", selectedTags.join(","));
    
    navigate(`/artworks?${params.toString()}`);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const resetTags = () => {
    setSelectedTags([]);
  };

  return (
    <div className="w-full flex flex-col items-center mt-6 space-y-4 px-4">
      {/* Search bar + category + button */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full max-w-2xl">
        <input
          type="text"
          placeholder="Search artworks or artists..."
          className="input input-bordered input-md sm:input-lg flex-1 rounded-full bg-white"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={handleKeyPress}
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="select select-bordered rounded-full w-full sm:w-44 bg-white"
        >
          <option value="">Category</option>
          <option value="Painting">Painting</option>
          <option value="Pixel Art">Pixel Art</option>
          <option value="Digital Art">Digital Art</option>
          <option value="Graffiti">Graffiti</option>
        </select>

        <button
          onClick={handleSearch}
          className="btn btn-accent rounded-full px-6"
        >
          Search
        </button>
      </div>

      {/* Tag filter form */}
<form className="flex flex-wrap gap-2 justify-center ">
  {tags.map((tag) => (
    <input
      key={tag}
      type="checkbox"
      name="tags"
      aria-label={tag}
      className={`btn btn-sm transition ${
        selectedTags.includes(tag)
          ? "!text-[#FF9E0C] border-[#FF9E0C] bg-transparent"
          : "btn-outline hover:!text-[#FF9E0C] hover:border-[#FF9E0C]"
      }`}
      checked={selectedTags.includes(tag)}
      onChange={() => toggleTag(tag)}
    />
  ))}

  <input
    type="reset"
    value="×"
    onClick={resetTags}
    className="btn btn-square"
  />
</form>
    </div>
  );
};

export default SearchBar;