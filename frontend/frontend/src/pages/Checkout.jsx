import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import {
  MapPin, CreditCard, CheckCircle, ChevronRight,
  ShoppingBag, User, Phone, Home, Building2, Hash,
  ArrowLeft, Package, Truck, Lock, Star
} from "lucide-react";

const API = "http://127.0.0.1:5000";

// ── Step indicator ──────────────────────────────────────────
const steps = [
  { id: 1, label: "Address",       icon: MapPin      },
  { id: 2, label: "Payment",       icon: CreditCard  },
  { id: 3, label: "Confirm Order", icon: CheckCircle },
];

function StepBar({ current }) {
  return (
    <div className="flex items-center justify-center gap-0 mb-12 animate-fade-in-up">
      {steps.map((step, i) => {
        const Icon = step.icon;
        const done    = current > step.id;
        const active  = current === step.id;
        return (
          <div key={step.id} className="flex items-center">
            {/* Circle */}
            <div className="flex flex-col items-center gap-1.5">
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center font-black text-sm transition-all duration-500 border ${
                done
                  ? "bg-green-500/15 border-green-500/40 text-green-400"
                  : active
                  ? "bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-500/30"
                  : "glass border-white/10 text-gray-600"
              }`}>
                {done ? <CheckCircle size={18} /> : <Icon size={18} />}
              </div>
              <span className={`text-xs font-semibold whitespace-nowrap ${
                active ? "text-orange-400" : done ? "text-green-400" : "text-gray-600"
              }`}>
                {step.label}
              </span>
            </div>

            {/* Connector line (not after last) */}
            {i < steps.length - 1 && (
              <div className={`w-20 sm:w-32 h-0.5 mx-2 mb-5 rounded-full transition-all duration-500 ${
                done ? "bg-green-500/50" : "bg-white/8"
              }`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Main component ──────────────────────────────────────────
function Checkout() {
  const navigate = useNavigate();
  const [cart, setCart]   = useState([]);
  const [step, setStep]   = useState(1);
  const [paying, setPaying] = useState(false);
  const [orderDone, setOrderDone] = useState(false);
  const [orderId, setOrderId]     = useState("");

  // Address form
  const [address, setAddress] = useState({
    full_name:    "",
    phone:        "",
    street:       "",
    city:         "",
    state:        "",
    pincode:      "",
    address_type: "Home",
  });
  const [addressErrors, setAddressErrors] = useState({});

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("cart")) || [];
    if (data.length === 0) navigate("/cart");
    setCart(data);
  }, []);

  // ── Helpers ────────────────────────────────────────────────
  const totalPrice = cart.reduce((sum, item) => {
    const price = parseInt(String(item.price).replace("₹", "").replace(/,/g, "")) || 0;
    return sum + price;
  }, 0);

  const handleAddrChange = (e) => {
    setAddress((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setAddressErrors((prev) => ({ ...prev, [e.target.name]: "" }));
  };

  const validateAddress = () => {
    const errs = {};
    if (!address.full_name.trim()) errs.full_name = "Full name is required.";
    if (!/^\d{10}$/.test(address.phone)) errs.phone = "Enter a valid 10-digit phone number.";
    if (!address.street.trim()) errs.street = "Street address is required.";
    if (!address.city.trim()) errs.city = "City is required.";
    if (!address.state.trim()) errs.state = "State is required.";
    if (!/^\d{6}$/.test(address.pincode)) errs.pincode = "Enter a valid 6-digit pincode.";
    setAddressErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleContinueToPayment = () => {
    if (validateAddress()) setStep(2);
  };

  // ── Razorpay payment ───────────────────────────────────────
  const handlePay = async () => {
    setPaying(true);
    try {
      const res = await axios.post(`${API}/create-order`, { amount: totalPrice });
      const order = res.data;

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || "",
        amount: order.amount,
        currency: order.currency,
        name: "AI VEHICLE DAMAGE ANALYZER",
        description: "Vehicle Accessories Purchase",
        order_id: order.id,

        handler: async function (paymentResponse) {
          try {
            const userId = localStorage.getItem("user_id");
            await axios.post(`${API}/verify-payment`, {
              order_id:   order.id,
              payment_id: paymentResponse.razorpay_payment_id,
              user_id:    userId,
              amount:     totalPrice,
              items:      cart,
              address:    address,
            });
            setOrderId(order.id);
            localStorage.removeItem("cart");
            window.dispatchEvent(new Event("storage"));
            setCart([]);
            setStep(3);
            setOrderDone(true);
          } catch (err) {
            console.error(err);
            alert("Payment succeeded but order logging failed.");
          }
        },

        prefill: {
          name:    address.full_name,
          contact: address.phone,
        },

        theme: { color: "#f97316" },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", () => {
        alert("Payment failed. Please try again.");
        setPaying(false);
      });
      rzp.open();
    } catch (err) {
      console.error(err);
      alert("Could not initiate payment. Try again.");
    } finally {
      setPaying(false);
    }
  };

  // ─────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <Navbar />

      <div className="max-w-4xl mx-auto px-6 pt-32 pb-24">

        {/* PAGE TITLE */}
        <div className="mb-10 animate-fade-in-up">
          <button
            onClick={() => step > 1 && !orderDone ? setStep(s => s - 1) : navigate("/cart")}
            className="flex items-center gap-2 text-gray-500 hover:text-orange-400 text-sm font-semibold mb-4 transition-all"
          >
            <ArrowLeft size={15} />
            {step === 1 || orderDone ? "Back to Cart" : "Back"}
          </button>
          <h1 className="text-4xl font-black text-white">
            Checkout <span className="gradient-text-orange">Flow</span>
          </h1>
          <p className="text-gray-500 text-sm mt-1">Complete your order in 3 simple steps</p>
        </div>

        {/* STEP BAR */}
        <StepBar current={step} />

        <div className="grid lg:grid-cols-3 gap-6">

          {/* ── MAIN CONTENT (left 2 cols) ── */}
          <div className="lg:col-span-2">

            {/* ════════════════════════════
                STEP 1 — ADDRESS
            ════════════════════════════ */}
            {step === 1 && (
              <div className="glass rounded-[24px] p-8 border border-white/8 animate-fade-in-up">
                <h2 className="text-2xl font-black text-white flex items-center gap-3 mb-6">
                  <MapPin size={22} className="text-orange-400" />
                  Delivery Address
                </h2>

                {/* Address type toggle */}
                <div className="flex gap-3 mb-6">
                  {["Home", "Office", "Other"].map((type) => (
                    <button
                      key={type}
                      onClick={() => setAddress(a => ({ ...a, address_type: type }))}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ${
                        address.address_type === type
                          ? "bg-orange-500/15 border border-orange-500/40 text-orange-400"
                          : "glass border border-white/8 text-gray-500 hover:text-white"
                      }`}
                    >
                      {type === "Home" && <Home size={14} />}
                      {type === "Office" && <Building2 size={14} />}
                      {type === "Other" && <MapPin size={14} />}
                      {type}
                    </button>
                  ))}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2 font-semibold">Full Name *</label>
                    <div className="relative">
                      <User size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400" />
                      <input name="full_name" value={address.full_name} onChange={handleAddrChange}
                        className={`input-premium pl-11 ${addressErrors.full_name ? "border-red-500/60" : ""}`}
                        placeholder="e.g. Pratik Parekh" />
                    </div>
                    {addressErrors.full_name && <p className="text-red-400 text-xs mt-1">{addressErrors.full_name}</p>}
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2 font-semibold">Phone Number *</label>
                    <div className="relative">
                      <Phone size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400" />
                      <input name="phone" value={address.phone} onChange={handleAddrChange} maxLength={10}
                        className={`input-premium pl-11 ${addressErrors.phone ? "border-red-500/60" : ""}`}
                        placeholder="10-digit mobile number" />
                    </div>
                    {addressErrors.phone && <p className="text-red-400 text-xs mt-1">{addressErrors.phone}</p>}
                  </div>

                  {/* Pincode */}
                  <div>
                    <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2 font-semibold">Pincode *</label>
                    <div className="relative">
                      <Hash size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-400" />
                      <input name="pincode" value={address.pincode} onChange={handleAddrChange} maxLength={6}
                        className={`input-premium pl-11 ${addressErrors.pincode ? "border-red-500/60" : ""}`}
                        placeholder="6-digit pincode" />
                    </div>
                    {addressErrors.pincode && <p className="text-red-400 text-xs mt-1">{addressErrors.pincode}</p>}
                  </div>

                  {/* Street */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2 font-semibold">Street / Flat / Area *</label>
                    <div className="relative">
                      <Home size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-green-400" />
                      <input name="street" value={address.street} onChange={handleAddrChange}
                        className={`input-premium pl-11 ${addressErrors.street ? "border-red-500/60" : ""}`}
                        placeholder="Flat no, Building, Street, Area" />
                    </div>
                    {addressErrors.street && <p className="text-red-400 text-xs mt-1">{addressErrors.street}</p>}
                  </div>

                  {/* City */}
                  <div>
                    <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2 font-semibold">City *</label>
                    <div className="relative">
                      <Building2 size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-yellow-400" />
                      <input name="city" value={address.city} onChange={handleAddrChange}
                        className={`input-premium pl-11 ${addressErrors.city ? "border-red-500/60" : ""}`}
                        placeholder="Your city" />
                    </div>
                    {addressErrors.city && <p className="text-red-400 text-xs mt-1">{addressErrors.city}</p>}
                  </div>

                  {/* State */}
                  <div>
                    <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2 font-semibold">State *</label>
                    <div className="relative">
                      <MapPin size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-pink-400" />
                      <input name="state" value={address.state} onChange={handleAddrChange}
                        className={`input-premium pl-11 ${addressErrors.state ? "border-red-500/60" : ""}`}
                        placeholder="Your state" />
                    </div>
                    {addressErrors.state && <p className="text-red-400 text-xs mt-1">{addressErrors.state}</p>}
                  </div>
                </div>

                <button
                  onClick={handleContinueToPayment}
                  className="btn-primary w-full flex items-center justify-center gap-2 mt-8 py-4"
                >
                  Continue to Payment
                  <ChevronRight size={18} />
                </button>
              </div>
            )}

            {/* ════════════════════════════
                STEP 2 — PAYMENT
            ════════════════════════════ */}
            {step === 2 && (
              <div className="glass rounded-[24px] p-8 border border-white/8 animate-fade-in-up">
                <h2 className="text-2xl font-black text-white flex items-center gap-3 mb-2">
                  <CreditCard size={22} className="text-orange-400" />
                  Payment
                </h2>
                <p className="text-gray-500 text-sm mb-8">Your payment is secured by Razorpay</p>

                {/* Delivery Address Summary */}
                <div className="rounded-[16px] bg-white/3 border border-white/8 p-5 mb-8">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold">Delivering To</p>
                    <button onClick={() => setStep(1)} className="text-xs text-orange-400 hover:text-orange-300 font-semibold transition">Change</button>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg glass-orange flex items-center justify-center flex-shrink-0 mt-0.5">
                      <MapPin size={14} className="text-orange-400" />
                    </div>
                    <div>
                      <p className="text-white font-bold">{address.full_name} <span className="badge-orange text-[10px] py-0.5 px-2 ml-1">{address.address_type}</span></p>
                      <p className="text-gray-400 text-sm mt-0.5">{address.street}, {address.city}</p>
                      <p className="text-gray-400 text-sm">{address.state} — {address.pincode}</p>
                      <p className="text-gray-500 text-xs mt-1 flex items-center gap-1"><Phone size={11} /> {address.phone}</p>
                    </div>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="rounded-[16px] bg-orange-500/5 border border-orange-500/20 p-5 mb-8">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl glass-orange flex items-center justify-center flex-shrink-0">
                      <CreditCard size={18} className="text-orange-400" />
                    </div>
                    <div>
                      <p className="text-white font-bold text-sm">Razorpay Secure Gateway</p>
                      <p className="text-gray-500 text-xs mt-0.5">UPI · Cards · Net Banking · Wallets — all accepted</p>
                    </div>
                    <div className="ml-auto">
                      <div className="w-5 h-5 rounded-full border-2 border-orange-400 flex items-center justify-center">
                        <div className="w-2.5 h-2.5 rounded-full bg-orange-400" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Security badges */}
                <div className="flex flex-wrap gap-3 mb-8">
                  {["SSL Encrypted", "PCI DSS Compliant", "256-bit Secure"].map((b) => (
                    <span key={b} className="flex items-center gap-1.5 text-xs text-gray-500 bg-white/4 border border-white/8 px-3 py-1.5 rounded-xl">
                      <Lock size={11} className="text-green-400" /> {b}
                    </span>
                  ))}
                </div>

                <button
                  onClick={handlePay}
                  disabled={paying}
                  className="btn-primary w-full flex items-center justify-center gap-2 py-4"
                >
                  {paying
                    ? <><span className="animate-spin border-2 border-white/30 border-t-white rounded-full w-4 h-4" /> Initiating Payment...</>
                    : <><Lock size={18} /> Pay ₹{totalPrice.toLocaleString("en-IN")} Securely</>
                  }
                </button>

                <p className="text-gray-600 text-xs text-center mt-4 flex items-center justify-center gap-1">
                  <Lock size={10} /> End-to-end encrypted · Free returns on all orders
                </p>
              </div>
            )}

            {/* ════════════════════════════
                STEP 3 — CONFIRM ORDER
            ════════════════════════════ */}
            {step === 3 && (
              <div className="glass rounded-[24px] p-8 border border-green-500/20 animate-fade-in-up text-center">
                {/* Success Icon */}
                <div className="relative w-24 h-24 mx-auto mb-6">
                  <div className="w-24 h-24 rounded-3xl bg-green-500/10 border border-green-500/30 flex items-center justify-center animate-pulse-glow">
                    <CheckCircle size={44} className="text-green-400" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-orange-500 flex items-center justify-center">
                    <Star size={14} className="text-white" fill="white" />
                  </div>
                </div>

                <h2 className="text-3xl font-black text-white mb-2">Order Confirmed! 🎉</h2>
                <p className="text-gray-400 text-sm mb-2">
                  Your accessories are on their way.
                </p>
                {orderId && (
                  <p className="text-gray-600 text-xs font-mono mb-8">
                    Order ID: #{orderId.slice(-12).toUpperCase()}
                  </p>
                )}

                {/* Delivery address confirmation */}
                <div className="rounded-[16px] bg-white/3 border border-white/8 p-5 text-left mb-8">
                  <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold mb-3 flex items-center gap-1.5">
                    <Truck size={12} className="text-orange-400" /> Shipping To
                  </p>
                  <p className="text-white font-bold">{address.full_name}</p>
                  <p className="text-gray-400 text-sm">{address.street}, {address.city}, {address.state} — {address.pincode}</p>
                  <p className="text-gray-500 text-xs mt-1">{address.phone}</p>
                </div>

                {/* Estimated delivery */}
                <div className="rounded-[16px] bg-orange-500/5 border border-orange-500/20 p-4 flex items-center gap-3 mb-8">
                  <Truck size={20} className="text-orange-400 flex-shrink-0" />
                  <div className="text-left">
                    <p className="text-white font-bold text-sm">Estimated Delivery</p>
                    <p className="text-gray-400 text-xs mt-0.5">3–5 business days · Free shipping</p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => navigate("/dashboard")}
                    className="btn-glass flex-1 flex items-center justify-center gap-2 py-3"
                  >
                    <Package size={16} /> View Dashboard
                  </button>
                  <button
                    onClick={() => navigate("/detect")}
                    className="btn-primary flex-1 flex items-center justify-center gap-2 py-3"
                  >
                    Continue Scanning
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* ── ORDER SUMMARY SIDEBAR ── */}
          <div className="lg:col-span-1">
            <div className="glass rounded-[24px] p-6 border border-orange-500/15 sticky top-28 animate-fade-in-up">
              <h3 className="text-lg font-black text-white flex items-center gap-2 mb-5">
                <ShoppingBag size={18} className="text-orange-400" />
                Order Summary
              </h3>

              {/* Items list */}
              <div className="space-y-3 mb-5 max-h-60 overflow-y-auto pr-1">
                {cart.map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/8 flex-shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-xs font-semibold line-clamp-2 leading-snug">{item.name}</p>
                      {item.rating && <p className="text-yellow-400 text-[10px] mt-0.5">★ {item.rating}</p>}
                    </div>
                    <span className="text-orange-400 font-bold text-sm flex-shrink-0">{item.price}</span>
                  </div>
                ))}
              </div>

              <div className="h-px bg-white/8 mb-4" />

              {/* Price breakdown */}
              <div className="space-y-2 text-sm mb-5">
                <div className="flex justify-between text-gray-400">
                  <span>Subtotal ({cart.length} items)</span>
                  <span>₹{totalPrice.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>Shipping</span>
                  <span className="text-green-400 font-semibold">FREE</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>Tax (GST)</span>
                  <span>Included</span>
                </div>
              </div>

              <div className="h-px bg-white/8 mb-4" />

              <div className="flex justify-between items-center">
                <span className="text-white font-black text-base">Total</span>
                <span className="gradient-text-orange font-black text-2xl">₹{totalPrice.toLocaleString("en-IN")}</span>
              </div>

              {step < 3 && (
                <p className="text-gray-600 text-[11px] text-center mt-4 flex items-center justify-center gap-1">
                  <Lock size={10} /> Secure & encrypted checkout
                </p>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Checkout;
