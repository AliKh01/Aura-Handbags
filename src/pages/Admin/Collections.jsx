import { useEffect, useState } from "react";
import { Layers, Pencil, Plus, RefreshCw, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import {
  getCollections,
  getCollectionProductCounts,
  createCollection,
  updateCollection,
  deleteCollection,
} from "../../services/productService";
import ConfirmModal from "../../components/admin/confirmModal";
function Collections() {
  const [collections, setCollections] = useState([]);
  const [productCounts, setProductCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [collectionToDelete, setCollectionToDelete] = useState(null);

  async function fetchCollections() {
    try {
      setLoading(true);
      setError("");

      const [collectionsData, counts] = await Promise.all([
        getCollections(),
        getCollectionProductCounts(),
      ]);

      setCollections(collectionsData);
      setProductCounts(counts);
    } catch (err) {
      console.error("Collections error:", err);
      setError("Unable to load collections. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCollections();
  }, []);

  function startEdit(collection) {
    setEditingId(collection.id);
    setName(collection.name);
  }

  function cancelEdit() {
    setEditingId(null);
    setName("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (isSaving) return;

    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error("Please enter a collection name.");
      return;
    }

    const duplicate = collections.some(
      (collection) =>
        collection.id !== editingId &&
        collection.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );
    if (duplicate) {
      toast.error("A collection with this name already exists.");
      return;
    }

    try {
      setIsSaving(true);

      if (editingId !== null) {
        await updateCollection(editingId, trimmedName);
        toast.success("Collection updated successfully!");
      } else {
        await createCollection(trimmedName);
        toast.success("Collection added successfully!");
      }

      cancelEdit();
      await fetchCollections();
    } catch (err) {
      console.error("Save collection error:", err);
      toast.error(err.message || "Unable to save this collection.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!collectionToDelete || deletingId !== null) return;

    try {
      setDeletingId(collectionToDelete.id);

      await deleteCollection(collectionToDelete.id);

      toast.success(`"${collectionToDelete.name}" deleted.`);

      setCollectionToDelete(null);

      if (editingId === collectionToDelete.id) cancelEdit();

      await fetchCollections();
    } catch (err) {
      console.error("Delete collection error:", err);
      toast.error(err.message || "Unable to delete this collection.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="p-5 md:p-10">
      {/* Page Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-medium text-[#766C51]">Collections</h2>
          <p className="mt-2 text-sm text-[#A5A77D]">
            Manage the collections your products belong to.
          </p>
        </div>

        <button
          onClick={fetchCollections}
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
          {editingId !== null ? "Edit Collection" : "Add New Collection"}
        </h3>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Collection name, e.g. Summer 2026"
            className="w-full rounded-xl border border-[#EDEFE3] p-3 text-sm outline-none focus:border-[#A5A77D]"
          />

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
                : "Add Collection"}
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

      {/* Collections List */}
      <div className="overflow-hidden rounded-2xl border border-[#EDEFE3] bg-white">
        <div className="border-b border-[#EDEFE3] px-6 py-5">
          <h3 className="font-medium">All Collections</h3>
          <p className="mt-1 text-xs text-[#A5A77D]">
            {collections.length} collection{collections.length === 1 ? "" : "s"} found
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-[#A5A77D]">
            Loading collections...
          </div>
        ) : error ? (
          <div className="p-12 text-center">
            <p className="text-sm text-red-500">{error}</p>
            <button
              onClick={fetchCollections}
              className="mt-4 rounded-lg bg-[#EDEFE3] px-4 py-2 text-sm"
            >
              Try Again
            </button>
          </div>
        ) : collections.length === 0 ? (
          <div className="p-12 text-center">
            <Layers size={35} className="mx-auto mb-3 text-[#A5A77D]" />
            <p className="font-medium">No collections yet</p>
            <p className="mt-2 text-sm text-[#A5A77D]">
              Add your first collection using the form above.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left">
              <thead className="bg-[#F8F8F5] text-xs text-[#999486]">
                <tr>
                  <th className="px-6 py-4 font-medium">Collection</th>
                  <th className="px-6 py-4 font-medium">Products</th>
                  <th className="px-6 py-4 font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EDEFE3]">
                {collections.map((collection) => (
                  <tr
                    key={collection.id}
                    className="transition hover:bg-[#FAFAF7]"
                  >
                    <td className="px-6 py-4">
                      <p className="font-medium text-[#766C51]">
                        {collection.name}
                      </p>
                      <p className="mt-1 text-xs text-[#A5A77D]">
                        ID: {collection.id}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm">
                      {productCounts[collection.id] || 0}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => startEdit(collection)}
                          className="flex items-center gap-2 rounded-lg border border-[#EDEFE3] px-3 py-2 text-sm text-[#766C51] transition hover:bg-[#EDEFE3]"
                        >
                          <Pencil size={15} />
                          Edit
                        </button>
                        <button
                          onClick={() => {
                            const count = productCounts[collection.id] || 0;

                            if (count > 0) {
                              toast.error(
                                `"${collection.name}" has ${count} product${count === 1 ? "" : "s"}. Move them to another collection first.`
                              );
                              return;
                            }

                            setCollectionToDelete(collection);
                          }}
                          disabled={deletingId !== null}
                          className="flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                        >
                          <Trash2 size={15} />
                          Delete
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
        isOpen={collectionToDelete !== null}
        title="Delete Collection"
        message={
          collectionToDelete
            ? `Are you sure you want to delete "${collectionToDelete.name}" permanently?`
            : ""
        }
        confirmText="Delete Collection"
        onConfirm={handleDelete}
        onCancel={() => setCollectionToDelete(null)}
        loading={deletingId !== null}
      />
    </section>
  );
}

export default Collections;
