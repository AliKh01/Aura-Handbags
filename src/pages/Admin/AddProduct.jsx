import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { getCollections, getColors, validateProductImage, saveProductWithVariants } from "../../services/productService"

// Keep only valid images; report each rejected file with a toast.
function pickValidImages(files) {
  const validFiles = [];
  for (const file of files) {
    try {
      validateProductImage(file);
      validFiles.push(file);
    } catch (error) {
      toast.error(`${file.name}: ${error.message}`);
    }
  }
  return validFiles;
}
function AddProduct({ onClose, onSuccess }) {
  const accessoryOptions = [
    "Gold-tone chain strap",
    "Short strap",
    "Adjustable genuine leather strap",
    "Long strap",
    "Extra Shoulder Strap",
    "Small Wallet",
    "Coin Purse",
    "Keychain",
    "Bag Charm",
    "Dust Bag",
    "Cosmetic Pouch",
    "Card Holder",
    "Other"
  ]
  const [formData, setFormData] = useState({
    name: "",
    product_type: "handbag",
    description: "",
    price: "",
    cost_price: "",
    material: "",
    length: "",
    height: "",
    width: "",
    collection_id: "",
    is_featured: false,
    is_active: true,
  });
  const [collections, setCollections] = useState([]);
  const [collectionsLoading, setCollectionsLoading] = useState(true);
  const [colors, setColors] = useState([]);
  const [colorsLoading, setColorsLoading] = useState(true);
  const [selectedVariants, setSelectedVariants] = useState([]);
  const [includeAccessories, setIncludeAccessories] = useState([]);
  const [customAccessories, setCustomAccessories] = useState([""]);
  const [accessoryVariant, setAccessoryVariant] = useState({
    stock: "",
    images: [],
  });
  const [isSaving, setIsSaving] = useState(false);
  useEffect(() => {
    async function fetchCollections() {
      try {
        const [collectionsData, colorsData] = await Promise.all([
          getCollections(),
          getColors(),
        ]);

        setCollections(collectionsData);
        setColors(colorsData);
      } catch (error) {
        console.error("Collections error:", error);
      } finally {
        setCollectionsLoading(false);
        setColorsLoading(false)
      }
    }

    fetchCollections();
  }, []);
  function handleChange(e) {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }
  function handleIncludeAccessoryChange(option) {
    setIncludeAccessories((prev) => {
      const isSelected = prev.includes(option);
      if (isSelected && option === "Other") {
        setCustomAccessories([""]);
      }
      return isSelected ? prev.filter((item) => item !== option) : [...prev, option];
    });
  }
  function addVariant() {
    setSelectedVariants((prev) => [
      ...prev,
      {
        colorId: "",
        stock: "",
        images: [],
      },
    ]);
  }

  function removeVariant(index) {
    setSelectedVariants((prev) =>
      prev.filter((_, i) => i !== index)
    );
  }

  function updateVariant(index, field, value) {
    setSelectedVariants((prev) =>
      prev.map((variant, i) =>
        i === index
          ? { ...variant, [field]: value }
          : variant
      )
    );
  }
  function handleImageChange(e, variantIndex = null) {
    const files = pickValidImages(Array.from(e.target.files || []));

    const newImages = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      is_primary: false,
    }));

    if (formData.product_type === "accessory") {
      setAccessoryVariant((prev) => ({
        ...prev,
        images: [...prev.images, ...newImages].map((image, index) => ({
          ...image,
          is_primary:
            prev.images.length === 0 && index === 0
              ? true
              : image.is_primary,
        })),
      }));
    } else {
      setSelectedVariants((prev) =>
        prev.map((variant, index) =>
          index === variantIndex
            ? {
              ...variant,
              images: [...variant.images, ...newImages].map(
                (image, imageIndex) => ({
                  ...image,
                  is_primary:
                    variant.images.length === 0 && imageIndex === 0
                      ? true
                      : image.is_primary,
                })
              ),
            }
            : variant
        )
      );
    }

    e.target.value = "";
  }
  function removeImage(variantIndex, imageIndex) {
    const currentImages =
      formData.product_type === "accessory"
        ? accessoryVariant.images
        : selectedVariants[variantIndex]?.images || [];
    if (currentImages[imageIndex]?.preview) {
      URL.revokeObjectURL(currentImages[imageIndex].preview);
    }

    const updateImages = (images) => {
      const updated = images.filter((_, i) => i !== imageIndex);

      // إذا حذفنا الصورة الرئيسية، تصبح أول صورة هي الرئيسية
      if (images[imageIndex]?.is_primary && updated.length > 0) {
        updated[0].is_primary = true;
      }

      return updated;
    };

    if (formData.product_type === "accessory") {
      setAccessoryVariant((prev) => ({
        ...prev,
        images: updateImages(prev.images),
      }));
    } else {
      setSelectedVariants((prev) =>
        prev.map((variant, i) =>
          i === variantIndex
            ? { ...variant, images: updateImages(variant.images) }
            : variant
        )
      );
    }
  }

  function setPrimaryImage(variantIndex, imageIndex) {
    const updateImages = (images) =>
      images.map((image, i) => ({
        ...image,
        is_primary: i === imageIndex,
      }));

    if (formData.product_type === "accessory") {
      setAccessoryVariant((prev) => ({
        ...prev,
        images: updateImages(prev.images),
      }));
    } else {
      setSelectedVariants((prev) =>
        prev.map((variant, i) =>
          i === variantIndex
            ? { ...variant, images: updateImages(variant.images) }
            : variant
        )
      );
    }
  }
  function validateProductVariants() {
    const allImages =
      formData.product_type === "handbag"
        ? selectedVariants.flatMap((variant) => variant.images)
        : accessoryVariant.images;

    for (const image of allImages) {
      try {
        validateProductImage(image.file);
      } catch (error) {
        return `${image.file.name}: ${error.message}`;
      }
    }
    if (formData.product_type === "handbag") {
      if (selectedVariants.length === 0) {
        return "Please add at least one color.";
      }

      const selectedColorIds = selectedVariants.map(
        (variant) => variant.colorId
      );

      if (selectedColorIds.some((id) => !id)) {
        return "Please select a color for every variant.";
      }

      if (new Set(selectedColorIds).size !== selectedColorIds.length) {
        return "You cannot select the same color twice.";
      }

      for (const variant of selectedVariants) {
        if (
          variant.stock === "" ||
          !Number.isInteger(Number(variant.stock)) ||
          Number(variant.stock) < 0
        ) {
          return "Please enter a valid stock quantity for every color.";
        }

        if (variant.images.length === 0) {
          return "Please add at least one image for every color.";
        }

        if (variant.images.filter((image) => image.is_primary).length !== 1) {
          return "Each color must have exactly one main image.";
        }
      }
    }

    if (formData.product_type === "accessory") {
      if (
        accessoryVariant.stock === "" ||
        !Number.isInteger(Number(accessoryVariant.stock)) ||
        Number(accessoryVariant.stock) < 0
      ) {
        return "Please enter a valid accessory stock quantity.";
      }

      if (accessoryVariant.images.length === 0) {
        return "Please add at least one accessory image.";
      }

      if (
        accessoryVariant.images.filter((image) => image.is_primary).length !== 1
      ) {
        return "Please select exactly one main accessory image.";
      }
    }

    return null;
  }
  async function handleSaveProduct(e) {
    e.preventDefault();
    if (
      formData.material === "Other" &&
      !formData.customMaterial?.trim()
    ) {
      toast.error("Please enter the custom material type.");
      return;
    }
    const validationError = validateProductVariants();
    if (validationError) {
      toast.error(validationError);
      return;
    }

    try {
      setIsSaving(true);

      const variants =
        formData.product_type === "handbag"
          ? selectedVariants.map((variant) => ({
            colorId: Number(variant.colorId),
            stock: Number(variant.stock),
            images: variant.images,
          }))
          : [
            {
              colorId: null,
              stock: Number(accessoryVariant.stock),
              images: accessoryVariant.images,
            },
          ];

      const hasDimensions =
        formData.length !== "" ||
        formData.height !== "" ||
        formData.width !== "";

      const hasAllDimensions =
        formData.length !== "" &&
        formData.height !== "" &&
        formData.width !== "";

      if (hasDimensions && !hasAllDimensions) {
        toast.error("Please enter all three dimensions or leave them empty.");
        return;
      }

      const productData = {
        ...formData,

        material:
          formData.material === "Other"
            ? formData.customMaterial.trim()
            : formData.material,

        dimensions: hasDimensions
          ? `${formData.length} x ${formData.height} x ${formData.width} cm`
          : "",
      };
      const accessories = [
        ...includeAccessories.filter((item) => item !== "Other"),
        ...customAccessories
          .map((item) => item.trim())
          .filter((item) => item !== ""),
      ];
      await saveProductWithVariants(productData, variants, accessories);

      toast.success("Product added successfully!");
      onSuccess();
    } catch (error) {
      console.error("Save product error:", error);
      toast.error(error.message || "Failed to save product.");
    } finally {
      setIsSaving(false);
    }
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-medium text-[#766C51]">
            Add New Product
          </h2>

          <button
            onClick={onClose}
            className="text-2xl text-[#A5A77D] hover:text-[#766C51]"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSaveProduct} className="space-y-5">

          <div>
            <label className="mb-2 block text-sm text-[#766C51]">
              Product Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-[#EDEFE3] p-3 outline-none focus:border-[#A5A77D]"
              placeholder="Enter product name"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-[#766C51]">
              Product Type *
            </label>
            <select
              name="product_type"
              value={formData.product_type}
              onChange={handleChange}
              className="w-full rounded-xl border border-[#EDEFE3] bg-white p-3 outline-none focus:border-[#A5A77D]"
            >
              <option value="handbag">Handbag</option>
              <option value="accessory">Accessory</option>
            </select>
          </div>
          {formData.product_type === "handbag" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-[#766C51]">
                  Product Colors & Stock
                </label>

                <button
                  type="button"
                  onClick={addVariant}
                  className="rounded-lg bg-[#EDEFE3] px-4 py-2 text-sm text-[#766C51] hover:bg-[#A5A77D]/20"
                >
                  + Add Color
                </button>
              </div>

              {selectedVariants.map((variant, index) => (
                <div
                  key={index}
                  className="grid grid-cols-1 gap-3 rounded-xl border border-[#EDEFE3] p-4 sm:grid-cols-3"
                >
                  <select
                    value={variant.colorId}
                    onChange={(e) =>
                      updateVariant(index, "colorId", e.target.value)
                    }
                    disabled={colorsLoading}
                    className="rounded-lg border border-[#EDEFE3] p-3 outline-none focus:border-[#A5A77D]"
                  >
                    <option value="">
                      {colorsLoading ? "Loading colors..." : "Select color"}
                    </option>

                    {colors.map((color) => (
                      <option
                        key={color.id}
                        value={color.id}
                        disabled={selectedVariants.some(
                          (item, i) =>
                            i !== index && item.colorId === String(color.id)
                        )}
                      >
                        {color.name}
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={variant.stock}
                    onChange={(e) =>
                      updateVariant(index, "stock", e.target.value)
                    }
                    placeholder="Stock quantity"
                    className="rounded-lg border border-[#EDEFE3] p-3 outline-none focus:border-[#A5A77D]"
                  />
                  <div className="space-y-3 sm:col-span-3">
                    <label className="block text-sm font-medium text-[#766C51]">
                      Color Images
                    </label>

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={(e) => handleImageChange(e, index)}
                      className="w-full rounded-xl border border-[#EDEFE3] p-3 text-sm"
                    />

                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                      {variant.images.map((image, imageIndex) => (
                        <div
                          key={imageIndex}
                          className="space-y-2 rounded-xl border border-[#EDEFE3] p-2"
                        >
                          <img
                            src={image.preview}
                            alt={`Color image ${imageIndex + 1}`}
                            className="h-32 w-full rounded-lg object-cover"
                          />

                          <button
                            type="button"
                            onClick={() => setPrimaryImage(index, imageIndex)}
                            className={`w-full rounded-lg px-2 py-2 text-xs ${image.is_primary
                              ? "bg-[#A5A77D] text-white"
                              : "bg-[#EDEFE3] text-[#766C51]"
                              }`}
                          >
                            {image.is_primary ? "Main Image ✓" : "Set as Main"}
                          </button>

                          <button
                            type="button"
                            onClick={() => removeImage(index, imageIndex)}
                            className="w-full rounded-lg bg-red-50 px-2 py-2 text-xs text-red-600"
                          >
                            Remove Image
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeVariant(index)}
                    className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 hover:bg-red-100"
                  >
                    Remove Color
                  </button>
                </div>
              ))}
            </div>
          )}
          {formData.product_type === "handbag" && (
            <div className="space-y-3 rounded-lg border border-gray-200 p-4">
              <h3 className="font-semibold text-gray-800">Included Accessories</h3>
              <p className="text-sm text-gray-500">Select the accessories Included with this handbag</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {accessoryOptions.map((option) => (
                  <label key={option} className="flex cursor-pointer items-center gap-2 text-sm">
                    <input type="checkbox" checked={includeAccessories.includes(option)} onChange={() => handleIncludeAccessoryChange(option)} className="h-4 w-4 accent-[#A5A77D]" />
                    {option}
                  </label>
                ))}
              </div>
              {includeAccessories.includes("Other") && (
                <div className="space-y-2 border-t border-gray-200 pt-3">
                  <label className="text-sm font-medium text-gray-700">Custom Accessories</label>
                  {customAccessories.map((item, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input type="text" value={item} onChange={(e) => setCustomAccessories((prev) => prev.map((value, i) => i === index ? e.target.value : value))} placeholder="Enter accessory name" className="w-full rounded-lg border border-gray-300 p-2 text-sm" />
                      <button type="button" onClick={() => setCustomAccessories((prev) => prev.filter((_, i) => i !== index))} className="text-red-500 hover:text-red-800">Remove</button>
                    </div>
                  ))}
                  <button type="button" onClick={() => setCustomAccessories((prev) => [...prev, ""])} className="text-sm font-medium text-[#766C51] hover:underline">
                    + Add another accessory
                  </button>
                </div>
              )}
            </div>
          )}
          {formData.product_type === "accessory" && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-[#766C51]">
                Stock Quantity
              </label>

              <input
                type="number"
                min="0"
                step="1"
                value={accessoryVariant.stock}
                onChange={(e) =>
                  setAccessoryVariant((prev) => ({
                    ...prev,
                    stock: e.target.value,
                  }))
                }
                placeholder="Enter stock quantity"
                className="w-full rounded-xl border border-[#EDEFE3] p-3 outline-none focus:border-[#A5A77D]"
              />
              <div className="space-y-3">
                <label className="block text-sm font-medium text-[#766C51]">
                  Accessory Images
                </label>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={(e) => handleImageChange(e)}
                  className="w-full rounded-xl border border-[#EDEFE3] p-3 text-sm"
                />

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {accessoryVariant.images.map((image, index) => (
                    <div
                      key={index}
                      className="space-y-2 rounded-xl border border-[#EDEFE3] p-2"
                    >
                      <img
                        src={image.preview}
                        alt={`Accessory ${index + 1}`}
                        className="h-32 w-full rounded-lg object-cover"
                      />

                      <button
                        type="button"
                        onClick={() => setPrimaryImage(null, index)}
                        className={`w-full rounded-lg px-2 py-2 text-xs ${image.is_primary
                          ? "bg-[#A5A77D] text-white"
                          : "bg-[#EDEFE3] text-[#766C51]"
                          }`}
                      >
                        {image.is_primary ? "Main Image ✓" : "Set as Main"}
                      </button>

                      <button
                        type="button"
                        onClick={() => removeImage(null, index)}
                        className="w-full rounded-lg bg-red-50 px-2 py-2 text-xs text-red-600"
                      >
                        Remove Image
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          <div>
            <label className="mb-2 block text-sm text-[#766C51]">
              Collection
            </label>

            <select
              name="collection_id"
              value={formData.collection_id}
              onChange={handleChange}
              disabled={collectionsLoading}
              className="w-full rounded-xl border border-[#EDEFE3] bg-white p-3 outline-none focus:border-[#A5A77D]"
            >
              <option value="">
                {collectionsLoading
                  ? "Loading collections..."
                  : "Select a collection (optional)"}
              </option>

              {collections.map((collection) => (
                <option key={collection.id} value={collection.id}>
                  {collection.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-[#766C51]">
                Selling Price (USD) *
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                min="0"
                step="0.01"
                required
                className="w-full rounded-xl border border-[#EDEFE3] p-3 outline-none focus:border-[#A5A77D]"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-[#766C51]">
                Cost Price (USD) *
              </label>
              <input
                type="number"
                name="cost_price"
                value={formData.cost_price}
                onChange={handleChange}
                min="0"
                step="0.01"
                required
                className="w-full rounded-xl border border-[#EDEFE3] p-3 outline-none focus:border-[#A5A77D]"
                placeholder="0.00"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm text-[#766C51]">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              className="w-full rounded-xl border border-[#EDEFE3] p-3 outline-none focus:border-[#A5A77D]"
              placeholder="Enter product description"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-[#766C51]">
                Material
              </label>

              <select
                name="material"
                value={formData.material}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#EDEFE3] bg-white p-3 outline-none focus:border-[#A5A77D]"
              >
                <option value="">Select Material</option>
                <option value="Full-Grain Leather">Full-Grain Leather</option>
                <option value="Top-Grain Leather">Top-Grain Leather</option>
                <option value="Genuine Leather">Genuine Leather</option>
                <option value="Split Leather">Split Leather</option>
                <option value="Suede Leather">Suede Leather</option>
                <option value="Nubuck Leather">Nubuck Leather</option>
                <option value="Patent Leather">Patent Leather</option>
                <option value="PU Leather">PU Leather</option>
                <option value="PVC Leather">PVC Leather</option>
                <option value="Vegan Leather">Vegan Leather</option>
                <option value="Faux Leather">Faux Leather</option>
                <option value="Canvas">Canvas</option>
                <option value="Nylon">Nylon</option>
                <option value="Polyester">Polyester</option>
                <option value="Denim">Denim</option>
                <option value="Other">Other</option>
              </select>

              {formData.material === "Other" && (
                <input
                  type="text"
                  name="customMaterial"
                  value={formData.customMaterial || ""}
                  onChange={handleChange}
                  className="mt-3 w-full rounded-xl border border-[#EDEFE3] p-3 outline-none focus:border-[#A5A77D]"
                  placeholder="Enter material type..."
                />
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm text-[#766C51]">
                Dimensions (cm)
              </label>

              <div className="grid grid-cols-3 gap-3">
                <input
                  type="number"
                  name="length"
                  value={formData.length}
                  onChange={handleChange}
                  min="0"
                  step="any"
                  className="w-full rounded-xl border border-[#EDEFE3] p-3 outline-none focus:border-[#A5A77D]"
                  placeholder="Length"
                />

                <input
                  type="number"
                  name="height"
                  value={formData.height}
                  onChange={handleChange}
                  min="0"
                  step="any"
                  className="w-full rounded-xl border border-[#EDEFE3] p-3 outline-none focus:border-[#A5A77D]"
                  placeholder="Height"
                />

                <input
                  type="number"
                  name="width"
                  value={formData.width}
                  onChange={handleChange}
                  min="0"
                  step="any"
                  className="w-full rounded-xl border border-[#EDEFE3] p-3 outline-none focus:border-[#A5A77D]"
                  placeholder="Width"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm text-[#766C51]">
              <input
                type="checkbox"
                name="is_featured"
                checked={formData.is_featured}
                onChange={handleChange}
                className="accent-[#A5A77D]"
              />
              Featured Product
            </label>

            <label className="flex items-center gap-2 text-sm text-[#766C51]">
              <input
                type="checkbox"
                name="is_active"
                checked={formData.is_active}
                onChange={handleChange}
                className="accent-[#A5A77D]"
              />
              Active Product
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-[#EDEFE3] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#EDEFE3] px-5 py-3 text-sm text-[#766C51]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="rounded-xl bg-[#A5A77D] px-6 py-3 text-sm text-white hover:bg-[#92956D] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? "Saving..." : "Save Product"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default AddProduct;