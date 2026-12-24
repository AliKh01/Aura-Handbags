import { supabase } from "../lib/supabase";

// Public select: never expose cost_price to visitors.
// Admin select adds it back for the dashboard / edit form.
function buildProductSelect(includeCostPrice) {
  return `
  id,
  name,
  product_type,
  description,
  price,${includeCostPrice ? "\n  cost_price," : ""}
  material,
  dimensions,
  collection_id,
  stock,
  is_featured,
  is_active,
  collections (
    id,
    name
  ),
  product_accessories (
    id,
    name
  ),
  product_variants (
    id,
    stock,
    colors (
      id,
      name,
      hex_code
    ),
    variant_images (
      id,
      image_url,
      is_primary,
      display_order
    )
  )
`;
}

const productSelect = buildProductSelect(false);
const adminProductSelect = buildProductSelect(true);

function formatProduct(product) {
  const variants = (product.product_variants || []).map((variant) => {
    const images = [...(variant.variant_images || [])].sort(
      (a, b) => {
        if (a.is_primary !== b.is_primary) {
          return a.is_primary ? -1 : 1;
        }

        return a.display_order - b.display_order;
      }
    );

    return {
      id: variant.id,
      color: variant.colors || null,
      stock: variant.stock,
      available: variant.stock > 0,
      images: images.map((image) => ({
        id: image.id,
        image_url: image.image_url,
        is_primary: image.is_primary,
        display_order: image.display_order,
      })),
    };
  });

  // Get the main product image
  const productImage =
    variants.flatMap((variant) => variant.images)
      .find((image) => image.is_primary)?.image_url ||
    variants[0]?.images[0]?.image_url ||
    "/images/product-1.jpeg";

  return {
    ...product,
    image: productImage,
    collection: product.collections?.name || "",
    accessories: (product.product_accessories || []).map((accessory) => ({
      id: accessory.id,
      name: accessory.name,
    })),
    variants,

    // Accessories can have no colors
    colors: variants
      .filter((variant) => variant.color)
      .map((variant) => variant.color),
  };
}

export async function getProducts() {
  const { data, error } = await supabase
    .from("products")
    .select(productSelect)
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data.map(formatProduct);
}

