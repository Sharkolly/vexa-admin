import { Eye, MoreVertical, PackageCheck, PackageX, Power, Trash2 } from "lucide-react";
import type { ReactElement } from "react";
import type { ProductItem } from "../../types/product.types";
import { FeedbackModal } from "./Feedback";
import { ConfirmationModal } from "./PopUp";
import { Link } from "react-router-dom";

type MobileProductsProps = {
  displayedSearchData: {
    data: ProductItem[];
  };
  selectedIds: string[];
  showSuccess: boolean | string;
  setShowSuccess: (value: boolean | string) => void;
  message: string;
  toggleSelectOne: (id: string) => void;
  productToDelete: { _id: string; name: string } | null;
  handleDelete: (id: string) => void;
  setProductToDelete: (product: ProductItem | null) => void;
  isPending: boolean;
  formatNaira: (value: number) => string;
  openOptionsBtn: (id: string) => void;
  renderStatusBadge: (
    stock: "in_stock" | "out_of_stock" | "low_stock",
    stockQuantity: number,
  ) => ReactElement;
  deleteConfirmation: (product: { _id: string; name: string }) => void;
  activeMenuId: string | null;
  toggleStockStatus: (stock: ProductItem["stock"], id: string) => void;
  onEditProduct?: (id: string) => void;
};

const MobileProducts = ({
  displayedSearchData,
  selectedIds,
  showSuccess,
  setShowSuccess,
  message,
  toggleSelectOne,
  productToDelete,
  handleDelete,
  setProductToDelete,
  isPending,
  formatNaira,
  openOptionsBtn,
  renderStatusBadge,
  deleteConfirmation,
  activeMenuId,
  toggleStockStatus,
  onEditProduct,
}: MobileProductsProps) => {
  return (
    <div className="md:hidden flex flex-col gap-3">
      {displayedSearchData?.data.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-gray-400 text-xs">
          No products found matching criteria.
        </div>
      ) : (
        displayedSearchData?.data.map((product: ProductItem) => {
          const isSelected = selectedIds.includes(product._id);
          return (
            <div
              key={product._id}
              className={`bg-white border rounded-xl p-3.5 shadow-2xs space-y-3 transition-colors ${
                isSelected
                  ? "border-emerald-500 bg-emerald-50/20"
                  : "border-gray-200/80"
              }`}
            >
              <div className="flex items-start gap-3">
                {productToDelete && (
                  <ConfirmationModal
                    isLoading={isPending}
                    title={`Delete "${productToDelete.name}"?`}
                    onClose={() => setProductToDelete(null)}
                    onConfirm={() => handleDelete(productToDelete._id)}
                  />
                )}

                {typeof showSuccess == "boolean" && (
                  <FeedbackModal
                    onClose={() => setShowSuccess("")}
                    title={
                      showSuccess
                        ? "Product Deleted!"
                        : "Product deleting failed"
                    }
                    message={message}
                    autoCloseMs={1500}
                    showSuccess={showSuccess}
                  />
                )}

                <div className="flex items-center  justify-between gap-3 w-full">
                  <div className="flex  gap-3 items-start w-full">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelectOne(product._id)}
                      className="mt-1 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                    />

                    <img
                      src={product.images[0] || "/placeholder.png"}
                      alt={product.name}
                      className="w-14 h-14 rounded-lg object-cover border border-gray-200 bg-gray-50 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xs font-bold text-gray-900 truncate">
                        {product.name}
                      </h3>
                      <div className="text-[11px] text-gray-500 capitalize mt-0.5">
                        {product.category} • {product.subCategory}
                      </div>
                      <div className="text-xs font-extrabold text-gray-900 mt-1">
                        {formatNaira(product?.price)}
                      </div>
                    </div>
                  </div>

                  <div className="relative inline-block">
                    <button
                      type="button"
                      onClick={() => openOptionsBtn(product._id)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg
        text-gray-500 transition hover:bg-gray-100 hover:text-gray-900
        focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <MoreVertical size={20} />
                    </button>

                    {activeMenuId === product._id && (
                      <div
                        role="menu"
                        className="absolute right-0 top-full z-50 mt-2 w-48
          overflow-hidden rounded-xl border border-emerald-200
          bg-gray-50  p-1.5 shadow-lg cursor-pointer"
                      >
                        <Link
                          to={`https://vexa-shop.vercel.app/products/${product.category}/${product.subCategory}/${product.slug}/${product._id}`}
                          target="_blank"
                          title="View on Store"
                          className="flex w-full items-center gap-3 rounded-lg
            px-3 py-2.5 text-sm text-gray-600
            transition hover:bg-gray-100 hover:text-gray-900"
                        >
                          <Eye size={17} />
                          <span>View product</span>
                        </Link>

                        <button
                          type="button"
                          role="menuitem"
                          className="flex w-full items-center gap-3 rounded-lg
            px-3 py-2.5 text-sm text-orange-600
            transition hover:bg-orange-50"
                          title="Manage Stock"
                          onClick={() =>
                            toggleStockStatus(product.stock, product._id)
                          }
                        >
                          <div
                            className={`rounded-xl hover:text-gray-800 hover:bg-gray-100 ${
                              product.stock === "out_of_stock"
                                ? "text-red-600"
                                : product.stock === "in_stock"
                                  ? "text-blue-600"
                                  : "text-orange-600"
                            }`}
                            title={`The Stock is ${product.stock}. Tap to change.`}
                          >
                            {product.stock === "low_stock" ||
                            product.stock === "out_of_stock" ? (
                              <PackageX size={18} />
                            ) : (
                              <PackageCheck size={18} />
                            )}
                          </div>
                          <span
                            className={`${
                              product.stock === "out_of_stock"
                                ? "text-red-600"
                                : product.stock === "in_stock"
                                  ? "text-blue-600"
                                  : "text-orange-600"
                            }`}
                          >
                            Manage stock
                          </span>
                        </button>

                        {/* Disable / Enable */}
                        <button
                          type="button"
                          role="menuitem"
                          className="flex w-full items-center gap-3 rounded-lg
            px-3 py-2.5 text-sm text-gray-700
            transition hover:bg-gray-100 opacity-80"
                          title="Disable or Enable product"
                        >
                          <Power size={17} />
                          <span>
                            {product.disabled
                              ? "Enable product"
                              : "Disable product"}
                          </span>
                        </button>

                        <div className="my-1 border-t border-gray-100" />

                        {/* Delete */}
                        <button
                          type="button"
                          title="Delete Product"
                          onClick={() =>
                            deleteConfirmation({
                              _id: product._id,
                              name: product.name,
                            })
                          }
                          className="flex w-full items-center gap-3 rounded-lg
            px-3 py-2.5 text-sm font-medium text-red-600
            transition hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                          <span>Delete product</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
                <div>
                  {renderStatusBadge(product.stock, product.stockQuantity)}
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/admin/products/edit/${product._id}`}
                    onClick={(e) => {
                      if (onEditProduct) {
                        e.preventDefault();
                        onEditProduct(product._id);
                      }
                    }}
                    className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold px-3 py-1 rounded-md text-xs active:scale-95 transition-all"
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                    <span>Edit</span>
                  </Link>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};

export default MobileProducts;
