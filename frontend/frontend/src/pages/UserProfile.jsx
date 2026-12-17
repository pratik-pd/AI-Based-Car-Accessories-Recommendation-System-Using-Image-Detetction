import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import {
  User, Mail, Phone, Car, Hash, Fuel, Shield, Lock,
  ShoppingBag, CheckCircle, Clock, Edit3, Save, X,
  Calendar, CreditCard, Package, AlertCircle, Eye, EyeOff,
  ChevronDown, ChevronUp, LogOut
} from "lucide-react";

const API = "http://127.0.0.1:5000";

function UserProfile() {
  const navigate = useNavigate();
  const userData = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = localStorage.getItem("user_id");

  const logoutUser = () => {
    localStorage.clear();
    navigate("/");
  };

  // ── profile state ──────────────────────────────────────────
  const [profile, setProfile] = useState({
    name: userData?.user?.name || "",
    email: userData?.user?.email || "",
    phone: "",
    car_make: "",
    car_model: "",
    car_year: "",
    vehicle_reg: "",
    chassis_number: "",
    fuel_type: "",
  });

  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState({});
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  // ── password state ─────────────────────────────────────────
  const [pwdData, setPwdData] = useState({ current: "", new_password: "", confirm: "" });
  const [showPwd, setShowPwd] = useState({ current: false, new_password: false, confirm: false });
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdMsg, setPwdMsg] = useState({ text: "", ok: true });

  // ── orders state ───────────────────────────────────────────
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);

  // ── active tab ─────────────────────────────────────────────
  const [tab, setTab] = useState("personal");

  // ──────────────────────────────────────────────────────────
  useEffect(() => {
    fetchProfile();
    fetchOrders();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await axios.get(`${API}/profile/${userId}`);
      if (res.data.success) {
        setProfile((prev) => ({ ...prev, ...res.data.profile }));
      }
    } catch (err) {
      console.log("Profile fetch error:", err);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${API}/orders/user/${userId}`);
      if (res.data.success) setOrders(res.data.orders || []);
    } catch (err) {
      console.log("Orders fetch error:", err);
    } finally {
      setOrdersLoading(false);
    }
  };

  // ── edit handlers ──────────────────────────────────────────
  const startEdit = () => {
    setEditData({ ...profile });
    setEditMode(true);
    setSaveMsg("");
  };

  const cancelEdit = () => {
    setEditMode(false);
    setSaveMsg("");
  };

  const handleEditChange = (e) => {
    setEditData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const saveProfile = async () => {
    setSaveLoading(true);
    setSaveMsg("");
    try {
      const res = await axios.put(`${API}/profile/${userId}`, editData);
      if (res.data.success) {
        setProfile({ ...editData });
        // update name in localStorage
        const stored = JSON.parse(localStorage.getItem("user") || "{}");
        if (stored?.user) stored.user.name = editData.name;
        localStorage.setItem("user", JSON.stringify(stored));
        setSaveMsg("Profile updated successfully! ✓");
        setEditMode(false);
      } else {
        setSaveMsg(res.data.message || "Update failed.");
      }
    } catch (err) {
      setSaveMsg("Server error. Please try again.");
    } finally {
      setSaveLoading(false);
    }
  };

  // ── password handlers ──────────────────────────────────────
  const handlePwdChange = (e) => {
    setPwdData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const changePassword = async () => {
    if (!pwdData.current || !pwdData.new_password || !pwdData.confirm) {
      setPwdMsg({ text: "Please fill all password fields.", ok: false });
      return;
    }
    if (pwdData.new_password !== pwdData.confirm) {
      setPwdMsg({ text: "New passwords do not match.", ok: false });
      return;
    }
    if (pwdData.new_password.length < 6) {
      setPwdMsg({ text: "Password must be at least 6 characters.", ok: false });
      return;
    }
    setPwdLoading(true);
    setPwdMsg({ text: "", ok: true });
    try {
      const res = await axios.post(`${API}/change-password`, {
        user_id: userId,
        current_password: pwdData.current,
        new_password: pwdData.new_password,
      });
      if (res.data.success) {
        setPwdMsg({ text: "Password changed successfully! ✓", ok: true });
        setPwdData({ current: "", new_password: "", confirm: "" });
      } else {
        setPwdMsg({ text: res.data.message || "Failed to change password.", ok: false });
      }
    } catch {
      setPwdMsg({ text: "Server error. Try again.", ok: false });
    } finally {
      setPwdLoading(false);
    }
  };

  // ──────────────────────────────────────────────────────────
  const tabs = [
    { id: "personal", label: "Personal Info", icon: User },
    { id: "vehicle", label: "Vehicle Info", icon: Car },
    { id: "orders", label: "Order History", icon: ShoppingBag },
    { id: "security", label: "Security", icon: Lock },
  ];

  const fuelOptions = ["Petrol", "Diesel", "CNG", "Electric", "Hybrid", "LPG"];

  const initials = (profile.name || "U")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const joinDate = userData?.created_at
    ? new Date(userData.created_at).toLocaleDateString("en-IN", { year: "numeric", month: "long" })
    : "N/A";

  // ──────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <Navbar />

      <div className="max-w-[1200px] mx-auto px-6 pt-32 pb-24">

        {/* ── PROFILE HERO ── */}
        <div className="relative glass rounded-[28px] p-8 mb-8 border border-white/8 overflow-hidden animate-fade-in-up">
          {/* bg orbs */}
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-orange-500/8 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full bg-purple-500/6 blur-3xl pointer-events-none" />

          <div className="relative flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {/* avatar */}
            <div className="relative flex-shrink-0">
              <div className="w-24 h-24 rounded-2xl glass-orange flex items-center justify-center text-4xl font-black text-orange-400 border border-orange-500/30 glow-orange-sm">
                {initials}
              </div>
              <div className="absolute -bottom-2 -right-2 w-6 h-6 rounded-full bg-green-500 border-2 border-[#050505] flex items-center justify-center">
                <CheckCircle size={12} className="text-white" />
              </div>
            </div>

            {/* meta */}
            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mb-2">
                <h1 className="text-3xl font-black text-white">{profile.name || "User"}</h1>
                <span className={`badge-${userData?.user?.role === "admin" ? "red" : "orange"} text-xs`}>
                  {userData?.user?.role === "admin" ? "Admin" : "Member"}
                </span>
              </div>
              <p className="text-gray-400 text-sm mb-3">{profile.email}</p>
              <div className="flex flex-wrap justify-center sm:justify-start gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-1.5"><Calendar size={12} className="text-orange-400" /> Joined {joinDate}</span>
                {profile.phone && <span className="flex items-center gap-1.5"><Phone size={12} className="text-blue-400" /> {profile.phone}</span>}
                {profile.car_make && <span className="flex items-center gap-1.5"><Car size={12} className="text-purple-400" /> {profile.car_make} {profile.car_model}</span>}
              </div>
            </div>

            {/* edit btn */}
            {!editMode && tab === "personal" && (
              <button onClick={startEdit} className="flex items-center gap-2 px-5 py-2.5 rounded-xl glass border border-orange-500/25 text-orange-400 text-sm font-semibold hover:bg-orange-500/10 hover:border-orange-500/50 transition-all duration-300">
                <Edit3 size={15} /> Edit Profile
              </button>
            )}
          </div>
        </div>

        {/* ── TABS ── */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-1 animate-fade-in-up delay-100">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => { setTab(id); setEditMode(false); setSaveMsg(""); }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-300 ${tab === id
                  ? "bg-orange-500 text-white shadow-lg shadow-orange-500/20"
                  : "glass border border-white/8 text-gray-400 hover:text-white hover:border-orange-500/30"
                }`}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>

        {/* ════════════════════════════════════
            TAB: PERSONAL INFO
        ════════════════════════════════════ */}
        {tab === "personal" && (
          <div className="glass rounded-[24px] p-8 border border-white/8 animate-fade-in-up">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black text-white flex items-center gap-3">
                <User size={22} className="text-orange-400" />
                Personal Information
              </h2>
              {editMode && (
                <div className="flex gap-3">
                  <button onClick={cancelEdit} className="flex items-center gap-1.5 px-4 py-2 rounded-xl glass text-gray-400 text-sm font-semibold hover:text-white transition-all">
                    <X size={14} /> Cancel
                  </button>
                  <button onClick={saveProfile} disabled={saveLoading} className="btn-primary flex items-center gap-1.5 text-sm px-5 py-2">
                    {saveLoading ? <span className="animate-spin border-2 border-white/30 border-t-white rounded-full w-4 h-4" /> : <Save size={14} />}
                    Save Changes
                  </button>
                </div>
              )}
            </div>

            {saveMsg && (
              <div className={`mb-6 px-4 py-3 rounded-xl text-sm font-semibold ${saveMsg.includes("✓") ? "bg-green-500/10 border border-green-500/25 text-green-400" : "bg-red-500/10 border border-red-500/25 text-red-400"}`}>
                {saveMsg}
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-6">
              {/* Name */}
              <div>
                <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2 font-semibold">Full Name</label>
                {editMode ? (
                  <div className="relative">
                    <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400" />
                    <input name="name" value={editData.name} onChange={handleEditChange} className="input-premium pl-11" placeholder="Your full name" />
                  </div>
                ) : (
                  <div className="flex items-center gap-3 px-4 py-4 rounded-[14px] bg-white/3 border border-white/6">
                    <User size={16} className="text-orange-400 flex-shrink-0" />
                    <span className="text-white font-medium">{profile.name || <span className="text-gray-600 italic">Not set</span>}</span>
                  </div>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2 font-semibold">Email Address</label>
                <div className="flex items-center gap-3 px-4 py-4 rounded-[14px] bg-white/3 border border-white/6">
                  <Mail size={16} className="text-blue-400 flex-shrink-0" />
                  <span className="text-white font-medium">{profile.email}</span>
                  <span className="ml-auto badge-green text-[10px] py-0.5 px-2">Verified</span>
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2 font-semibold">Phone Number</label>
                {editMode ? (
                  <div className="relative">
                    <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400" />
                    <input name="phone" value={editData.phone} onChange={handleEditChange} className="input-premium pl-11" placeholder="+91 98765 43210" />
                  </div>
                ) : (
                  <div className="flex items-center gap-3 px-4 py-4 rounded-[14px] bg-white/3 border border-white/6">
                    <Phone size={16} className="text-blue-400 flex-shrink-0" />
                    <span className={profile.phone ? "text-white font-medium" : "text-gray-600 italic"}>{profile.phone || "Not provided"}</span>
                  </div>
                )}
              </div>

              {/* Role */}
              <div>
                <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2 font-semibold">Account Role</label>
                <div className="flex items-center gap-3 px-4 py-4 rounded-[14px] bg-white/3 border border-white/6">
                  <Shield size={16} className="text-purple-400 flex-shrink-0" />
                  <span className="text-white font-medium capitalize">{userData?.user?.role || "user"}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════
            TAB: VEHICLE INFO
        ════════════════════════════════════ */}
        {tab === "vehicle" && (
          <div className="glass rounded-[24px] p-8 border border-white/8 animate-fade-in-up">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black text-white flex items-center gap-3">
                <Car size={22} className="text-orange-400" />
                Vehicle Information
              </h2>
              {!editMode ? (
                <button onClick={startEdit} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl glass border border-orange-500/25 text-orange-400 text-sm font-semibold hover:bg-orange-500/10 hover:border-orange-500/50 transition-all">
                  <Edit3 size={14} /> Edit
                </button>
              ) : (
                <div className="flex gap-3">
                  <button onClick={cancelEdit} className="flex items-center gap-1.5 px-4 py-2 rounded-xl glass text-gray-400 text-sm font-semibold hover:text-white transition-all">
                    <X size={14} /> Cancel
                  </button>
                  <button onClick={saveProfile} disabled={saveLoading} className="btn-primary flex items-center gap-1.5 text-sm px-5 py-2">
                    {saveLoading ? <span className="animate-spin border-2 border-white/30 border-t-white rounded-full w-4 h-4" /> : <Save size={14} />}
                    Save
                  </button>
                </div>
              )}
            </div>

            {saveMsg && (
              <div className={`mb-6 px-4 py-3 rounded-xl text-sm font-semibold ${saveMsg.includes("✓") ? "bg-green-500/10 border border-green-500/25 text-green-400" : "bg-red-500/10 border border-red-500/25 text-red-400"}`}>
                {saveMsg}
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-6">
              {/* Car Make */}
              <div>
                <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2 font-semibold">Car Make / Brand</label>
                {editMode ? (
                  <div className="relative">
                    <Car size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400" />
                    <input name="car_make" value={editData.car_make} onChange={handleEditChange} className="input-premium pl-11" placeholder="e.g. Maruti, Honda, Tata" />
                  </div>
                ) : (
                  <InfoRow icon={<Car size={16} className="text-orange-400" />} value={profile.car_make} placeholder="Not provided" />
                )}
              </div>

              {/* Car Model */}
              <div>
                <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2 font-semibold">Car Model</label>
                {editMode ? (
                  <div className="relative">
                    <Car size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-400" />
                    <input name="car_model" value={editData.car_model} onChange={handleEditChange} className="input-premium pl-11" placeholder="e.g. Swift, City, Nexon" />
                  </div>
                ) : (
                  <InfoRow icon={<Car size={16} className="text-purple-400" />} value={profile.car_model} placeholder="Not provided" />
                )}
              </div>

              {/* Car Year */}
              <div>
                <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2 font-semibold">Manufacturing Year</label>
                {editMode ? (
                  <div className="relative">
                    <Calendar size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400" />
                    <input name="car_year" value={editData.car_year} onChange={handleEditChange} className="input-premium pl-11" placeholder="e.g. 2021" type="number" min="1990" max="2026" />
                  </div>
                ) : (
                  <InfoRow icon={<Calendar size={16} className="text-blue-400" />} value={profile.car_year} placeholder="Not provided" />
                )}
              </div>

              {/* Fuel Type */}
              <div>
                <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2 font-semibold">Fuel Type</label>
                {editMode ? (
                  <div className="relative">
                    <Fuel size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-green-400" />
                    <select name="fuel_type" value={editData.fuel_type} onChange={handleEditChange} className="input-premium pl-11 appearance-none">
                      <option value="" disabled>Select fuel type</option>
                      {fuelOptions.map((f) => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </div>
                ) : (
                  <InfoRow icon={<Fuel size={16} className="text-green-400" />} value={profile.fuel_type} placeholder="Not provided" />
                )}
              </div>

              {/* Vehicle Registration */}
              <div>
                <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2 font-semibold">Vehicle Registration Number</label>
                {editMode ? (
                  <div className="relative">
                    <Hash size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-yellow-400" />
                    <input name="vehicle_reg" value={editData.vehicle_reg} onChange={handleEditChange} className="input-premium pl-11 uppercase" placeholder="e.g. GJ01AB1234" />
                  </div>
                ) : (
                  <InfoRow icon={<Hash size={16} className="text-yellow-400" />} value={profile.vehicle_reg} placeholder="Not provided" />
                )}
              </div>

              {/* Chassis Number */}
              <div>
                <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2 font-semibold">Chassis Number (VIN)</label>
                {editMode ? (
                  <div className="relative">
                    <Shield size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-red-400" />
                    <input name="chassis_number" value={editData.chassis_number} onChange={handleEditChange} className="input-premium pl-11 uppercase" placeholder="e.g. MA3FJEB1S00123456" />
                  </div>
                ) : (
                  <InfoRow icon={<Shield size={16} className="text-red-400" />} value={profile.chassis_number} placeholder="Not provided" />
                )}
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════
            TAB: ORDER HISTORY
        ════════════════════════════════════ */}
        {tab === "orders" && (
          <div className="animate-fade-in-up">
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-2xl font-black text-white flex items-center gap-3">
                <ShoppingBag size={22} className="text-orange-400" />
                Order History
              </h2>
              <span className="badge-orange text-xs">{orders.length} orders</span>
            </div>

            {ordersLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="skeleton h-24 w-full rounded-[20px]" />
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div className="glass rounded-[24px] p-16 text-center border border-white/8">
                <div className="w-16 h-16 rounded-2xl glass-orange flex items-center justify-center mx-auto mb-5">
                  <Package className="text-orange-400" size={28} />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">No Orders Yet</h3>
                <p className="text-gray-400 text-sm">Your purchased accessories will appear here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order, i) => (
                  <div
                    key={i}
                    className="glass rounded-[20px] border border-white/8 hover:border-orange-500/25 transition-all duration-300 overflow-hidden"
                  >
                    {/* order header */}
                    <div
                      className="flex flex-wrap items-center justify-between gap-4 p-6 cursor-pointer"
                      onClick={() => setExpandedOrder(expandedOrder === i ? null : i)}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl glass-orange flex items-center justify-center flex-shrink-0">
                          <ShoppingBag size={18} className="text-orange-400" />
                        </div>
                        <div>
                          <p className="text-white font-bold text-sm">Order #{order.order_id?.slice(-8) || "N/A"}</p>
                          <p className="text-gray-500 text-xs mt-0.5 flex items-center gap-1">
                            <Clock size={11} />
                            {order.created_at ? new Date(order.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "N/A"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-xs text-gray-500 uppercase tracking-widest">Amount</p>
                          <p className="text-orange-400 font-black text-lg">₹{order.amount?.toLocaleString("en-IN") || "—"}</p>
                        </div>
                        <span className="badge-green text-xs flex items-center gap-1">
                          <CheckCircle size={11} /> {order.status || "Paid"}
                        </span>
                        {expandedOrder === i ? <ChevronUp size={16} className="text-gray-500" /> : <ChevronDown size={16} className="text-gray-500" />}
                      </div>
                    </div>

                    {/* order items expanded */}
                    {expandedOrder === i && (
                      <div className="border-t border-white/6 px-6 pb-6 pt-4 bg-white/2">
                        <div className="flex items-center gap-2 mb-3">
                          <CreditCard size={14} className="text-blue-400" />
                          <p className="text-xs text-gray-500">Payment ID: <span className="text-gray-300 font-mono">{order.payment_id || "N/A"}</span></p>
                        </div>
                        {order.items && order.items.length > 0 ? (
                          <div className="space-y-2">
                            <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Items Purchased</p>
                            {order.items.map((item, j) => (
                              <div key={j} className="flex items-center justify-between py-2 px-3 rounded-xl bg-white/4 border border-white/6">
                                <div className="flex items-center gap-3">
                                  {item.image && (
                                    <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover" />
                                  )}
                                  <div>
                                    <p className="text-white text-sm font-semibold">{item.name}</p>
                                    <p className="text-gray-500 text-xs">Qty: {item.quantity || 1}</p>
                                  </div>
                                </div>
                                <span className="text-orange-400 font-bold text-sm">{item.price}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-gray-600 text-sm italic">No item details available.</p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ════════════════════════════════════
            TAB: SECURITY
        ════════════════════════════════════ */}
        {tab === "security" && (
          <div className="glass rounded-[24px] p-8 border border-white/8 animate-fade-in-up">
            <h2 className="text-2xl font-black text-white flex items-center gap-3 mb-8">
              <Lock size={22} className="text-orange-400" />
              Change Password
            </h2>

            {pwdMsg.text && (
              <div className={`mb-6 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 ${pwdMsg.ok ? "bg-green-500/10 border border-green-500/25 text-green-400" : "bg-red-500/10 border border-red-500/25 text-red-400"}`}>
                {pwdMsg.ok ? <CheckCircle size={15} /> : <AlertCircle size={15} />}
                {pwdMsg.text}
              </div>
            )}

            <div className="max-w-lg space-y-5">
              {/* Current Password */}
              <div>
                <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2 font-semibold">Current Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    name="current"
                    type={showPwd.current ? "text" : "password"}
                    value={pwdData.current}
                    onChange={handlePwdChange}
                    className="input-premium pl-11 pr-11"
                    placeholder="Enter current password"
                  />
                  <button onClick={() => setShowPwd((p) => ({ ...p, current: !p.current }))} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-orange-400 transition">
                    {showPwd.current ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2 font-semibold">New Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400" />
                  <input
                    name="new_password"
                    type={showPwd.new_password ? "text" : "password"}
                    value={pwdData.new_password}
                    onChange={handlePwdChange}
                    className="input-premium pl-11 pr-11"
                    placeholder="Minimum 6 characters"
                  />
                  <button onClick={() => setShowPwd((p) => ({ ...p, new_password: !p.new_password }))} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-orange-400 transition">
                    {showPwd.new_password ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2 font-semibold">Confirm New Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-green-400" />
                  <input
                    name="confirm"
                    type={showPwd.confirm ? "text" : "password"}
                    value={pwdData.confirm}
                    onChange={handlePwdChange}
                    className="input-premium pl-11 pr-11"
                    placeholder="Re-enter new password"
                  />
                  <button onClick={() => setShowPwd((p) => ({ ...p, confirm: !p.confirm }))} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-orange-400 transition">
                    {showPwd.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button onClick={changePassword} disabled={pwdLoading} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
                {pwdLoading ? <span className="animate-spin border-2 border-white/30 border-t-white rounded-full w-4 h-4" /> : <Lock size={16} />}
                {pwdLoading ? "Updating..." : "Update Password"}
              </button>
            </div>

            {/* Divider */}
            <div className="section-divider my-10" />

            {/* Account Info */}
            <div>
              <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
                <Shield size={18} className="text-purple-400" />
                Account Information
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="px-4 py-3 rounded-[14px] bg-white/3 border border-white/6">
                  <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">Account Type</p>
                  <p className="text-white font-semibold capitalize">{userData?.user?.role || "User"}</p>
                </div>
                <div className="px-4 py-3 rounded-[14px] bg-white/3 border border-white/6">
                  <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">Account Status</p>
                  <p className="text-green-400 font-semibold flex items-center gap-1.5"><CheckCircle size={13} /> Active</p>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="section-divider my-10" />

            {/* Danger Zone — Logout */}
            <div className="rounded-[20px] border border-red-500/20 bg-red-500/5 p-6">
              <h3 className="text-lg font-black text-white mb-1 flex items-center gap-2">
                <LogOut size={18} className="text-red-400" />
                Sign Out
              </h3>
              <p className="text-gray-500 text-sm mb-5">
                You will be logged out of your account and redirected to the login page.
              </p>
              <button
                id="profile-logout-btn"
                onClick={logoutUser}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 font-semibold text-sm hover:bg-red-500/20 hover:border-red-500/60 hover:text-red-300 transition-all duration-300"
              >
                <LogOut size={16} />
                Logout from Account
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}

// ── Helper ──────────────────────────────────────────────────
function InfoRow({ icon, value, placeholder }) {
  return (
    <div className="flex items-center gap-3 px-4 py-4 rounded-[14px] bg-white/3 border border-white/6">
      {icon}
      <span className={value ? "text-white font-medium" : "text-gray-600 italic"}>
        {value || placeholder}
      </span>
    </div>
  );
}

export default UserProfile;
