import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import { apiRequest } from "../utils/api";
import "./Upload.css";

const PRICES = { bw: 2, color: 8 };
const MAX_UPLOAD_SIZE = 50 * 1024 * 1024;
const ACCEPTED_EXTENSIONS = /\.(pdf|png|jpe?g|gif)$/i;

function Upload() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileRef = useRef();

  const [shop, setShop] = useState(null);
  const [loadingShop, setLoadingShop] = useState(true);
  const [shopError, setShopError] = useState("");
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [printType, setPrintType] = useState("print");
  const [colorMode, setColorMode] = useState("bw");
  const [copies, setCopies] = useState(1);
  const [sides, setSides] = useState("single");
  const [pageOption, setPageOption] = useState("all");
  const [customPages, setCustomPages] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    setLoadingShop(true);
    setShopError("");

    apiRequest(`/api/shops/${id}`, { signal: controller.signal })
      .then((data) => setShop(data))
      .catch((err) => {
        if (err.name !== "AbortError") {
          setShopError(err.message || "Shop not found");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingShop(false);
        }
      });

    return () => controller.abort();
  }, [id]);

  const shopName = shop?.name || "Selected Shop";
  const unitPrice = PRICES[colorMode];
  const amount = unitPrice * copies;
  const handleFile = (selectedFile) => {
    if (!selectedFile) {
      return;
    }

    const validType = selectedFile.type === "application/pdf" || selectedFile.type.startsWith("image/");
    const validExtension = ACCEPTED_EXTENSIONS.test(selectedFile.name);

    if (!validType && !validExtension) {
      setFile(null);
      setFileError("Upload a PDF or image file.");
      return;
    }

    if (selectedFile.size > MAX_UPLOAD_SIZE) {
      setFile(null);
      setFileError("File size must be 50 MB or less.");
      return;
    }

    setFileError("");
    setFile(selectedFile);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    handleFile(event.dataTransfer.files[0]);
  };

  const fmt = (bytes) => bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

  const handleContinue = (event) => {
    event.preventDefault();
    if (!file || !shop) {
      setFileError("Choose a valid file before continuing.");
      return;
    }
    setSubmitting(true);
    const orderId = `PRT${Math.floor(10000 + Math.random() * 90000)}`;

    setTimeout(() => {
      navigate("/payment", {
        state: {
          orderId,
          shopName,
          shopId: shop._id,
          copies,
          colorMode,
          printType,
          sides,
          pageOption,
          customPages,
          notes,
          amount,
          fileName: file.name,
          file,
        },
      });
    }, 700);
  };

  if (loadingShop) {
    return (
      <div className="page">
        <div className="container up-state-wrap">
          <h2>Loading shop details...</h2>
        </div>
        <Footer />
      </div>
    );
  }

  if (shopError || !shop) {
    return (
      <div className="page">
        <div className="container up-state-wrap">
          <h2>{shopError || "Shop not found"}</h2>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="page">
      <div className="up-header">
        <div className="container">
          <span className="section-tag">Upload</span>
          <h1>Upload Document</h1>
          <p className="up-sub">Sending to: <strong>{shopName}</strong></p>
        </div>
      </div>

      <div className="container up-layout">
        <form onSubmit={handleContinue} className="up-form">
          <div className="card up-card">
            <div className="up-step-title"><span className="up-num">1</span> Select Your File</div>
            <div
              id="drop-zone"
              className={`drop-zone ${dragging ? "dragging" : ""} ${file ? "has-file" : ""}`}
              onClick={() => fileRef.current.click()}
              onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
            >
              <input
                ref={fileRef}
                id="file-input"
                type="file"
                accept=".pdf,image/*"
                style={{ display: "none" }}
                onChange={(event) => handleFile(event.target.files[0])}
              />
              {file ? (
                <div className="file-preview">
                  <div className="fp-icon">{file.type.startsWith("image/") ? "Image" : "PDF"}</div>
                  <div className="fp-info">
                    <div className="fp-name">{file.name}</div>
                    <div className="fp-size">{fmt(file.size)}</div>
                  </div>
                  <button
                    type="button"
                    className="fp-remove"
                    onClick={(event) => { event.stopPropagation(); setFile(null); setFileError(""); }}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                  </button>
                </div>
              ) : (
                <div className="drop-placeholder">
                  <div className="dp-icon">File</div>
                  <div className="dp-title">Drag and drop your file here</div>
                  <div className="dp-sub">PDF or images. Click to browse.</div>
                  <span className="btn btn-outline btn-sm" style={{ pointerEvents: "none", marginTop: "8px" }}>Browse File</span>
                </div>
              )}
            </div>
            {fileError ? <div className="dashboard-alert error" style={{ marginTop: "14px" }}>{fileError}</div> : null}
          </div>

          <div className="card up-card">
            <div className="up-step-title"><span className="up-num">2</span> Print Options</div>
            <div className="opts-grid">
              <div className="form-group">
                <label className="form-label">Service</label>
                <div className="tog-group">
                  <button type="button" id="opt-print" className={`tog-btn ${printType === "print" ? "active" : ""}`} onClick={() => setPrintType("print")}>Print</button>
                  <button type="button" id="opt-xerox" className={`tog-btn ${printType === "xerox" ? "active" : ""}`} onClick={() => setPrintType("xerox")}>Xerox</button>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Color Mode</label>
                <div className="tog-group">
                  <button type="button" id="opt-bw" className={`tog-btn ${colorMode === "bw" ? "active" : ""}`} onClick={() => setColorMode("bw")}>B&W <span className="tog-price">Rs.2/pg</span></button>
                  <button type="button" id="opt-color" className={`tog-btn ${colorMode === "color" ? "active" : ""}`} onClick={() => setColorMode("color")}>Color <span className="tog-price">Rs.8/pg</span></button>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Sides</label>
                <div className="tog-group">
                  <button type="button" id="opt-single" className={`tog-btn ${sides === "single" ? "active" : ""}`} onClick={() => setSides("single")}>Single</button>
                  <button type="button" id="opt-double" className={`tog-btn ${sides === "double" ? "active" : ""}`} onClick={() => setSides("double")}>Double</button>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Copies</label>
                <div className="copies-ctrl">
                  <button type="button" id="copies-dec" className="copies-btn" onClick={() => setCopies((count) => Math.max(1, count - 1))}>-</button>
                  <span className="copies-val">{copies}</span>
                  <button type="button" id="copies-inc" className="copies-btn" onClick={() => setCopies((count) => Math.min(99, count + 1))}>+</button>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Pages to Print</label>

                <div className="tog-group">
                  <button
                    type="button"
                    className={`tog-btn ${pageOption === "all" ? "active" : ""}`}
                    onClick={() => setPageOption("all")}
                  >
                    All Pages
                  </button>

                  <button
                    type="button"
                    className={`tog-btn ${pageOption === "custom" ? "active" : ""}`}
                    onClick={() => setPageOption("custom")}
                  >
                    Custom Pages
                  </button>
                </div>

                {pageOption === "custom" && (
                  <>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9,-]*"
                      className="custom-pages-input"
                      placeholder="1-10,15,20-25"
                      value={customPages}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^0-9,-]/g, "");
                        setCustomPages(value);
                      }}
                    />

                    <span className="custom-pages-hint">
                      Examples: 1-10, 5, 8, 12-20
                    </span>
                  </>
                )}
              </div>
            </div>
            <div className="form-group" style={{ marginTop: "16px" }}>
              <label htmlFor="notes" className="form-label">Special Instructions (optional)</label>
              <textarea id="notes" className="form-input" rows={2} placeholder="For example: staple pages, only print first 5 pages..." value={notes} onChange={(event) => setNotes(event.target.value)} style={{ resize: "vertical" }} />
            </div>
          </div>

          <div className="card up-card">
            <div className="up-step-title"><span className="up-num">3</span> Order Summary</div>
            <div className="summary-list">
              <div className="sl-row"><span>Shop</span><strong>{shopName}</strong></div>
              <div className="sl-row"><span>Service</span><strong>{printType === "print" ? "Print" : "Xerox"} / {colorMode === "bw" ? "B&W" : "Color"}</strong></div>
              <div className="sl-row"><span>Sides</span><strong>{sides === "single" ? "Single-sided" : "Double-sided"}</strong></div>
              <div className="sl-row">
                <span>Pages</span>
                <strong>
                  {pageOption === "all"
                    ? "All Pages"
                    : customPages || "Custom Pages"}
                </strong>
              </div>

              <div className="sl-row">
                <span>Copies</span>
                <strong>
                  {copies} cop{copies > 1 ? "ies" : "y"}
                </strong>
              </div>
              <div className="sl-row"><span>Rate</span><strong>Rs.{unitPrice} / page</strong></div>
              <div className="sl-row sl-total"><span>Total Amount</span><strong>Rs.{amount}</strong></div>
            </div>
          </div>

          <button
            id="continue-payment-btn"
            type="submit"
            className={`btn btn-primary btn-lg up-submit-btn ${submitting ? "loading" : ""}`}
            disabled={!file || submitting}
          >
            {submitting ? "Preparing..." : `Continue to Payment - Rs.${amount}`}
          </button>
        </form>
      </div>

      <Footer />
    </div>
  );
}

export default Upload;
