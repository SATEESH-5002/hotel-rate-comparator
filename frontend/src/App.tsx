import { FormEvent, useState } from "react";

type Hotel = { hotelId: string; name: string; price: number; supplier: string };
type SearchResult = { success: boolean; message: string; bestHotel: Hotel | null; hotels: Hotel[] };

export default function App() {
  const [city, setCity] = useState("Silchar");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [scenario, setScenario] = useState("normal");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<SearchResult | null>(null);

  async function searchHotels(event: FormEvent) {
    event.preventDefault();
    setLoading(true); setError(""); setResult(null);
    try {
      const response = await fetch("http://localhost:5000/api/search-hotels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ city, checkIn, checkOut, scenario })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Hotel search failed");
      setResult(data);
      if (!data.success) setError(data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally { setLoading(false); }
  }

  return (
    <main className="page">
      <header><div className="logo">StayWise</div><span>SMART HOTEL PRICE COMPARISON</span></header>
      <section className="hero">
        <p className="eyebrow">FIND YOUR BEST STAY</p>
        <h1>Compare hotel rates.<br /><em>Book smarter.</em></h1>
        <p className="sub">Search multiple suppliers at once and discover the best available rate.</p>
      </section>
      <section className="panel">
        <form onSubmit={searchHotels}>
          <label>Destination city<input value={city} onChange={e => setCity(e.target.value)} placeholder="Enter city" required /></label>
          <label>Check-in<input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)} required /></label>
          <label>Check-out<input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)} required min={checkIn || undefined} /></label>
          <label>Demo scenario
            <select value={scenario} onChange={e => setScenario(e.target.value)}>
              <option value="normal">Normal search</option><option value="a-error">Supplier A fails</option>
              <option value="b-error">Supplier B fails</option><option value="both-error">Both fail</option>
              <option value="a-empty">Supplier A empty</option><option value="b-empty">Supplier B empty</option>
              <option value="both-empty">Both empty</option><option value="a-delay">Supplier A delayed</option>
              <option value="a-slow">Supplier A slow (timeout)</option><option value="a-retry">Supplier A retries twice</option>
            </select>
          </label>
          <button disabled={loading}>{loading ? "Comparing rates..." : "Search hotels →"}</button>
        </form>
      </section>
      {loading && <div className="notice">⏳ Checking Supplier A and Supplier B in parallel...</div>}
      {error && <div className="error">{error}</div>}
      {result?.bestHotel && <section className="result">
        <p className="eyebrow">BEST AVAILABLE RATE</p><h2>{result.bestHotel.name}</h2>
        <div className="price">₹{result.bestHotel.price.toLocaleString("en-IN")} <small>/ night</small></div>
        <p>{result.bestHotel.supplier} · {city}</p>
      </section>}
      {result && result.hotels.length > 0 && <section className="all">
        <h2>Supplier comparison</h2>
        {result.hotels.map((hotel, i) => <div className="hotel" key={`${hotel.supplier}-${hotel.hotelId}-${i}`}>
          <div><strong>{hotel.name}</strong><small>{hotel.supplier} · {hotel.hotelId}</small></div>
          <b>₹{hotel.price.toLocaleString("en-IN")}</b>
        </div>)}
      </section>}
      <footer>Powered by Temporal workflows · Supplier rates are simulated for this assessment</footer>
    </main>
  );
}
