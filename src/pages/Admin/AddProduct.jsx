function AddProduct({ onClose, onSuccess }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">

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

        <p className="text-sm text-[#999486]">
          Product form will be added here.
        </p>

      </div>
    </div>
  );
}

export default AddProduct;