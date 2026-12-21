import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Package,
  ShoppingBag,
  Layers,
  RefreshCw,
  Plus,
  Pencil,
  Trash2
} from "lucide-react";

import toast from "react-hot-toast";
import { getAdminProducts, deleteProductRecords } from "../../services/productService";
import AddProduct from "./AddProduct";
import EditProduct from "./editProduct";
import ConfirmModal from "../../components/admin/confirmModal";
function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);

  async function handleDeleteProduct() {
    if (!productToDelete || deletingId !== null) return;

    try {
      setDeletingId(productToDelete.id);

      await deleteProductRecords(productToDelete.id);

      toast.success(`"${productToDelete.name}" deleted.`);

      setProductToDelete(null);

      await fetchProducts();
    } catch (err) {
      console.error("Delete product error:", err);
      toast.error("Unable to delete this product. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }
  async function fetchProducts() {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminProducts();
      setProducts(data);
    } catch (err) {
      console.error("Products error:", err);
      setError("Unable to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesType =
        activeFilter === "all" ||
        product.product_type === activeFilter;

      return matchesSearch && matchesType;
    });
  }, [products, search, activeFilter]);

  const handbagCount = products.filter(
    (product) => product.product_type === "handbag"
  ).length;

  const accessoryCount = products.filter(
    (product) => product.product_type === "accessory"
  ).length;

  return (
    <section className="p-5 md:p-10">

      {/* Page Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-medium text-[#766C51]">
            Products
          </h2>

          <p className="mt-2 text-sm text-[#A5A77D]">
            Manage your handbags and accessories.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddProduct(true)}
            className="flex items-center gap-2 rounded-xl bg-[#A5A77D] px-4 py-3 text-sm text-white transition hover:bg-[#92966C]"
          >
            <Plus size={17} />
            Add Product
          </button>

          <button
            onClick={fetchProducts}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-[#EDEFE3] bg-white px-4 py-3 text-sm transition hover:bg-[#EDEFE3] disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-[#EDEFE3] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#999486]">
              Total Products
            </p>
            <Package size={20} />
          </div>

          <h3 className="mt-4 text-2xl font-medium">
            {loading ? "..." : products.length}
          </h3>
        </div>

        <div className="rounded-2xl border border-[#EDEFE3] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#999486]">
              Handbags
            </p>
            <ShoppingBag size={20} />
          </div>

          <h3 className="mt-4 text-2xl font-medium">
            {loading ? "..." : handbagCount}
          </h3>
        </div>

        <div className="rounded-2xl border border-[#EDEFE3] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#999486]">
              Accessories
            </p>
            <Layers size={20} />
          </div>

          <h3 className="mt-4 text-2xl font-medium">
            {loading ? "..." : accessoryCount}
          </h3>
        </div>

      </div>

      {/* Search and Filters */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div className="relative w-full sm:max-w-sm">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A5A77D]"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-xl border border-[#EDEFE3] bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#A5A77D]"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto">
          {[
            { label: "All Products", value: "all" },
            { label: "Handbags", value: "handbag" },
            { label: "Accessories", value: "accessory" },
          ].map((filter) => (
            <button
              key={filter.value}
              onClick={() => setActiveFilter(filter.value)}
              className={`shrink-0 rounded-xl px-4 py-3 text-sm transition ${activeFilter === filter.value
                ? "bg-[#A5A77D] text-white"
                : "border border-[#EDEFE3] bg-white text-[#766C51] hover:bg-[#EDEFE3]"
                }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

      </div>

      {/* Products List */}
      <div className="overflow-hidden rounded-2xl border border-[#EDEFE3] bg-white">

        <div className="border-b border-[#EDEFE3] px-6 py-5">
          <h3 className="font-medium">
            Product Inventory
          </h3>

          <p className="mt-1 text-xs text-[#A5A77D]">
            {filteredProducts.length} products found
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-[#A5A77D]">
            Loading products...
          </div>
        ) : error ? (
          <div className="p-12 text-center">
            <p className="text-sm text-red-500">{error}</p>

            <button
              onClick={fetchProducts}
              className="mt-4 rounded-lg bg-[#EDEFE3] px-4 py-2 text-sm"
            >
              Try Again
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center">
            <Package
              size={35}
              className="mx-auto mb-3 text-[#A5A77D]"
            />

            <p className="font-medium">
              No products found
            </p>

            <p className="mt-2 text-sm text-[#A5A77D]">
              Try changing your search or filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">

              <thead className="bg-[#F8F8F5] text-xs text-[#999486]">
                <tr>
                  <th className="px-6 py-4 font-medium">Product</th>
                  <th className="px-6 py-4 font-medium">Type</th>
                  <th className="px-6 py-4 font-medium">Collection</th>
                  <th className="px-6 py-4 font-medium">Price</th>
                  <th className="px-6 py-4 font-medium">Stock</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EDEFE3]">
                {filteredProducts.map((product) => {
                  const totalStock = (product.variants || []).reduce(
                    (total, variant) => total + variant.stock,
                    0
                  );

                  return (
                    <tr
                      key={product.id}
                      className="transition hover:bg-[#FAFAF7]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.image || "/images/product-1.jpeg"}
                            alt={product.name}
                            className="h-14 w-14 rounded-xl bg-[#F8F8F5] object-cover"
                          />

                          <div>
                            <p className="font-medium text-[#766C51]">
                              {product.name}
                            </p>

                            <p className="mt-1 text-xs text-[#A5A77D]">
                              ID: {product.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm">
                        {product.product_type === "accessory"
                          ? "Accessory"
                          : "Handbag"}
                      </td>

                      <td className="px-6 py-4 text-sm">
                        {product.collection || "—"}
                      </td>

                      <td className="px-6 py-4 text-sm font-medium">
                        ${Number(product.price).toFixed(2)}
                      </td>

                      <td className="px-6 py-4 text-sm">
                        {totalStock}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs ${totalStock > 0
                            ? "bg-[#EDEFE3] text-[#71805C]"
                            : "bg-red-50 text-red-500"
                            }`}
                        >
                          {totalStock > 0
                            ? "In Stock"
                            : "Out of Stock"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => setSelectedProduct(product)} className="flex items-center gap-2 rounded-lg border border-[#EDEFE3] px-3 py-2 text-sm text-[#766C51] transition hover:bg-[#EDEFE3]"><Pencil size={15} />
                            Edit</button>
                          <button
                            onClick={() => setProductToDelete(product)}
                            disabled={deletingId !== null}
                            className="flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                          >
                            <Trash2 size={15} />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>

            </table>
          </div>
        )}

      </div>
      {showAddProduct && (
        <AddProduct
          onClose={() => setShowAddProduct(false)}
          onSuccess={() => {
            setShowAddProduct(false);
            fetchProducts();
          }}
        />
      )}
      {selectedProduct && (
        <EditProduct
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onSuccess={() => {
            setSelectedProduct(null);
            fetchProducts();
          }}
        />
      )}
      <ConfirmModal
        isOpen={productToDelete !== null}
        title="Delete Product"
        message={
          productToDelete
            ? `Are you sure you want to delete "${productToDelete.name}" permanently? This will also delete its colors, images and accessories.`
            : ""
        }
        confirmText="Delete Product"
        onConfirm={handleDeleteProduct}
        onCancel={() => setProductToDelete(null)}
        loading={deletingId !== null}
      />
    </section>

  );
}

export default Products;