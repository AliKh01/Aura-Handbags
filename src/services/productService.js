import { supabase } from "../lib/supabase";

const productSelect = `
  id,
  name,
  product_type,
  description,
  price,
  cost_price,
  material,
  dimensions,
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

export async function getAdminProducts() {
  const { data, error } = await supabase
    .from("products")
    .select(productSelect)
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
export async function createProductAccessories(productId, accessories) {
  if (!accessories || accessories.length === 0) return [];

  const accessoriesData = accessories.map((name) => ({
    product_id: productId,
    name: name.trim(),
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
export async function createVariantImages(variantId, images) {
  if (!images || images.length === 0) return [];

  const imagesData = images.map((image, index) => ({
    variant_id: variantId,
    image_url: image.url,
    is_primary: image.is_primary ?? index === 0,
    display_order: index,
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

  // 2. حذف سجلات الصور
  if (variantIds.length > 0) {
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
