import React, { useState } from "react";
import { Upload, Music, Image as ImageIcon, CheckCircle, AlertCircle, Plus, RefreshCw, History, CreditCard } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { uploadAdminFile, createAdminProduct, listOrders, syncOrder } from "../utils/adminClient";

const AdminDashboardPage = () => {
  const { token, logout } = useAuth();
  
  const [formData, setFormData] = useState({
    title: "",
    categoryId: "sleep",
    price: "",
    originalPrice: "",
    priceValue: "",
    description: "",
    features: "",
    tags: "",
    affirmations: "",
  });

  const [experience, setExperience] = useState({
    feel: "",
    expect: "",
    types: "",
  });

  const [imageFile, setImageFile] = useState(null);
  const [audioFile, setAudioFile] = useState(null);
  
  const [useExternalImage, setUseExternalImage] = useState(false);
  const [audioMode, setAudioMode] = useState("upload"); // 'upload', 'link', 'embed'
  const [externalImageUrl, setExternalImageUrl] = useState("");
  const [externalAudioUrl, setExternalAudioUrl] = useState("");
  const [embedCode, setEmbedCode] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [errors, setErrors] = useState({});
  const [uploadProgress, setUploadProgress] = useState({ image: 0, audio: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [isOrdersLoading, setIsOrdersLoading] = useState(false);
  const [syncingOrderId, setSyncingOrderId] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleExperienceChange = (e) => {
    const { name, value } = e.target;
    setExperience(prev => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData({
      title: "",
      categoryId: "sleep",
      price: "",
      originalPrice: "",
      priceValue: "",
      description: "",
      features: "",
      tags: "",
      affirmations: "",
    });
    setExperience({ feel: "", expect: "", types: "" });
    setImageFile(null);
    setAudioFile(null);
    setExternalImageUrl("");
    setExternalAudioUrl("");
    setEmbedCode("");
    setUseExternalImage(false);
    setAudioMode("upload");
    setUploadProgress({ image: 0, audio: 0 });
    const imgInp = document.getElementById("imageInput");
    const audInp = document.getElementById("audioInput");
    if (imgInp) imgInp.value = "";
    if (audInp) audInp.value = "";
  };

  const fetchOrders = async () => {
    if (!token) return;
    setIsOrdersLoading(true);
    try {
      const data = await listOrders({ token });
      setRecentOrders(data.orders || []);
    } catch (err) {
      console.error("Failed to fetch orders", err);
    } finally {
      setIsOrdersLoading(false);
    }
  };

  React.useEffect(() => {
    fetchOrders();
  }, [token]);

  const handleSyncOrder = async (orderId) => {
    setSyncingOrderId(orderId);
    try {
      await syncOrder({ orderId, token });
      setMessage({ type: "success", text: `Order ${orderId} synced successfully!` });
      fetchOrders(); // Refresh list
    } catch (err) {
      console.error("Sync failed", err);
      setMessage({ type: "error", text: `Sync failed: ${err.message}` });
    } finally {
      setSyncingOrderId(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    setErrors({});

    // Field Validation
    const formErrors = {};
    if (!formData.title.trim()) formErrors.title = "Song title is required";
    if (!formData.categoryId) formErrors.categoryId = "Category selection is required";
    if (!formData.price.trim()) formErrors.price = "Price display string is required (e.g. ₹999)";
    if (!formData.priceValue || isNaN(formData.priceValue)) formErrors.priceValue = "Valid numeric price value is required";
    
    // Image validation (Optional if in Embed mode)
    if (audioMode !== 'embed') {
      if (useExternalImage) {
        if (!externalImageUrl.trim()) formErrors.imageUrl = "External image URL is required";
      } else {
        if (!imageFile) formErrors.imageFile = "A Cover Image must be uploaded";
      }
    }

    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      setMessage({ type: "error", text: "Please complete details highlighted below." });
      return;
    }

    setIsLoading(true);
    setUploadProgress({ image: 0, audio: 0 });

    try {
      let imageUrl = useExternalImage ? externalImageUrl : null;
      let audioUrl = audioMode === 'link' ? externalAudioUrl : null;

      // Handle Image Upload if needed
      if (!useExternalImage && imageFile) {
        setMessage({ type: "info", text: "Uploading cover image..." });
        const imgResult = await uploadAdminFile({ 
          file: imageFile, 
          token, 
          category: formData.categoryId,
          onProgress: (p) => setUploadProgress(prev => ({ ...prev, image: p })) 
        });
        imageUrl = imgResult.path;
      }

      // Handle Audio Upload if needed
      if (audioMode === 'upload' && audioFile) {
        setMessage({ type: "info", text: "Uploading audio file..." });
        const audResult = await uploadAdminFile({ 
          file: audioFile, 
          token, 
          category: formData.categoryId,
          onProgress: (p) => setUploadProgress(prev => ({ ...prev, audio: p })) 
        });
        audioUrl = audResult.path;
      }

      // Create Product
      setMessage({ type: "info", text: "Finalizing... almost done." });
      
      const productPayload = {
        title: formData.title,
        category_id: formData.categoryId,
        price: formData.price,
        original_price: formData.originalPrice || null,
        price_value: Number(formData.priceValue),
        description: formData.description,
        image: imageUrl,
        features: formData.features.split(",").map(i => i.trim()).filter(Boolean),
        tags: formData.tags.split(",").map(i => i.trim()).filter(Boolean),
        affirmations: formData.affirmations.split("\n").map(i => i.trim()).filter(Boolean),
        experience: { 
          ...experience, 
          audio_url: audioMode === 'embed' ? null : (audioMode === 'link' ? externalAudioUrl : audioUrl),
          embed_code: audioMode === 'embed' ? embedCode : null,
          asset_mode: audioMode
        },
      };

      await createAdminProduct({ productData: productPayload, token });

      setMessage({ type: "success", text: "Song published successfully!" });
      resetForm();
    } catch (error) {
      console.error(error);
      setMessage({ type: "error", text: error.message || "Failed to upload song." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfaff] text-gray-900 pt-32 md:pt-40 pb-20 px-4 md:px-10 font-inter relative overflow-hidden">
      {/* Decorative Background Elements - Adjusted for Navbar */}
      <div className="absolute top-0 left-[-10%] w-[40%] h-[40%] bg-purple-100/30 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-100/30 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        <header className="flex flex-col md:flex-row items-center justify-between mb-12 animate-fade-in gap-4 md:gap-0">
          <div className="text-center md:text-left space-y-1">
            <h1 className="text-4xl md:text-5xl font-bold font-outfit text-purple-950 tracking-tight">Admin Console</h1>
            <p className="text-sm md:text-base text-purple-600/70 font-medium">Manage your audio apothecary collections</p>
          </div>
          {/* Redundant Sign Out button removed as global Navbar provides it */}
        </header>

        <div className="bg-white/70 backdrop-blur-2xl rounded-[2.5rem] p-4 md:p-8 shadow-[0_20px_50px_rgba(147,51,234,0.08)] border border-white/40 ring-1 ring-purple-100/20">
          <div className="bg-white/40 rounded-[2rem] p-6 md:p-10 border border-white/60">
            <div className="flex items-center gap-4 mb-10">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-200">
                <Plus className="text-white" size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-bold font-outfit text-gray-800">Publish New Song</h2>
                <p className="text-xs text-gray-500 font-medium uppercase tracking-widest mt-0.5">Product Creator</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-10">
              {/* Basic Info Group */}
              <section className="space-y-6">
                <h3 className="text-xs font-black text-purple-900/40 uppercase tracking-[0.2em] px-1">Basic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2.5 group">
                    <label className="text-[11px] font-black text-gray-500 uppercase tracking-widest ml-1 transition-colors group-focus-within:text-purple-600">Song Title *</label>
                    <input 
                      type="text" 
                      name="title" 
                      placeholder="e.g. Deep Dream Horizon"
                      value={formData.title} 
                      onChange={handleInputChange} 
                      className={`w-full bg-white/50 backdrop-blur-sm border p-4 rounded-2xl focus:ring-4 focus:outline-none transition-all duration-300 shadow-sm ${
                        errors.title ? "border-red-300 focus:ring-red-100 bg-red-50/30" : "border-gray-200 focus:ring-purple-100 focus:border-purple-400/50"
                      }`} 
                    />
                    {errors.title && <p className="text-red-500 text-[10px] font-bold ml-1">{errors.title}</p>}
                  </div>

                  <div className="space-y-2.5">
                    <label className="text-[11px] font-black text-gray-500 uppercase tracking-widest ml-1">Category *</label>
                    <div className="relative">
                      <select 
                        name="categoryId" 
                        value={formData.categoryId} 
                        onChange={handleInputChange} 
                        className={`w-full appearance-none bg-white/50 backdrop-blur-sm border text-gray-700 p-4 rounded-2xl focus:ring-4 focus:outline-none transition-all duration-300 shadow-sm ${
                          errors.categoryId ? "border-red-300 focus:ring-red-100" : "border-gray-200 focus:ring-purple-100 focus:border-purple-400/50"
                        }`}
                      >
                        <option value="sleep">Sleep</option>
                        <option value="party">Party</option>
                        <option value="shower">Shower</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none opacity-40 capitalize text-[10px] font-bold">select style</div>
                    </div>
                  </div>

                  <div className="space-y-2.5 group">
                    <label className="text-[11px] font-black text-gray-500 uppercase tracking-widest ml-1 transition-colors group-focus-within:text-purple-600">Price Display *</label>
                    <input 
                      type="text" 
                      name="price" 
                      placeholder="e.g. ₹499"
                      value={formData.price} 
                      onChange={handleInputChange} 
                      className={`w-full bg-white/50 backdrop-blur-sm border p-4 rounded-2xl focus:ring-4 focus:outline-none transition-all duration-300 shadow-sm ${
                        errors.price ? "border-red-300 focus:ring-red-100" : "border-gray-200 focus:ring-purple-100 focus:border-purple-400/50"
                      }`} 
                    />
                  </div>

                  <div className="space-y-2.5 group">
                    <label className="text-[11px] font-black text-gray-500 uppercase tracking-widest ml-1 transition-colors group-focus-within:text-purple-600">Original Price (Strikethrough)</label>
                    <input 
                      type="text" 
                      name="originalPrice" 
                      placeholder="e.g. ₹999"
                      value={formData.originalPrice} 
                      onChange={handleInputChange} 
                      className={`w-full bg-white/50 backdrop-blur-sm border p-4 rounded-2xl focus:ring-4 focus:outline-none transition-all duration-300 shadow-sm border-gray-200 focus:ring-purple-100 focus:border-purple-400/50`} 
                    />
                  </div>

                  <div className="space-y-2.5 group">
                    <label className="text-[11px] font-black text-gray-500 uppercase tracking-widest ml-1 transition-colors group-focus-within:text-purple-600">Price Numeric *</label>
                    <input 
                      type="number" 
                      name="priceValue" 
                      placeholder="499"
                      value={formData.priceValue} 
                      onChange={handleInputChange} 
                      className={`w-full bg-white/50 backdrop-blur-sm border p-4 rounded-2xl focus:ring-4 focus:outline-none transition-all duration-300 shadow-sm ${
                        errors.priceValue ? "border-red-300 focus:ring-red-100" : "border-gray-200 focus:ring-purple-100 focus:border-purple-400/50"
                      }`} 
                    />
                  </div>
                </div>
              </section>

              {/* Content & Metadata Group */}
              <section className="space-y-6">
                <h3 className="text-xs font-black text-purple-900/40 uppercase tracking-[0.2em] px-1">Details & Nuance</h3>
                <div className="space-y-6">
                  <div className="space-y-2.5 group">
                    <label className="text-[11px] font-black text-gray-500 uppercase tracking-widest ml-1 transition-colors group-focus-within:text-purple-600">Product Description</label>
                    <textarea 
                      name="description" 
                      rows="3" 
                      value={formData.description} 
                      onChange={handleInputChange} 
                      placeholder="Describe the sonic journey and psychological benefits..."
                      className="w-full bg-white/50 backdrop-blur-sm border border-gray-200 p-4 rounded-2xl focus:ring-4 focus:ring-purple-100 focus:border-purple-400/50 outline-none transition-all duration-300 shadow-sm resize-none"
                    ></textarea>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2.5">
                      <label className="text-[11px] font-black text-gray-500 uppercase tracking-widest ml-1">Core Features (comma separated)</label>
                      <input type="text" name="features" value={formData.features} onChange={handleInputChange} placeholder="E.g. Fast wind-down, Studio-crafted" className="w-full bg-white/50 backdrop-blur-sm border border-gray-200 p-4 rounded-2xl focus:ring-4 focus:ring-purple-100 focus:border-purple-400/50 outline-none transition-all duration-300 shadow-sm" />
                    </div>
                    <div className="space-y-2.5">
                      <label className="text-[11px] font-black text-gray-500 uppercase tracking-widest ml-1">System Tags (comma separated)</label>
                      <input type="text" name="tags" value={formData.tags} onChange={handleInputChange} placeholder="E.g. Clinical, 45 min" className="w-full bg-white/50 backdrop-blur-sm border border-gray-200 p-4 rounded-2xl focus:ring-4 focus:ring-purple-100 focus:border-purple-400/50 outline-none transition-all duration-300 shadow-sm" />
                    </div>
                  </div>

                  <div className="space-y-2.5 group">
                    <label className="text-[11px] font-black text-gray-500 uppercase tracking-widest ml-1 transition-colors group-focus-within:text-purple-600">Daily Affirmations (one per line)</label>
                    <textarea 
                      name="affirmations" 
                      rows="3" 
                      value={formData.affirmations} 
                      onChange={handleInputChange} 
                      className="w-full bg-white/50 backdrop-blur-sm border border-gray-200 p-4 rounded-2xl focus:ring-4 focus:ring-purple-100 focus:border-purple-400/50 outline-none transition-all duration-300 shadow-sm resize-none"
                    ></textarea>
                  </div>
                </div>
              </section>

              {/* Experience Card */}
              <section className="bg-gradient-to-br from-purple-50 via-indigo-50/50 to-white p-8 rounded-[2rem] border border-purple-100/50 shadow-inner">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-8 h-8 rounded-xl bg-purple-600 flex items-center justify-center shadow-md">
                    <CheckCircle className="text-white" size={16} />
                  </div>
                  <h3 className="font-bold text-lg text-purple-950 font-outfit">Experience Protocol</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-purple-800/60 uppercase tracking-widest ml-1">Subconscious Feel</label>
                    <input type="text" name="feel" value={experience.feel} onChange={handleExperienceChange} className="w-full bg-white/80 border border-purple-200/50 p-3.5 rounded-xl focus:ring-4 ring-purple-100 focus:border-purple-400 transition-all outline-none text-sm" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-purple-800/60 uppercase tracking-widest ml-1">Target Expectations</label>
                    <input type="text" name="expect" value={experience.expect} onChange={handleExperienceChange} className="w-full bg-white/80 border border-purple-200/50 p-3.5 rounded-xl focus:ring-4 ring-purple-100 focus:border-purple-400 transition-all outline-none text-sm" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-purple-800/60 uppercase tracking-widest ml-1">Sonic Modalities</label>
                    <input type="text" name="types" value={experience.types} onChange={handleExperienceChange} className="w-full bg-white/80 border border-purple-200/50 p-3.5 rounded-xl focus:ring-4 ring-purple-100 focus:border-purple-400 transition-all outline-none text-sm" />
                  </div>
                </div>
              </section>

              {/* Assets Group */}
              <section className="space-y-6">
                <h3 className="text-xs font-black text-purple-900/40 uppercase tracking-[0.2em] px-1">Media Assets</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-center">
                  {/* Image Card */}
                  <div className={`group relative bg-white/40 backdrop-blur-md border-2 border-dashed rounded-[2.5rem] p-8 transition-all duration-500 overflow-hidden ${
                    (errors.imageFile || errors.imageUrl) ? "border-red-300 bg-red-50/20 shadow-red-50" : "border-purple-100/50 hover:border-purple-400/50 hover:bg-white/60 hover:shadow-xl hover:shadow-purple-500/5"
                  }`}>
                    <div className="flex gap-2 mb-8 bg-white/80 p-1 rounded-xl shadow-sm ring-1 ring-black/5 w-fit mx-auto relative z-10">
                      <button 
                        type="button"
                        onClick={() => setUseExternalImage(false)}
                        className={`text-[9px] px-4 py-2 rounded-lg font-black tracking-widest transition-all duration-300 ${!useExternalImage ? 'bg-purple-600 text-white shadow-lg shadow-purple-200' : 'text-gray-400 hover:text-purple-600'}`}
                      >
                        UPLOAD IMAGE
                      </button>
                      <button 
                        type="button"
                        onClick={() => setUseExternalImage(true)}
                        className={`text-[9px] px-4 py-2 rounded-lg font-black tracking-widest transition-all duration-300 ${useExternalImage ? 'bg-purple-600 text-white shadow-lg shadow-purple-200' : 'text-gray-400 hover:text-purple-600'}`}
                      >
                        MANUAL URL
                      </button>
                    </div>

                    {!useExternalImage ? (
                      <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        <div className="w-16 h-16 rounded-3xl bg-purple-50 flex items-center justify-center mx-auto text-purple-400 group-hover:scale-110 group-hover:bg-purple-100 transition-all duration-500">
                          <ImageIcon size={32} />
                        </div>
                        <div className="space-y-1">
                          <h3 className="text-[11px] font-black text-gray-700 uppercase tracking-widest">Select Artwork</h3>
                          <p className="text-[10px] text-gray-400 font-medium">PNG, WEBP (Square Recommended)</p>
                        </div>
                        <input 
                          id="imageInput"
                          type="file" 
                          accept="image/*" 
                          onChange={(e) => {
                            setImageFile(e.target.files[0]);
                            if (errors.imageFile) setErrors(prev => ({ ...prev, imageFile: null }));
                          }} 
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        {imageFile && <div className="text-[10px] font-bold text-green-600 bg-green-50 py-1 px-3 rounded-full w-fit mx-auto">Selected: {imageFile.name.substring(0, 15)}...</div>}
                        {errors.imageFile && <p className="text-red-500 text-[10px] font-bold mt-2">{errors.imageFile}</p>}
                      </div>
                    ) : (
                      <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500 text-left px-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Direct Image URL</label>
                          <input 
                            type="url" 
                            placeholder="https://cdn.wishtune.com/art.jpg"
                            value={externalImageUrl}
                            onChange={(e) => setExternalImageUrl(e.target.value)}
                            className={`w-full bg-white/80 border p-3.5 rounded-xl text-xs focus:ring-4 outline-none transition-all ${
                              errors.imageUrl ? "border-red-300 focus:ring-red-100" : "border-purple-100 focus:border-purple-400 shadow-sm"
                            }`}
                          />
                        </div>
                        {errors.imageUrl && <p className="text-red-500 text-[10px] font-bold mt-2">{errors.imageUrl}</p>}
                      </div>
                    )}
                  </div>

                  {/* Audio Card */}
                  <div className={`group relative bg-white/40 backdrop-blur-md border-2 border-dashed rounded-[2.5rem] p-8 transition-all duration-500 overflow-hidden ${
                    errors.audioUrl ? "border-red-300 bg-red-50/20" : "border-indigo-100/50 hover:border-indigo-400/50 hover:bg-white/60 hover:shadow-xl hover:shadow-indigo-500/5"
                  }`}>
                    <div className="flex flex-wrap gap-2 mb-8 bg-white/80 p-1 rounded-xl shadow-sm ring-1 ring-black/5 w-fit mx-auto relative z-10">
                      <button 
                        type="button"
                        onClick={() => setAudioMode('upload')}
                        className={`text-[9px] px-3 py-2 rounded-lg font-black tracking-widest transition-all duration-300 ${audioMode === 'upload' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-gray-400 hover:text-indigo-600'}`}
                      >
                        UPLOAD MP3
                      </button>
                      <button 
                        type="button"
                        onClick={() => setAudioMode('link')}
                        className={`text-[9px] px-3 py-2 rounded-lg font-black tracking-widest transition-all duration-300 ${audioMode === 'link' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-gray-400 hover:text-indigo-600'}`}
                      >
                        MANUAL LINK
                      </button>
                      <button 
                        type="button"
                        onClick={() => setAudioMode('embed')}
                        className={`text-[9px] px-3 py-2 rounded-lg font-black tracking-widest transition-all duration-300 ${audioMode === 'embed' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-gray-400 hover:text-indigo-600'}`}
                      >
                        DRM EMBED
                      </button>
                    </div>

                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500 text-left px-4">
                      {audioMode === 'embed' ? (
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Gocommercially Embed Code / URL</label>
                          <textarea 
                            rows={4}
                            placeholder='<iframe src="..." ...></iframe>'
                            value={embedCode}
                            onChange={(e) => setEmbedCode(e.target.value)}
                            className="w-full bg-white/80 border border-indigo-100 p-3.5 rounded-xl text-xs focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 outline-none transition-all shadow-sm font-mono"
                          />
                          <p className="text-[9px] text-indigo-400 font-bold uppercase tracking-wider mt-1">
                            Paste the iframe snippet or the direct video link!
                          </p>
                        </div>
                      ) : audioMode === 'link' ? (
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Audio File URL</label>
                          <input 
                            type="text"
                            placeholder="https://example.com/audio.mp3"
                            value={externalAudioUrl}
                            onChange={(e) => setExternalAudioUrl(e.target.value)}
                            className="w-full bg-white/80 border border-indigo-100 p-3.5 rounded-xl text-xs focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 outline-none transition-all shadow-sm"
                          />
                        </div>
                      ) : (
                        <div className="space-y-4 text-center">
                          <div className="w-16 h-16 rounded-3xl bg-indigo-50 flex items-center justify-center mx-auto text-indigo-400 group-hover:scale-110 group-hover:bg-indigo-100 transition-all duration-500">
                            <Music size={32} />
                          </div>
                          <div className="space-y-1">
                            <h3 className="text-[11px] font-black text-gray-700 uppercase tracking-widest">
                              {audioFile ? audioFile.name : 'Select Audio Track'}
                            </h3>
                            <p className="text-[10px] text-gray-400 font-medium">MP3, WAV, M4A</p>
                          </div>
                          <input 
                            id="audioInput"
                            type="file" 
                            accept="audio/*" 
                            onChange={(e) => {
                              setAudioFile(e.target.files[0]);
                              if (errors.audioUrl) setErrors(prev => ({ ...prev, audioUrl: null }));
                            }}
                            className="hidden" 
                          />
                          <button 
                            type="button"
                            onClick={() => document.getElementById('audioInput').click()}
                            className="px-6 py-2.5 rounded-xl bg-white border border-indigo-100 text-indigo-600 text-[10px] font-black uppercase tracking-widest hover:bg-indigo-50 transition-colors shadow-sm"
                          >
                            Choose File
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* Upload Status */}
              {isLoading && (
                <div className="space-y-4 bg-purple-50/50 backdrop-blur-md p-8 rounded-[2rem] border border-purple-100/50 animate-pulse">
                  <div className="flex justify-between items-center text-[10px] font-black text-purple-700 uppercase tracking-[0.2em]">
                    <span>Publishing Protocol in Progress...</span>
                    <span className="bg-white/80 px-3 py-1 rounded-lg shadow-sm">
                      {Math.round(uploadProgress.image)}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-purple-100 rounded-full overflow-hidden p-[2px]">
                    <div 
                      className="h-full bg-gradient-to-r from-purple-500 to-indigo-600 rounded-full transition-all duration-500 shadow-[0_0_15px_rgba(147,51,234,0.3)]"
                      style={{ width: `${(uploadProgress.image + (audioFile ? uploadProgress.audio : 100)) / (audioFile ? 2 : 1)}%` }}
                    />
                  </div>
                </div>
              )}

              {message.text && (
                <div className={`p-5 rounded-3xl flex items-center justify-between gap-4 animate-in zoom-in-95 duration-300 border ${
                  message.type === 'error' ? 'bg-red-50 text-red-700 border-red-100 shadow-sm shadow-red-100/50' :
                  message.type === 'success' ? 'bg-green-50 text-green-700 border-green-100 shadow-sm shadow-green-100/50' :
                  'bg-white/80 text-purple-700 border-purple-100/50 backdrop-blur-md shadow-sm'
                }`}>
                   <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                       message.type === 'error' ? 'bg-red-100' :
                       message.type === 'success' ? 'bg-green-100' :
                       'bg-purple-100'
                    }`}>
                      {message.type === 'error' && <AlertCircle size={20} />}
                      {message.type === 'success' && <CheckCircle size={20} />}
                      {message.type === 'info' && <div className="w-3 h-3 rounded-full bg-purple-500 animate-ping" />}
                    </div>
                    <div>
                      <h4 className="font-black text-[10px] uppercase tracking-widest opacity-40">{message.type || 'System Notification'}</h4>
                      <p className="font-bold text-sm tracking-tight leading-tight">{message.text}</p>
                    </div>
                   </div>
                   {message.type === 'success' && (
                     <button type="button" onClick={() => setMessage({text: ""})} className="text-[10px] font-black text-green-800 uppercase bg-white/50 px-4 py-2 rounded-xl border border-green-200/50">Dismiss</button>
                   )}
                </div>
              )}

              <div className="pt-8">
                <button 
                  type="submit" 
                  disabled={isLoading}
                  className="group relative w-full overflow-hidden py-4 rounded-3xl transition-all duration-500 disabled:opacity-50"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 bg-[length:200%_100%] animate-gradient-slow shadow-xl shadow-purple-500/20 ring-4 ring-purple-100 group-hover:scale-[1.02] group-active:scale-[0.98] transition-transform duration-300" />
                  <div className="relative flex items-center justify-center gap-3 text-white">
                    {isLoading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Upload size={20} className="group-hover:-translate-y-1 transition-transform" />
                    )}
                    <span className="text-base font-black uppercase tracking-[0.15em] drop-shadow-sm font-outfit">
                      {isLoading ? "Absorbing Frequency..." : "Finalize & Publish Song"}
                    </span>
                  </div>
                </button>
              </div>
            </form>
          </div>
        </div>


        <footer className="mt-12 text-center text-[10px] font-black uppercase tracking-[0.3em] text-purple-900/20 text-purple-900/40">
           Wishtune Secure Administration &bull; Version 2.1 Final
        </footer>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes gradient-slow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-gradient-slow {
          animation: gradient-slow 6s ease infinite;
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.8s ease-out;
        }
      `}} />
    </div>
  );
};

export default AdminDashboardPage;
