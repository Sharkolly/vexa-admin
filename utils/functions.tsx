import type { ProductItem } from "../types/product.types";

export const formatNaira = (amount: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(amount);
  };



export const getPages = (displayedTotalPages: number, displayedCurrentPage: number) => {
        const pages: (number | "...")[] = [];
        if (displayedTotalPages <= 7) {
          for (let i = 1; i <= displayedTotalPages; i++) {
            pages.push(i);
          }
          return pages;
        }
        if (displayedCurrentPage <= 4) {
          return [1, 2, 3, 4, 5, "...", displayedTotalPages];
        }
        if (displayedCurrentPage >= displayedTotalPages - 3) {
          return [
            1,
            "...",
            displayedTotalPages - 4,
            displayedTotalPages - 3,
            displayedTotalPages - 2,
            displayedTotalPages - 1,
            displayedTotalPages,
          ];
        }
        return [
          1,
          "...",
          displayedCurrentPage - 1,
          displayedCurrentPage,
          displayedCurrentPage + 1,
          "...",
          displayedTotalPages,
        ];
      };

    export  const renderStatusBadge = (status: ProductItem["stock"], qty: number) => {
          switch (status) {
            case "in_stock":
              return (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  In Stock {qty}
                </span>
              );
            case "low_stock":
              return (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  Low Stock {qty}
                </span>
              );
            case "out_of_stock":
              return (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  Out of Stock
                </span>
              );
            default:
              return <span />;
          }
        };