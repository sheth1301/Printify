import { useEffect, useState } from "react";
import ShopCard from "../components/ShopCard";
import Footer from "../components/Footer";
import "./Shops.css";

const FILTERS = ["all", "open", "busy", "closed"];

const mapShop = (shop) => ({
  id: shop._id,
  name: shop.name,
  distance: shop.distance ?? 0,
  status: shop.status,
  queueTime: shop.queueTime ?? 0,
  address: shop.address,
  rating: shop.rating ?? 0,
});

function Shops() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("distance");
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      sort,
      status: filter,
    });

    if (search.trim()) {
      params.set("search", search.trim());
    }

    setLoading(true);
    setError("");

    fetch(`/api/shops?${params.toString()}`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Unable to load shops");
        }
        return data;
      })
      .then((data) => {
        setShops(data.map(mapShop));
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err.message || "Unable to load shops");
          setShops([]);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [filter, sort, search]);

  return (
    <div className="page">
      <div className="shops-header">
        <div className="container">
          <span className="section-tag">Browse</span>
          <h1>Find Print Shops</h1>
          <p className="shops-sub">Discover nearby shops, compare wait times, and choose the best place for your order.</p>

          <div className="search-row">
            <div className="search-wrap">
              <svg className="search-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                id="shop-search"
                type="text"
                className="form-input search-field"
                placeholder="Search by shop name or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button type="button" className="search-clear-btn" onClick={() => setSearch("")}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                </button>
              )}
            </div>
            <button type="button" className="btn btn-primary">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
              Search
            </button>
          </div>
        </div>
      </div>

      <div className="shops-body container">
        <div className="shops-toolbar">
          <div className="filter-tabs">
            {FILTERS.map((item) => (
              <button
                key={item}
                className={`filter-tab ${filter === item ? "active" : ""}`}
                onClick={() => setFilter(item)}
              >
                {item === "all" ? "All Shops" : item.charAt(0).toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>
          <div className="sort-wrap">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: "var(--text-muted)" }}>
              <line x1="4" y1="6" x2="11" y2="6" /><line x1="4" y1="12" x2="13" y2="12" /><line x1="4" y1="18" x2="20" y2="18" />
            </svg>
            <select id="shop-sort" className="sort-select" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="distance">Nearest First</option>
              <option value="queue">Shortest Queue</option>
              <option value="rating">Best Rated</option>
            </select>
          </div>
        </div>

        <p className="results-info">
          <strong>{shops.length}</strong> shop{shops.length !== 1 ? "s" : ""} found
          {search && <span className="results-query"> for "{search}"</span>}
        </p>

        {loading ? (
          <div className="shops-message">Loading nearby print shops...</div>
        ) : error ? (
          <div className="shops-message shops-error">{error}</div>
        ) : shops.length > 0 ? (
          <div className="grid-3 shops-grid">
            {shops.map((shop) => <ShopCard key={shop.id} shop={shop} />)}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-emoji">Search</div>
            <h3>No shops found</h3>
            <p>Try a different search or remove the filter.</p>
            <button className="btn btn-outline" onClick={() => { setSearch(""); setFilter("all"); }}>
              Clear Filters
            </button>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

export default Shops;
