import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Home } from "lucide-react";
import toast from "react-hot-toast";
import { getColors, getCollections, updateProductWithVariants, validateProductImage } from "../../services/productService";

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
    const [collections, setCollections] = useState([]);
    const [collectionsLoading, setCollectionsLoading] = useState(true);
    const [newVariants, setNewVariants] = useState([]);
    const [removedVariantIds, setRemovedVariantIds] = useState([]);
    const [removedImages, setRemovedImages] = useState([]);
    const [isSaving, setIsSaving] = useState(false);
    const savedAccessories = product.accessories || [];
    const [includeAccessories, setIncludeAccessories] = useState(
        savedAccessories
            .map((item) => item.name)
            .filter((name) => accessoryOptions.includes(name))
    );

    const [customAccessories, setCustomAccessories] = useState(
        savedAccessories
            .map((item) => item.name)
            .filter((name) => !accessoryOptions.includes(name))
    );
    useEffect(() => {
        async function loadColors() {
            try {
                const [colorsData, collectionsData] = await Promise.all([
                    getColors(),
                    getCollections(),
                ]);
                setColors(colorsData);
                setCollections(collectionsData);
            } catch (error) {
                console.error("Error loading colors/collections:", error);
            } finally {
                setColorsLoading(false);
                setCollectionsLoading(false);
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
        const files = pickValidImages(Array.from(e.target.files || []));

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
        const variant = selectedVariants.find((item) => item.id === variantId);
        const image = variant?.images.find((item) => item.id === imageId);

        // Existing database images are deleted on save; newly added
        // files only need their preview URL revoked.
        if (image && !image.file) {
            setRemovedImages((prev) => [
                ...prev,
                { id: image.id, image_url: image.image_url },
            ]);
        } else if (image?.file) {
            URL.revokeObjectURL(image.image_url);
        }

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

    // Add a new empty color card
    function addNewVariant() {
        const hasEmptyColor = newVariants.some(
            (variant) => !variant.color_id
        );

        if (hasEmptyColor) {
            toast.error("Please select a color first.");
            return;
        }

        setNewVariants((prev) => [
            ...prev,
            {
                color_id: "",
                color_name: "",
                hex_code: "#ffffff",
                stock: 0,
                images: [],
            },
        ]);
    }

    // Select color for a new card
    function updateNewVariantColor(index, colorId) {
        const selectedColor = colors.find(
            (color) => color.id === Number(colorId)
        );

        if (!selectedColor) return;

        const alreadyExists =
            selectedVariants.some(
                (variant) => Number(variant.color_id) === selectedColor.id
            ) ||
            newVariants.some(
                (variant, i) =>
                    i !== index &&
                    Number(variant.color_id) === selectedColor.id
            );

        if (alreadyExists) {
            toast.error("This color already exists.");
            return;
        }

        setNewVariants((prev) =>
            prev.map((variant, i) =>
                i === index
                    ? {
                        ...variant,
                        color_id: selectedColor.id,
                        color_name: selectedColor.name,
                        hex_code: selectedColor.hex_code,
                    }
                    : variant
            )
        );
    }

    // Update new color stock
    function updateNewVariantStock(index, value) {
        setNewVariants((prev) =>
            prev.map((variant, i) =>
                i === index
                    ? { ...variant, stock: value }
                    : variant
            )
        );
    }

    // Add images to a new color
    function addNewVariantImages(index, e) {
        const files = pickValidImages(Array.from(e.target.files || []));

        setNewVariants((prev) =>
            prev.map((variant, i) => {
                if (i !== index) return variant;

                const newImages = files.map((file) => ({
                    id: `${Date.now()}-${Math.random()}`,
                    file,
                    image_url: URL.createObjectURL(file),
                    is_primary: false,
                }));

                const images = [...variant.images, ...newImages];

                if (variant.images.length === 0 && images.length > 0) {
                    images[0].is_primary = true;
                }

                return { ...variant, images };
            })
        );

        e.target.value = "";
    }

    // Set primary image for a new color
    function setNewVariantPrimary(index, imageId) {
        setNewVariants((prev) =>
            prev.map((variant, i) =>
                i === index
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

    // Remove image from a new color
    function removeNewVariantImage(index, imageId) {
        setNewVariants((prev) =>
            prev.map((variant, i) => {
                if (i !== index) return variant;

                const deletedImage = variant.images.find(
                    (image) => image.id === imageId
                );

                let images = variant.images.filter(
                    (image) => image.id !== imageId
                );

                if (deletedImage?.is_primary && images.length > 0) {
                    images = images.map((image, imageIndex) => ({
                        ...image,
                        is_primary: imageIndex === 0,
                    }));
                }

                return { ...variant, images };
            })
        );
    }
    function removeSelectedVariant(variantIndex) {
        const variant = selectedVariants[variantIndex];

        if (variant) {
            // The whole variant (with its images) is deleted on save.
            setRemovedVariantIds((prev) => [...prev, variant.id]);
            variant.images.forEach((image) => {
                if (image.file) URL.revokeObjectURL(image.image_url);
            });
        }

        setSelectedVariants((prev) =>
            prev.filter((_, index) => index !== variantIndex)
        );
    }
    function handleIncludeAccessoryChange(option) {
        if (option === "Other") {
            if (customAccessories.length > 0) {
                setCustomAccessories([]);
            } else {
                setCustomAccessories([""]);
            }
            return;
        }

        setIncludeAccessories((prev) =>
            prev.includes(option)
                ? prev.filter((item) => item !== option)
                : [...prev, option]
        );
    }
    function getAccessoriesToSave() {
        // Duplicates (including case/whitespace variants) are removed
        // in productService before saving.
        return [
            ...includeAccessories.filter((item) => item !== "Other"),
            ...customAccessories
                .map((item) => item.trim())
                .filter((item) => item !== ""),
        ];
    }

    function validateBeforeSave() {
        if (!formData.name.trim()) {
            return "Please enter the product name.";
        }

        for (const field of ["price", "cost_price"]) {
            const value = formData[field];
            if (value === "" || Number.isNaN(Number(value)) || Number(value) < 0) {
                return "Please enter a valid price and cost price.";
            }
        }

        const dimensionValues = [formData.length, formData.height, formData.width];
        const hasDimensions = dimensionValues.some((value) => value !== "");
        const hasAllDimensions = dimensionValues.every((value) => value !== "");
        if (hasDimensions && !hasAllDimensions) {
            return "Please enter all three dimensions or leave them empty.";
        }
        if (
            hasAllDimensions &&
            dimensionValues.some(
                (value) => Number.isNaN(Number(value)) || Number(value) < 0
            )
        ) {
            return "Please enter valid dimensions.";
        }

        if (
            formData.collection_id !== "" &&
            !Number.isInteger(Number(formData.collection_id))
        ) {
            return "Collection ID must be a whole number.";
        }

        const allVariants = [...selectedVariants, ...newVariants];

        if (formData.product_type === "handbag" && allVariants.length === 0) {
            return "Please add at least one color.";
        }

        for (const variant of newVariants) {
            if (!variant.color_id) {
                return "Please select a color for every new variant.";
            }
        }

        const colorIds = allVariants
            .map((variant) => variant.color_id)
            .filter(Boolean)
            .map(Number);
        if (new Set(colorIds).size !== colorIds.length) {
            return "You cannot select the same color twice.";
        }

        for (const variant of allVariants) {
            if (
                variant.stock === "" ||
                !Number.isInteger(Number(variant.stock)) ||
                Number(variant.stock) < 0
            ) {
                return "Please enter a valid stock quantity for every variant.";
            }

            if (variant.images.length === 0) {
                return formData.product_type === "handbag"
                    ? "Please add at least one image for every color."
                    : "Please add at least one accessory image.";
            }
        }

        return null;
    }

    async function handleSaveChanges() {
        if (isSaving) return;

        const validationError = validateBeforeSave();
        if (validationError) {
            toast.error(validationError);
            return;
        }

        const hasDimensions =
            formData.length !== "" &&
            formData.height !== "" &&
            formData.width !== "";

        const productData = {
            name: formData.name.trim(),
            product_type: formData.product_type,
            description: formData.description,
            price: Number(formData.price),
            cost_price: Number(formData.cost_price),
            material: formData.material,
            dimensions: hasDimensions
                ? `${formData.length} x ${formData.height} x ${formData.width} cm`
                : "",
            collection_id: formData.collection_id,
            is_featured: formData.is_featured,
            is_active: formData.is_active,
        };

        try {
            setIsSaving(true);

            await updateProductWithVariants(product.id, productData, {
                existingVariants: selectedVariants,
                newVariants,
                removedVariantIds,
                removedImages,
                accessories: getAccessoriesToSave(),
            });

            toast.success("Product updated successfully!");
            onSuccess?.();
            onClose();
        } catch (error) {
            console.error("Error updating product:", error);
            toast.error(error.message || "Failed to update product.");
        } finally {
            setIsSaving(false);
        }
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

                    <div className="flex items-center gap-4">
                        <Link
                            to="/"
                            className="flex items-center gap-2 rounded-lg border border-[#EDEFE3] px-3 py-2 text-sm text-[#766C51] transition hover:bg-[#EDEFE3]"
                        >
                            <Home size={15} />
                            Home
                        </Link>

                        <button
                            type="button"
                            onClick={onClose}
                            className="text-2xl text-[#A5A77D] hover:text-[#766C51]"
                        >
                            ×
                        </button>
                    </div>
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
                    {formData.product_type === "handbag" && (
                        <div className="space-y-4">

                            <div className="flex items-center justify-between">
                                <label className="block text-sm font-medium text-[#766C51]">
                                    Product Colors & Stock
                                </label>

                                <button
                                    type="button"
                                    onClick={addNewVariant}
                                    className="rounded-lg bg-[#A5A77D] px-4 py-2 text-sm text-white hover:bg-[#92956D]"
                                >
                                    + Add Color
                                </button>
                            </div>

                            {/* Existing Colors */}
                            {selectedVariants.map((variant, index) => (
                                <div
                                    key={variant.id}
                                    className="grid grid-cols-1 gap-3 rounded-xl border border-[#EDEFE3] p-4 sm:grid-cols-3"
                                >
                                    <div className="flex items-center justify-between gap-3 sm:col-span-3">
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="h-8 w-8 shrink-0 rounded-full border border-gray-300"
                                                style={{ backgroundColor: variant.hex_code }}
                                            />

                                            <span className="text-sm font-medium text-[#766C51]">
                                                {variant.color_name}
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => removeSelectedVariant(index)}
                                            className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 hover:bg-red-100"
                                        >
                                            Remove Color
                                        </button>
                                    </div>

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
                                                        src={image.image_url}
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

                            {/* New Colors */}
                            {newVariants.map((variant, index) => (
                                <div
                                    key={index}
                                    className="space-y-4 rounded-xl border border-[#A5A77D] p-4"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span
                                                className="h-7 w-7 rounded-full border"
                                                style={{
                                                    backgroundColor: variant.hex_code,
                                                }}
                                            />

                                            <h4 className="font-semibold text-[#766C51]">
                                                {variant.color_name || "New Color"}
                                            </h4>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setNewVariants((prev) =>
                                                    prev.filter((_, i) => i !== index)
                                                )
                                            }
                                            className="text-sm text-red-500"
                                        >
                                            Remove Color
                                        </button>
                                    </div>

                                    {/* Select Color */}
                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-[#766C51]">
                                            Select Color *
                                        </label>

                                        <select
                                            value={variant.color_id}
                                            onChange={(e) =>
                                                updateNewVariantColor(index, e.target.value)
                                            }
                                            className="w-full rounded-lg border border-[#EDEFE3] bg-white p-3"><option value="">
                                                {colorsLoading
                                                    ? "Loading colors..."
                                                    : "Select a color"}
                                            </option>

                                            {colors
                                                .filter(
                                                    (color) =>
                                                        !selectedVariants.some(
                                                            (item) =>
                                                                Number(item.color_id) === color.id
                                                        ) &&
                                                        !newVariants.some(
                                                            (item, i) =>
                                                                i !== index &&
                                                                Number(item.color_id) === color.id
                                                        )
                                                )
                                                .map((color) => (
                                                    <option
                                                        key={color.id}
                                                        value={color.id}
                                                    >
                                                        {color.name}
                                                    </option>
                                                ))}
                                        </select>
                                    </div>

                                    {/* Stock and Images only after selecting color */}
                                    {variant.color_id && (
                                        <>
                                            <div>
                                                <label className="mb-2 block text-sm font-medium text-[#766C51]">
                                                    Stock
                                                </label>

                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="1"
                                                    value={variant.stock}
                                                    onChange={(e) =>
                                                        updateNewVariantStock(
                                                            index,
                                                            e.target.value
                                                        )
                                                    }
                                                    className="w-full rounded-lg border border-[#EDEFE3] p-3"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-sm font-medium text-[#766C51]">
                                                    Color Images *
                                                </label>

                                                <input
                                                    type="file"
                                                    accept="image/jpeg,image/png,image/webp"
                                                    multiple
                                                    onChange={(e) =>
                                                        addNewVariantImages(index, e)
                                                    }
                                                    className="w-full rounded-xl border border-[#EDEFE3] p-3 text-sm"
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                                                {variant.images.map((image) => (
                                                    <div
                                                        key={image.id}
                                                        className="space-y-2 rounded-xl border border-[#EDEFE3] p-2"
                                                    >
                                                        <img
                                                            src={image.image_url}
                                                            alt={variant.color_name}
                                                            className="h-32 w-full rounded-lg object-cover"
                                                        />

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setNewVariantPrimary(
                                                                    index,
                                                                    image.id
                                                                )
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
                                                                removeNewVariantImage(
                                                                    index,
                                                                    image.id
                                                                )
                                                            }
                                                            className="w-full rounded-lg bg-red-50 px-2 py-2 text-xs text-red-600"
                                                        >
                                                            Remove Image
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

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
                                    : "No collection"}
                            </option>

                            {collections.map((collection) => (
                                <option key={collection.id} value={collection.id}>
                                    {collection.name}
                                </option>
                            ))}
                        </select>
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

                    {/* Material & Dimensions & Included Accessories */}
                    <div className="grid gap-5 sm:grid-cols-2">

                        {/* Material */}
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

                        {/* Dimensions */}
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

                        {/* Included Accessories */}
                        {formData.product_type === "handbag" && (
                            <div className="space-y-4 rounded-xl border border-[#EDEFE3] p-5 sm:col-span-2">

                                <div>
                                    <h3 className="font-semibold text-[#766C51]">
                                        Included Accessories
                                    </h3>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Select the accessories included with this handbag
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                    {accessoryOptions.map((option) => (
                                        <label
                                            key={option}
                                            className="flex min-w-0 cursor-pointer items-center gap-2 text-sm text-gray-700"
                                        >
                                            <input
                                                type="checkbox"
                                                onChange={() => handleIncludeAccessoryChange(option)}
                                                className="h-4 w-4 shrink-0 accent-[#A5A77D]"
                                                checked={
                                                    option === "Other"
                                                        ? customAccessories.length > 0
                                                        : includeAccessories.includes(option)
                                                }
                                            />

                                            <span>{option}</span>
                                        </label>
                                    ))}
                                </div>

                                {customAccessories.length > 0 && (
                                    <div className="space-y-3 border-t border-[#EDEFE3] pt-4">

                                        <label className="text-sm font-medium text-[#766C51]">
                                            Custom Accessories
                                        </label>

                                        {customAccessories.map((item, index) => (
                                            <div key={index} className="flex items-center gap-2">
                                                <input
                                                    type="text"
                                                    value={item}
                                                    onChange={(e) =>
                                                        setCustomAccessories((prev) =>
                                                            prev.map((value, i) =>
                                                                i === index ? e.target.value : value
                                                            )
                                                        )
                                                    }
                                                    placeholder="Enter accessory name"
                                                    className="w-full rounded-lg border border-[#EDEFE3] p-3 text-sm outline-none focus:border-[#A5A77D]"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setCustomAccessories((prev) =>
                                                            prev.filter((_, i) => i !== index)
                                                        )
                                                    }
                                                    className="shrink-0 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 hover:bg-red-100"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        ))}

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setCustomAccessories((prev) => [...prev, ""])
                                            }
                                            className="text-sm font-medium text-[#766C51] hover:underline"
                                        >
                                            + Add another accessory
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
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
                            disabled={isSaving}
                            className="rounded-xl border border-[#EDEFE3] px-5 py-3 text-sm text-[#766C51] disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            onClick={handleSaveChanges}
                            disabled={isSaving}
                            className="rounded-xl bg-[#A5A77D] px-6 py-3 text-sm text-white hover:bg-[#92956D] disabled:opacity-50"
                        >
                            {isSaving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}

export default EditProduct;