export async function getFeaturedProducts(limit = 3) {
  const { data, error } = await supabase
    .from("products")
    .select(productSelect)
    .eq("is_active", true)
    .eq("product_type", "handbag")
    .eq("is_featured", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;

  return data.map(formatProduct);
}
// Get a limited number of active products by type
export async function getHomeProducts(type, limit = 4) {
  const { data, error } = await supabase
    .from("products")
    .select(productSelect)
    .eq("is_active", true)
    .eq("product_type", type)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;

  return (data || []).map(formatProduct);
}
// Get latest active products from all categories
export async function getNewArrivals(limit = 4) {
  const { data, error } = await supabase
    .from("products")
    .select(productSelect)
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;

  return (data || []).map(formatProduct);
}
export async function getAdminProducts() {
  const { data, error } = await supabase
    .from("products")
    .select(adminProductSelect)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data.map(formatProduct);
}
export async function getProductById(id) {
  const { data, error } = await supabase
    .from("products")
    .select(productSelect)
    .eq("id", id)
    .eq("is_active", true)
    .single();

  if (error) throw error;

  return formatProduct(data);
}
export async function createProduct(productData) {
  const { data, error } = await supabase
    .from("products")
    .insert({
      name: productData.name,
      product_type: productData.product_type,
      description: productData.description || null,
      price: Number(productData.price),
      cost_price: Number(productData.cost_price),
      material: productData.material || null,
      dimensions: productData.dimensions || null,
      collection_id: productData.collection_id || null,
      stock: 0,
      is_featured: productData.is_featured ?? false,
      is_active: productData.is_active ?? true,
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}
// Trim, drop empties, and remove duplicates ignoring case,
// keeping the first-seen spelling (e.g. "Mirror" stays "Mirror").
export function dedupeAccessories(accessories) {
  const seen = new Set();
  const result = [];

  for (const item of accessories || []) {
    const name = String(item ?? "").trim();
    if (!name) continue;

    const key = name.toLowerCase();
    if (seen.has(key)) continue;

    seen.add(key);
    result.push(name);
  }

  return result;
}

export async function createProductAccessories(productId, accessories) {
  const names = dedupeAccessories(accessories);
  if (names.length === 0) return [];

  const accessoriesData = names.map((name) => ({
    product_id: productId,
    name,
  }));

  const { data, error } = await supabase
    .from("product_accessories")
    .insert(accessoriesData)
    .select();

  if (error) throw error;

  return data;
}
export async function updateProductAccessories(productId, accessories) {
  // 1. Delete old accessories
  const { error: deleteError } = await supabase
    .from("product_accessories")
    .delete()
    .eq("product_id", productId);

  if (deleteError) throw deleteError;

  // 2. Add updated accessories
  if (accessories.length > 0) {
    await createProductAccessories(productId, accessories);
  }
}
export async function getCollections() {
  const { data, error } = await supabase
    .from("collections")
    .select("id, name")
    .order("name", { ascending: true });

  if (error) throw error;

  return data;
}
export async function getColors() {
  const { data, error } = await supabase
    .from("colors")
    .select("id, name, hex_code")
    .order("name", { ascending: true });

  if (error) throw error;

  return data;
}

// ---------- Collections CRUD (admin) ----------

export async function createCollection(name) {
  const { data, error } = await supabase
    .from("collections")
    .insert({ name: name.trim() })
    .select("id, name")
    .single();

  if (error) throw error;

  return data;
}

export async function updateCollection(id, name) {
  const { data, error } = await supabase
    .from("collections")
    .update({ name: name.trim() })
    .eq("id", id)
    .select("id, name")
    .single();

  if (error) throw error;

  return data;
}

// Product count per collection id, e.g. { 3: 5, 7: 2 }.
export async function getCollectionProductCounts() {
  const { data, error } = await supabase
    .from("products")
    .select("collection_id")
    .not("collection_id", "is", null);

  if (error) throw error;

  const counts = {};
  for (const row of data || []) {
    counts[row.collection_id] = (counts[row.collection_id] || 0) + 1;
  }
  return counts;
}

export async function deleteCollection(id) {
  // Block deletion while products still belong to this collection,
  // so products never lose their collection silently.
  const { count, error: countError } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("collection_id", id);

  if (countError) throw countError;

  if (count > 0) {
    throw new Error(
      `This collection has ${count} product${count === 1 ? "" : "s"}. Move them to another collection first.`
    );
  }

  const { error } = await supabase
    .from("collections")
    .delete()
    .eq("id", id);

  if (error) throw error;
}

// ---------- Colors CRUD (admin) ----------

export async function createColor({ name, hex_code }) {
  const { data, error } = await supabase
    .from("colors")
    .insert({ name: name.trim(), hex_code })
    .select("id, name, hex_code")
    .single();

  if (error) throw error;

  return data;
}

export async function updateColor(id, { name, hex_code }) {
  const { data, error } = await supabase
    .from("colors")
    .update({ name: name.trim(), hex_code })
    .eq("id", id)
    .select("id, name, hex_code")
    .single();

  if (error) throw error;

  return data;
}

// Variant count per color id, e.g. { 2: 4, 9: 1 }.
export async function getColorVariantCounts() {
  const { data, error } = await supabase
    .from("product_variants")
    .select("color_id")
    .not("color_id", "is", null);

  if (error) throw error;

  const counts = {};
  for (const row of data || []) {
    counts[row.color_id] = (counts[row.color_id] || 0) + 1;
  }
  return counts;
}

export async function deleteColor(id) {
  // Block deletion while product variants still use this color.
  const { count, error: countError } = await supabase
    .from("product_variants")
    .select("id", { count: "exact", head: true })
    .eq("color_id", id);

  if (countError) throw countError;

  if (count > 0) {
    throw new Error(
      `This color is used by ${count} product variant${count === 1 ? "" : "s"}. Remove it from those products first.`
    );
  }

  const { error } = await supabase
    .from("colors")
    .delete()
    .eq("id", id);

  if (error) throw error;
}
export function validateProductImage(file) {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  const maxSize = 5 * 1024 * 1024;

  if (!allowedTypes.includes(file.type)) {
    throw new Error(
      "Only JPEG, PNG, and WebP images are allowed."
    );
  }

  if (file.size > maxSize) {
    throw new Error(
      "Image size must not exceed 5MB."
    );
  }

  return true;
}
export async function uploadProductImage(file) {
  const fileExt = file.name.split(".").pop().toLowerCase();

  const filePath = `${crypto.randomUUID()}.${fileExt}`;

  const { error } = await supabase.storage
    .from("product-images")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

  if (error) throw error;

  const { data } = supabase.storage
    .from("product-images")
    .getPublicUrl(filePath);

  return {
    path: filePath,
    url: data.publicUrl,
  };
}
export async function deleteProductImages(paths) {
  if (!paths || paths.length === 0) return;

  const { error } = await supabase.storage
    .from("product-images")
    .remove(paths);

  if (error) throw error;
}
export async function createProductVariant({
  productId,
  colorId = null,
  stock,
}) {
  const { data, error } = await supabase
    .from("product_variants")
    .insert({
      product_id: productId,
      color_id: colorId,
      stock: Number(stock),
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}
export async function createVariantImages(variantId, images, startOrder = 0) {
  if (!images || images.length === 0) return [];

  const imagesData = images.map((image, index) => ({
    variant_id: variantId,
    image_url: image.url,
    is_primary: image.is_primary ?? index === 0,
    display_order: startOrder + index,
  }));

  const { data, error } = await supabase
    .from("variant_images")
    .insert(imagesData)
    .select();

  if (error) throw error;

  return data;
}
export async function updateProductStock(productId, totalStock) {
  const { data, error } = await supabase
    .from("products")
    .update({
      stock: Number(totalStock),
    })
    .eq("id", productId)
    .select()
    .single();

  if (error) throw error;

  return data;
}
export async function deleteProductRecords(productId) {
  // Delete product accessories
  const { error: accessoriesError } = await supabase
    .from("product_accessories")
    .delete()
    .eq("product_id", productId);

  if (accessoriesError) throw accessoriesError;
  // 1. جلب Variants التابعة للمنتج
  const { data: variants, error: variantsError } = await supabase
    .from("product_variants")
    .select("id")
    .eq("product_id", productId);

  if (variantsError) throw variantsError;

  const variantIds = variants.map((variant) => variant.id);

  // 2. جلب روابط الصور قبل حذف سجلاتها، لحذف الملفات من التخزين
  let imageUrls = [];
  if (variantIds.length > 0) {
    const { data: images, error: fetchImagesError } = await supabase
      .from("variant_images")
      .select("image_url")
      .in("variant_id", variantIds);

    if (fetchImagesError) throw fetchImagesError;

    imageUrls = (images || []).map((image) => image.image_url);

    const { error: imagesError } = await supabase
      .from("variant_images")
      .delete()
      .in("variant_id", variantIds);

    if (imagesError) throw imagesError;
  }

  // 3. حذف Variants
  const { error: deleteVariantsError } = await supabase
    .from("product_variants")
    .delete()
    .eq("product_id", productId);

  if (deleteVariantsError) throw deleteVariantsError;

  // 4. حذف المنتج
  const { error: deleteProductError } = await supabase
    .from("products")
    .delete()
    .eq("id", productId);

  if (deleteProductError) throw deleteProductError;

  // 5. حذف ملفات الصور من التخزين (best-effort: المنتج انحذف خلاص،
  // ففشل التخزين ما لازم يبين كأن الحذف فشل)
  const storagePaths = imageUrls
    .map((url) => storagePathFromUrl(url))
    .filter(Boolean);

  if (storagePaths.length > 0) {
    try {
      await deleteProductImages(storagePaths);
    } catch (storageError) {
      console.error("Storage cleanup failed:", storageError);
    }
  }
}
export async function saveProductWithVariants(productData, variants, accessories = []) {
  let productId = null;
  const uploadedPaths = [];

  try {
    // 1. Validate all images before starting
    variants.forEach((variant) => {
      variant.images.forEach((image) => {
        validateProductImage(image.file);
      });
    });

    // 2. Create product
    const product = await createProduct(productData);
    productId = product.id;

    let totalStock = 0;

    // 3. Create variants and their images
    for (const variant of variants) {
      const stock = Number(variant.stock);

      const createdVariant = await createProductVariant({
        productId,
        colorId: variant.colorId,
        stock,
      });

      totalStock += stock;

      const uploadedImages = [];

      for (const image of variant.images) {
        const uploaded = await uploadProductImage(image.file);

        uploadedPaths.push(uploaded.path);

        uploadedImages.push({
          ...uploaded,
          is_primary: image.is_primary,
        });
      }

      await createVariantImages(
        createdVariant.id,
        uploadedImages
      );
    }
    // 4. Save product accessories
    if (accessories.length > 0) {
      await createProductAccessories(productId, accessories);
    }

    // 5. Update total product stock
    await updateProductStock(productId, totalStock);



    return product;
  } catch (error) {
    // 6. Try cleaning database records
    if (productId !== null) {
      try {
        await deleteProductRecords(productId);
      } catch (cleanupError) {
        console.error("Database cleanup failed:", cleanupError);
      }
    }

    // 7. Try cleaning uploaded files
    try {
      await deleteProductImages(uploadedPaths);
    } catch (cleanupError) {
      console.error("Storage cleanup failed:", cleanupError);
    }

    throw error;
  }
}

// Extract the storage path from a public product-images URL, if present.
function storagePathFromUrl(url) {
  if (!url) return null;
  const marker = "/product-images/";
  const index = url.indexOf(marker);
  if (index === -1) return null;
  return decodeURIComponent(url.slice(index + marker.length).split("?")[0]);
}

// Exactly one primary image when a variant has images.
function normalizePrimary(images) {
  const firstPrimaryIndex = images.findIndex((image) => image.is_primary);
  const primaryIndex = firstPrimaryIndex === -1 ? 0 : firstPrimaryIndex;
  return images.map((image, index) => ({
    ...image,
    is_primary: index === primaryIndex,
  }));
}

/**
 * Save all edits for an existing product.
 *
 * existingVariants: [{ id, stock, images: [{ id, image_url, is_primary } | { file, image_url, is_primary }] }]
 *   Images with a `file` are newly added in the form and get uploaded;
 *   images without one are existing rows whose primary/order is synced.
 * newVariants: [{ color_id, stock, images: [{ file, is_primary }] }]
 * removedVariantIds: ids of existing variants the user removed.
 * removedImages: [{ id, image_url }] existing images the user removed
 *   from variants that still exist.
 * accessories: full replacement list (deduped here), or undefined to leave as-is.
 *
 * Note: Supabase has no multi-table transaction here, so operations are
 * ordered uploads/inserts first and deletes last; on failure, newly
 * uploaded files that were never referenced are cleaned up.
 */
export async function updateProductWithVariants(
  productId,
  productData,
  {
    existingVariants = [],
    newVariants = [],
    removedVariantIds = [],
    removedImages = [],
    accessories,
  } = {}
) {
  const uploadedPaths = [];
  const referencedPaths = new Set();

  try {
    // 1. Validate every new image file before touching anything.
    for (const variant of [...existingVariants, ...newVariants]) {
      for (const image of variant.images || []) {
        if (image.file) validateProductImage(image.file);
      }
    }

    // 2. Upload new image files first.
    async function uploadNewImages(variant) {
      const prepared = [];
      for (const image of variant.images || []) {
        if (image.file) {
          const uploaded = await uploadProductImage(image.file);
          uploadedPaths.push(uploaded.path);
          prepared.push({ ...image, url: uploaded.url, path: uploaded.path, isNew: true });
        } else {
          prepared.push({ ...image, isNew: false });
        }
      }
      return normalizePrimary(prepared);
    }

    const preparedExisting = [];
    for (const variant of existingVariants) {
      preparedExisting.push({ ...variant, images: await uploadNewImages(variant) });
    }
    const preparedNew = [];
    for (const variant of newVariants) {
      preparedNew.push({ ...variant, images: await uploadNewImages(variant) });
    }

    // 3. Update the product row (including total stock).
    const totalStock = [...preparedExisting, ...preparedNew].reduce(
      (sum, variant) => sum + Number(variant.stock || 0),
      0
    );

    const { error: productError } = await supabase
      .from("products")
      .update({
        name: productData.name,
        product_type: productData.product_type,
        description: productData.description || null,
        price: Number(productData.price),
        cost_price: Number(productData.cost_price),
        material: productData.material || null,
        dimensions: productData.dimensions || null,
        collection_id: productData.collection_id
          ? Number(productData.collection_id)
          : null,
        stock: totalStock,
        is_featured: productData.is_featured ?? false,
        is_active: productData.is_active ?? true,
      })
      .eq("id", productId);

    if (productError) throw productError;

    // 4. Existing variants: stock + image sync.
    for (const variant of preparedExisting) {
      const { error: variantError } = await supabase
        .from("product_variants")
        .update({ stock: Number(variant.stock) })
        .eq("id", variant.id)
        .eq("product_id", productId);

      if (variantError) throw variantError;

      // Sync kept image rows (primary flag + order).
      for (const [index, image] of variant.images.entries()) {
        if (image.isNew) continue;
        const { error } = await supabase
          .from("variant_images")
          .update({ is_primary: image.is_primary, display_order: index })
          .eq("id", image.id)
          .eq("variant_id", variant.id);
        if (error) throw error;
      }

      // Insert newly uploaded image rows.
      const newImages = variant.images
        .map((image, index) => ({ image, index }))
        .filter(({ image }) => image.isNew);

      if (newImages.length > 0) {
        const rows = newImages.map(({ image, index }) => ({
          variant_id: variant.id,
          image_url: image.url,
          is_primary: image.is_primary,
          display_order: index,
        }));
        const { error } = await supabase.from("variant_images").insert(rows);
        if (error) throw error;
        newImages.forEach(({ image }) => referencedPaths.add(image.path));
      }
    }

    // 5. New variants with their images.
    for (const variant of preparedNew) {
      const created = await createProductVariant({
        productId,
        colorId: variant.color_id ? Number(variant.color_id) : null,
        stock: Number(variant.stock),
      });

      if (variant.images.length > 0) {
        await createVariantImages(
          created.id,
          variant.images.map((image) => ({
            url: image.url,
            is_primary: image.is_primary,
          }))
        );
        variant.images.forEach((image) => {
          if (image.path) referencedPaths.add(image.path);
        });
      }
    }

    // 6. Removed images from surviving variants (rows, then storage).
    const removedImageIds = removedImages.map((image) => image.id).filter(Boolean);
    if (removedImageIds.length > 0) {
      const { error } = await supabase
        .from("variant_images")
        .delete()
        .in("id", removedImageIds);
      if (error) throw error;
    }
    const removedStoragePaths = removedImages
      .map((image) => storagePathFromUrl(image.image_url))
      .filter(Boolean);
    if (removedStoragePaths.length > 0) {
      await deleteProductImages(removedStoragePaths);
    }

    // 7. Removed variants: image rows + storage, then variant rows.
    //    Only variants that actually belong to this product are touched.
    if (removedVariantIds.length > 0) {
      const { data: ownedVariants, error: ownedError } = await supabase
        .from("product_variants")
        .select("id")
        .eq("product_id", productId)
        .in("id", removedVariantIds);
      if (ownedError) throw ownedError;

      const ownedIds = (ownedVariants || []).map((variant) => variant.id);

      if (ownedIds.length > 0) {
        const { data: images, error: imagesError } = await supabase
          .from("variant_images")
          .select("id, image_url")
          .in("variant_id", ownedIds);
        if (imagesError) throw imagesError;

        const { error: deleteImagesError } = await supabase
          .from("variant_images")
          .delete()
          .in("variant_id", ownedIds);
        if (deleteImagesError) throw deleteImagesError;

        const paths = (images || [])
          .map((image) => storagePathFromUrl(image.image_url))
          .filter(Boolean);
        if (paths.length > 0) await deleteProductImages(paths);

        const { error: deleteVariantsError } = await supabase
          .from("product_variants")
          .delete()
          .eq("product_id", productId)
          .in("id", ownedIds);
        if (deleteVariantsError) throw deleteVariantsError;
      }
    }

    // 8. Accessories (full replacement, deduped).
    if (accessories !== undefined) {
      await updateProductAccessories(productId, dedupeAccessories(accessories));
    }
  } catch (error) {
    // Clean up uploads that never got referenced by a database row.
    const orphanPaths = uploadedPaths.filter((path) => !referencedPaths.has(path));
    if (orphanPaths.length > 0) {
      try {
        await deleteProductImages(orphanPaths);
      } catch (cleanupError) {
        console.error("Storage cleanup failed:", cleanupError);
      }
    }
    throw error;
  }
}
