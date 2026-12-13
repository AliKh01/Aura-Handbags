import { useState, useEffect } from "react";
import { getColors } from "../../services/productService";
function EditProduct({ product, onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        name: product.name || "",
        product_type: product.product_type || "handbag",
        description: product.description || "",
        price: product.price || "",
        cost_price: product.cost_price || "",
        material: product.material || "",
        length: product.dimensions?.replace(" cm", "").split(" x ")[0] || "",
        height: product.dimensions?.replace(" cm", "").split(" x ")[1] || "",
        width: product.dimensions?.replace(" cm", "").split(" x ")[2] || "",
        collection_id: product.collection_id || "",
        is_featured: product.is_featured ?? false,
        is_active: product.is_active ?? true,
    });

    const [selectedVariants, setSelectedVariants] = useState(
        product.variants?.map((variant) => ({
            id: variant.id,
            color_id: variant.color?.id || "",
            color_name: variant.color?.name || "Accessory",
            hex_code: variant.color?.hex_code || "#ffffff",
            stock: variant.stock ?? 0,
            images: variant.images || [],
        })) || []
    );
    const [colors, setColors] = useState([]);
    const [colorsLoading, setColorsLoading] = useState(true);
    const [newVariants, setNewVariants] = useState([]);
    useEffect(() => {
        async function loadColors() {
            try {
                const data = await getColors();
                setColors(data);
            } catch (error) {
                console.error("Error Loading colors:", error);
            } finally {
                setColorsLoading(false);
            }
        }
        loadColors();
    }, []);
    function handleChange(e) {
        const { name, value, type, checked } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    }

    function updateVariant(variantId, field, value) {
        setSelectedVariants((prev) =>
            prev.map((variant) =>
                variant.id === variantId
                    ? { ...variant, [field]: value }
                    : variant
            )
        );
    }

    function addImages(variantId, e) {
        const files = Array.from(e.target.files || []);

        const newImages = files.map((file) => ({
            id: `${Date.now()}-${Math.random()}`,
            file,
            image_url: URL.createObjectURL(file),
            is_primary: false,
        }));

        setSelectedVariants((prev) =>
            prev.map((variant) => {
                if (variant.id !== variantId) return variant;

                const images = [...variant.images, ...newImages];

                if (variant.images.length === 0 && images.length > 0) {
                    images[0].is_primary = true;
                }

                return { ...variant, images };
            })
        );

        e.target.value = "";
    }

    function removeImage(variantId, imageId) {
        setSelectedVariants((prev) =>
            prev.map((variant) => {
                if (variant.id !== variantId) return variant;

                const deletedImage = variant.images.find(
                    (image) => image.id === imageId
                );

                let images = variant.images.filter(
                    (image) => image.id !== imageId
                );

                if (deletedImage?.is_primary && images.length > 0) {
                    images = images.map((image, index) => ({
                        ...image,
                        is_primary: index === 0,
                    }));
                }

                return { ...variant, images };
            })
        );
    }

    function setPrimaryImage(variantId, imageId) {
        setSelectedVariants((prev) =>
            prev.map((variant) =>
                variant.id === variantId
                    ? {
                        ...variant,
                        images: variant.images.map((image) => ({
                            ...image,
                            is_primary: image.id === imageId,
                        })),
                    }
                    : variant
            )
        );
    }
    const addNewVariant = (colorId) => {
        const selectedColor = colors.find((color) => color.id === Number(colorId));
        if (!selectedColor) return;
        const alreadyExists = selectedVariants.some((variant) => variant.color_id === selectedColor.id) || newVariants.some((variant) => variant.color_id === selectedColor.id);
        if (alreadyExists) return;
        setNewVariants((prev) => [...prev, {
            color_id: selectedColor.id,
            color_name: selectedColor.name,
            hex_code: selectedColor.hex_code,
            stock: 0,
            images: [],
        }
        ])
    }
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">

                {/* Header */}
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-medium text-[#766C51]">
                            Edit Product
                        </h2>
                        <p className="mt-1 text-sm text-[#A5A77D]">
                            Update product information.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="text-2xl text-[#A5A77D] hover:text-[#766C51]"
                    >
                        ×
                    </button>
                </div>

                <form onSubmit={(e) => e.preventDefault()} className="space-y-5">

                    {/* Product Name */}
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

                    {/* Product Type */}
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

                    {/* Handbag Colors & Stock */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">Add New Color</label>
                        <select value="" onChange={(e) => addNewVariant(e.target.value)} className="w-full border rounded-lg p-2">
                            <option value="">{colorsLoading ? "Loading colors..." : "Select a color"}</option>
                            {colors.filter((color) => !selectedVariants.some((variant) => variant.color_id === color.id)).map((color) => (<option key={color.id} value={color.id}>{color.name}</option>))}
                        </select>
                    </div>
                    {formData.product_type === "handbag" && (
                        <div className="space-y-4">
                            <label className="block text-sm font-medium text-[#766C51]">
                                Product Colors & Stock
                            </label>

                            {selectedVariants.map((variant) => (
                                <div
                                    key={variant.id}
                                    className="grid grid-cols-1 gap-3 rounded-xl border border-[#EDEFE3] p-4 sm:grid-cols-3"
                                >
                                    {/* Color */}
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="h-8 w-8 shrink-0 rounded-full border border-gray-300"
                                            style={{ backgroundColor: variant.hex_code }}
                                        />

                                        <span className="text-sm font-medium text-[#766C51]">
                                            {variant.color_name}
                                        </span>
                                    </div>

                                    {/* Stock */}
                                    <input
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={variant.stock}
                                        onChange={(e) =>
                                            updateVariant(
                                                variant.id,
                                                "stock",
                                                e.target.value
                                            )
                                        }
                                        placeholder="Stock quantity"
                                        className="rounded-lg border border-[#EDEFE3] p-3 outline-none focus:border-[#A5A77D]"
                                    />

                                    {/* Images */}
                                    <div className="space-y-3 sm:col-span-3">
                                        <label className="block text-sm font-medium text-[#766C51]">
                                            Color Images
                                        </label>

                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            multiple
                                            onChange={(e) => addImages(variant.id, e)}
                                            className="w-full rounded-xl border border-[#EDEFE3] p-3 text-sm"
                                        />

                                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                                            {variant.images.map((image) => (
                                                <div
                                                    key={image.id}
                                                    className="space-y-2 rounded-xl border border-[#EDEFE3] p-2"
                                                >
                                                    <img
                                                        src={
                                                            image.file
                                                                ? image.image_url
                                                                : image.image_url
                                                        }
                                                        alt={`${variant.color_name} image`}
                                                        className="h-32 w-full rounded-lg object-cover"
                                                    />

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setPrimaryImage(variant.id, image.id)
                                                        }
                                                        className={`w-full rounded-lg px-2 py-2 text-xs ${image.is_primary
                                                            ? "bg-[#A5A77D] text-white"
                                                            : "bg-[#EDEFE3] text-[#766C51]"
                                                            }`}
                                                    >
                                                        {image.is_primary
                                                            ? "Main Image ✓"
                                                            : "Set as Main"}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removeImage(variant.id, image.id)
                                                        }
                                                        className="w-full rounded-lg bg-red-50 px-2 py-2 text-xs text-red-600"
                                                    >
                                                        Remove Image
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    {newVariants.map((variant, index) => (
                        <div key={variant.colorId} className="border rounded-xl p-4 mb-4">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <span className="w-5 h-5 rounded-full border" style={{ backgroundColor: variant.hex_code }} />
                                    <h4 className="font-semibold">{variant.color_name}</h4>
                                </div>
                                <button type="button" onClick={() => setNewVariants((prev) => prev.filter((_, i) => i !== index))} className="text-red-500 text-sm">Remove</button>
                            </div>
                            <label className="block text-sm mb-1">Stock</label>
                            <input type="number" min="0" value={variant.stock} onChange={(e) => selectedVariants((prev) => prev.map((item, i) => i === index ? { ...item, stock: Number(e.target.value) } : item))} className="w-full border rounded-lg p-2" />
                        </div>
                    ))}
                    {/* Accessory Stock & Images */}
                    {formData.product_type === "accessory" && (
                        <div className="space-y-3">
                            {selectedVariants.map((variant) => (
                                <div
                                    key={variant.id}
                                    className="space-y-3 rounded-xl border border-[#EDEFE3] p-4"
                                >
                                    <label className="block text-sm font-medium text-[#766C51]">
                                        Stock Quantity
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={variant.stock}
                                        onChange={(e) =>
                                            updateVariant(
                                                variant.id,
                                                "stock",
                                                e.target.value
                                            )
                                        }
                                        placeholder="Enter stock quantity"
                                        className="w-full rounded-xl border border-[#EDEFE3] p-3 outline-none focus:border-[#A5A77D]"
                                    />

                                    <label className="block text-sm font-medium text-[#766C51]">
                                        Accessory Images
                                    </label>

                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        multiple
                                        onChange={(e) => addImages(variant.id, e)}
                                        className="w-full rounded-xl border border-[#EDEFE3] p-3 text-sm"
                                    />

                                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                                        {variant.images.map((image) => (
                                            <div
                                                key={image.id}
                                                className="space-y-2 rounded-xl border border-[#EDEFE3] p-2"
                                            >
                                                <img
                                                    src={image.image_url}
                                                    alt="Accessory"
                                                    className="h-32 w-full rounded-lg object-cover"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setPrimaryImage(variant.id, image.id)
                                                    }
                                                    className={`w-full rounded-lg px-2 py-2 text-xs ${image.is_primary
                                                        ? "bg-[#A5A77D] text-white"
                                                        : "bg-[#EDEFE3] text-[#766C51]"
                                                        }`}
                                                >
                                                    {image.is_primary
                                                        ? "Main Image ✓"
                                                        : "Set as Main"}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeImage(variant.id, image.id)
                                                    }
                                                    className="w-full rounded-lg bg-red-50 px-2 py-2 text-xs text-red-600"
                                                >
                                                    Remove Image
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Collection */}
                    <div>
                        <label className="mb-2 block text-sm text-[#766C51]">
                            Collection
                        </label>

                        <input
                            type="text"
                            name="collection_id"
                            value={formData.collection_id}
                            onChange={handleChange}
                            placeholder="Collection ID"
                            className="w-full rounded-xl border border-[#EDEFE3] p-3 outline-none focus:border-[#A5A77D]"
                        />
                    </div>

                    {/* Prices */}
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
                                placeholder="0.00"
                                className="w-full rounded-xl border border-[#EDEFE3] p-3 outline-none focus:border-[#A5A77D]"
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
                                placeholder="0.00"
                                className="w-full rounded-xl border border-[#EDEFE3] p-3 outline-none focus:border-[#A5A77D]"
                            />
                        </div>
                    </div>

                    {/* Description */}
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

                    {/* Material & Dimensions */}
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
                                    placeholder="Length"
                                    className="w-full rounded-xl border border-[#EDEFE3] p-3 outline-none focus:border-[#A5A77D]"
                                />

                                <input
                                    type="number"
                                    name="height"
                                    value={formData.height}
                                    onChange={handleChange}
                                    min="0"
                                    step="any"
                                    placeholder="Height"
                                    className="w-full rounded-xl border border-[#EDEFE3] p-3 outline-none focus:border-[#A5A77D]"
                                />

                                <input
                                    type="number"
                                    name="width"
                                    value={formData.width}
                                    onChange={handleChange}
                                    min="0"
                                    step="any"
                                    placeholder="Width"
                                    className="w-full rounded-xl border border-[#EDEFE3] p-3 outline-none focus:border-[#A5A77D]"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Featured & Active */}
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

                    {/* Buttons */}
                    <div className="flex justify-end gap-3 border-t border-[#EDEFE3] pt-5">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl border border-[#EDEFE3] px-5 py-3 text-sm text-[#766C51]"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            className="rounded-xl bg-[#A5A77D] px-6 py-3 text-sm text-white hover:bg-[#92956D]"
                        >
                            Save Changes
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}

export default EditProduct;