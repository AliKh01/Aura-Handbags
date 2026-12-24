import { useEffect, useState } from "react";
import { Save, RefreshCw, Store, MapPin, Phone, Instagram, Facebook, Mail } from "lucide-react";
import toast from "react-hot-toast";
import { getStoreSettings, updateStoreSettings } from "../../services/adminService";

const initialSettings = {
  store_name: "AURA Handbags",
  owner_name: "",
  contact_email: "",
  phone: "",
  whatsapp: "",
  instagram_url: "https://www.instagram.com/aura.handbags/",
  facebook_url: "",
  city: "Beirut",
  country: "Lebanon",
  store_description: "",
};

const fields = [
  { name: "store_name", label: "Store Name", required: true },
  { name: "owner_name", label: "Owner / Manager" },
  { name: "contact_email", label: "Contact Email", type: "email" },
  { name: "phone", label: "Phone Number", type: "tel" },
  { name: "whatsapp", label: "WhatsApp Number", type: "tel" },
  { name: "instagram_url", label: "Instagram URL", type: "url" },
  { name: "facebook_url", label: "Facebook URL", type: "url" },
  { name: "city", label: "City" },
  { name: "country", label: "Country" },
];

function Settings() {
  const [settings, setSettings] = useState(initialSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadSettings() {
    try {
      setLoading(true);
      const data = await getStoreSettings();
      setSettings({ ...initialSettings, ...data });
    } catch (error) {
      console.error("Store settings load error:", error);
      toast.error(error.message || "Unable to load store settings.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSettings();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setSettings((current) => ({ ...current, [name]: value }));
  }

  async function handleSave(event) {
    event.preventDefault();
    if (saving) return;

    if (!settings.store_name.trim()) {
      toast.error("Store name is required.");
      return;
    }

    try {
      setSaving(true);
      const payload = { ...settings };
      delete payload.updated_at;
      const updated = await updateStoreSettings(payload);
      setSettings({ ...initialSettings, ...updated });
      toast.success("Store settings saved.");
    } catch (error) {
      console.error("Store settings save error:", error);
      toast.error(error.message || "Unable to save settings.");
    } finally {
      setSaving(false);
    }
  }

  const inputClass = "mt-2 w-full rounded-xl border border-[#EDEFE3] bg-white px-4 py-3 text-sm text-[#766C51] outline-none transition focus:border-[#A5A77D]";

  return (
    <section className="p-5 md:p-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-medium text-[#766C51]">Store Settings</h2>
          <p className="mt-2 text-sm text-[#A5A77D]">Manage your store profile and public contact details.</p>
        </div>
        <button type="button" onClick={loadSettings} disabled={loading || saving} className="flex items-center gap-2 rounded-xl border border-[#EDEFE3] bg-white px-4 py-3 text-sm text-[#766C51] hover:bg-[#EDEFE3] disabled:opacity-50">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="rounded-2xl border border-[#EDEFE3] bg-white p-5 md:p-7">
          <div className="mb-6 flex items-center gap-3">
            <Store size={20} className="text-[#A5A77D]" />
            <div>
              <h3 className="font-medium text-[#766C51]">Store Profile</h3>
              <p className="mt-1 text-xs text-[#999486]">Basic information about your business.</p>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {fields.slice(0, 2).map((field) => (
              <label key={field.name} className="block text-xs font-medium text-[#766C51]">
                {field.label}{field.required ? " *" : ""}
                <input name={field.name} value={settings[field.name] || ""} onChange={handleChange} required={field.required} disabled={loading || saving} className={inputClass} />
              </label>
            ))}
            <label className="block text-xs font-medium text-[#766C51] sm:col-span-2">
              Store Description
              <textarea name="store_description" rows="3" value={settings.store_description || ""} onChange={handleChange} disabled={loading || saving} placeholder="A short introduction about AURA..." className={inputClass + " resize-y"} />
            </label>
          </div>
        </div>

        <div className="rounded-2xl border border-[#EDEFE3] bg-white p-5 md:p-7">
          <div className="mb-6 flex items-center gap-3">
            <Phone size={20} className="text-[#A5A77D]" />
            <div>
              <h3 className="font-medium text-[#766C51]">Contact Information</h3>
              <p className="mt-1 text-xs text-[#999486]">Ways customers can reach your store.</p>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {fields.slice(2, 5).map((field) => (
              <label key={field.name} className="block text-xs font-medium text-[#766C51]">
                {field.label}
                <input type={field.type || "text"} name={field.name} value={settings[field.name] || ""} onChange={handleChange} disabled={loading || saving} className={inputClass} />
              </label>
            ))}
            <div className="flex items-start gap-2 rounded-xl bg-[#F8F9F5] p-4 text-xs leading-5 text-[#8D897B] sm:col-span-2">
              <Mail size={16} className="mt-0.5 shrink-0" />
              Use an international format for phone and WhatsApp numbers, including the country code.
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#EDEFE3] bg-white p-5 md:p-7">
          <div className="mb-6 flex items-center gap-3">
            <Instagram size={20} className="text-[#A5A77D]" />
            <div>
              <h3 className="font-medium text-[#766C51]">Social Media & Location</h3>
              <p className="mt-1 text-xs text-[#999486]">Store social links and business location.</p>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {fields.slice(5).map((field) => (
              <label key={field.name} className="block text-xs font-medium text-[#766C51]">
                {field.label}
                <input type={field.type || "text"} name={field.name} value={settings[field.name] || ""} onChange={handleChange} disabled={loading || saving} className={inputClass} />
              </label>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="flex items-center gap-2 text-xs text-[#999486]"><MapPin size={14} /> Currency is currently fixed to USD across the store.</p>
          <button type="submit" disabled={loading || saving} className="flex items-center gap-2 rounded-xl bg-[#766C51] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#625941] disabled:cursor-not-allowed disabled:opacity-50">
            <Save size={17} /> {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default Settings;
