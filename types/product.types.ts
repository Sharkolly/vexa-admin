export type ProductItem =  {
  _id: string;
  name: string;
  slug: string;
  price: number;
  discount: number;
  category: string;
  subCategory: string;
  condition: string;
  stock: "in_stock" | "low_stock" | "out_of_stock";
  stockQuantity: number;
  images: string[];
  vendorName?: string;
  createdAt: string;
  disabled: boolean;
}