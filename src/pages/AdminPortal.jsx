import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../config/firebase";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";

function AdminPortal() {
  const { user } = useAuth();
  const [retentionDays, setRetentionDays] = useState(7);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const docRef = doc(db, "settings", "appSettings");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setRetentionDays(docSnap.data().fileRetentionDays || 7);
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  // Simple hardcoded admin check for demo purposes
  // In production, use Firebase custom claims or a specific 'admin' role in Firestore
  if (!user || user.email !== 'admin@printtech.com') { // Change this to your admin email
    return <Navigate to="/" replace />;
  }

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(doc(db, "settings", "appSettings"), {
        fileRetentionDays: parseInt(retentionDays, 10)
      }, { merge: true });
      toast.success("Settings saved successfully");
    } catch (error) {
      console.error(error);
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="page" style={{padding: '4rem', textAlign: 'center'}}>Loading...</div>;

  return (
    <div className="page">
      <div className="container" style={{maxWidth: '600px', margin: '4rem auto'}}>
        <h1 style={{marginBottom: '2rem'}}>Admin Portal</h1>
        
        <div className="card" style={{padding: '2rem'}}>
          <h2 style={{fontSize: '1.25rem', marginBottom: '1rem'}}>System Settings</h2>
          
          <form onSubmit={handleSave}>
            <div className="form-group">
              <label className="form-label">File Retention Period (Days)</label>
              <input 
                type="number" 
                className="form-input" 
                min="1" 
                max="90"
                value={retentionDays}
                onChange={(e) => setRetentionDays(e.target.value)}
                required
              />
              <p style={{fontSize: '0.85rem', color: '#64748b', marginTop: '0.5rem'}}>
                Files older than this many days will be automatically deleted from Google Drive by the daily cron job.
              </p>
            </div>
            
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </form>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default AdminPortal;
