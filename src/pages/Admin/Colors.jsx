import { useEffect, useState } from "react";
import { Palette, Pencil, Plus, RefreshCw, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import {
  getColors,
  getColorVariantCounts,
  createColor,
  updateColor,
  deleteColor,
} from "../../services/productService";
import ConfirmModal from "../../components/admin/confirmModal";
const HEX_PATTERN = /^#[0-9a-fA-F]{6}$/;

function Colors() {
  const [colors, setColors] = useState([]);
  const [variantCounts, setVariantCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [hexCode, setHexCode] = useState("#766c51");
  const [editingId, setEditingId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [colorToDelete, setColorToDelete] = useState(null);
  async function fetchColors() {
    try {
      setLoading(true);
      setError("");

      const [colorsData, counts] = await Promise.all([
        getColors(),
        getColorVariantCounts(),
      ]);

      setColors(colorsData);
      setVariantCounts(counts);
    } catch (err) {
      console.error("Colors error:", err);
      setError("Unable to load colors. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchColors();
  }, []);

  function startEdit(color) {
    setEditingId(color.id);
    setName(color.name);
    setHexCode(color.hex_code || "#766c51");
  }

  function cancelEdit() {
    setEditingId(null);
    setName("");
    setHexCode("#766c51");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (isSaving) return;

    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error("Please enter a color name.");
      return;
    }

    const normalizedHex = hexCode.trim().toLowerCase();
    if (!HEX_PATTERN.test(normalizedHex)) {
      toast.error("Please enter a valid hex code, e.g. #766c51.");
      return;
    }

    const duplicate = colors.some(
      (color) =>
        color.id !== editingId &&
        color.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );
    if (duplicate) {
      toast.error("A color with this name already exists.");
      return;
    }

    try {
      setIsSaving(true);

      if (editingId !== null) {
        await updateColor(editingId, {
          name: trimmedName,
          hex_code: normalizedHex,
        });
        toast.success("Color updated successfully!");
      } else {
        await createColor({ name: trimmedName, hex_code: normalizedHex });
        toast.success("Color added successfully!");
      }

      cancelEdit();
      await fetchColors();
    } catch (err) {
      console.error("Save color error:", err);
      toast.error(err.message || "Unable to save this color.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!colorToDelete || deletingId !== null) return;

    try {
      setDeletingId(colorToDelete.id);
      await deleteColor(colorToDelete.id);

      toast.success(`"${colorToDelete.name}" deleted.`);

      setColorToDelete(null);

      if (editingId === colorToDelete.id) cancelEdit();

      await fetchColors();
    } catch (err) {
      console.error("Delete color error:", err);
      toast.error(err.message || "Unable to delete this color.");
    } finally {
      setDeletingId(null);
    }
  }

  const pickerValue = HEX_PATTERN.test(hexCode.trim())
    ? hexCode.trim().toLowerCase()
    : "#766c51";

  return (
    <section className="p-5 md:p-10">
      {/* Page Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-medium text-[#766C51]">Colors</h2>
          <p className="mt-2 text-sm text-[#A5A77D]">
            Manage the colors available for your products.
          </p>
        </div>

        <button
          onClick={fetchColors}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-[#EDEFE3] bg-white px-4 py-3 text-sm transition hover:bg-[#EDEFE3] disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Add / Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="mb-6 rounded-2xl border border-[#EDEFE3] bg-white p-6"
      >
        <h3 className="mb-4 font-medium text-[#766C51]">
          {editingId !== null ? "Edit Color" : "Add New Color"}
        </h3>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Color name, e.g. Burgundy"
            className="w-full rounded-xl border border-[#EDEFE3] p-3 text-sm outline-none focus:border-[#A5A77D]"
          />

          <div className="flex shrink-0 items-center gap-2">
            <input
              type="color"
              value={pickerValue}
              onChange={(e) => setHexCode(e.target.value)}
              aria-label="Pick a color"
              className="h-11 w-14 cursor-pointer rounded-xl border border-[#EDEFE3] bg-white p-1"
            />
            <input
              type="text"
              value={hexCode}
              onChange={(e) => setHexCode(e.target.value)}
              placeholder="#766c51"
              className="w-28 rounded-xl border border-[#EDEFE3] p-3 text-sm outline-none focus:border-[#A5A77D]"
            />
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#A5A77D] px-5 py-3 text-sm text-white transition hover:bg-[#92966C] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {editingId !== null ? <Pencil size={16} /> : <Plus size={16} />}
            {isSaving
              ? "Saving..."
              : editingId !== null
                ? "Save Changes"
                : "Add Color"}
          </button>

          {editingId !== null && (
            <button
              type="button"
              onClick={cancelEdit}
              disabled={isSaving}
              className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#EDEFE3] px-5 py-3 text-sm text-[#766C51] transition hover:bg-[#EDEFE3] disabled:opacity-50"
            >
              <X size={16} />
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Colors List */}
      <div className="overflow-hidden rounded-2xl border border-[#EDEFE3] bg-white">
        <div className="border-b border-[#EDEFE3] px-6 py-5">
          <h3 className="font-medium">All Colors</h3>
          <p className="mt-1 text-xs text-[#A5A77D]">
            {colors.length} color{colors.length === 1 ? "" : "s"} found
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-[#A5A77D]">
            Loading colors...
          </div>
        ) : error ? (
          <div className="p-12 text-center">
            <p className="text-sm text-red-500">{error}</p>
            <button
              onClick={fetchColors}
              className="mt-4 rounded-lg bg-[#EDEFE3] px-4 py-2 text-sm"
            >
              Try Again
            </button>
          </div>
        ) : colors.length === 0 ? (
          <div className="p-12 text-center">
            <Palette size={35} className="mx-auto mb-3 text-[#A5A77D]" />
            <p className="font-medium">No colors yet</p>
            <p className="mt-2 text-sm text-[#A5A77D]">
              Add your first color using the form above.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left">
              <thead className="bg-[#F8F8F5] text-xs text-[#999486]">
                <tr>
                  <th className="px-6 py-4 font-medium">Color</th>
                  <th className="px-6 py-4 font-medium">Hex Code</th>
                  <th className="px-6 py-4 font-medium">Used By</th>
                  <th className="px-6 py-4 font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EDEFE3]">
                {colors.map((color) => (
                  <tr
                    key={color.id}
                    className="transition hover:bg-[#FAFAF7]"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span
                          className="h-9 w-9 shrink-0 rounded-full border border-[#EDEFE3]"
                          style={{
                            backgroundColor: HEX_PATTERN.test(
                              color.hex_code || ""
                            )
                              ? color.hex_code
                              : "#ffffff",
                          }}
                        />
                        <div>
                          <p className="font-medium text-[#766C51]">
                            {color.name}
                          </p>
                          <p className="mt-1 text-xs text-[#A5A77D]">
                            ID: {color.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm">
                      {color.hex_code || "—"}
                    </td>

                    <td className="px-6 py-4 text-sm">
                      {variantCounts[color.id] || 0} variant
                      {(variantCounts[color.id] || 0) === 1 ? "" : "s"}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => startEdit(color)}
                          className="flex items-center gap-2 rounded-lg border border-[#EDEFE3] px-3 py-2 text-sm text-[#766C51] transition hover:bg-[#EDEFE3]"
                        >
                          <Pencil size={15} />
                          Edit
                        </button>
                        <button
                          onClick={() => {
                            const count = variantCounts[color.id] || 0;

                            if (count > 0) {
                              toast.error(
                                `"${color.name}" is used by ${count} product variant${count === 1 ? "" : "s"}. Remove it from those products first.`
                              );
                              return;
                            }

                            setColorToDelete(color);
                          }}
                          disabled={deletingId !== null}
                          className="flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                        >
                          <Trash2 size={15} />
                          {deletingId === color.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <ConfirmModal
        isOpen={colorToDelete !== null}
        title="Delete Color"
        message={
          colorToDelete
            ? `Are you sure you want to delete "${colorToDelete.name}" permanently?`
            : ""
        }
        confirmText="Delete Color"
        onConfirm={handleDelete}
        onCancel={() => setColorToDelete(null)}
        loading={deletingId !== null}
      />
    </section>
  );
}

export default Colors;
