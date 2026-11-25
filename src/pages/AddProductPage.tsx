import ProductForm from "../../components/ui/ProductForm";

const AddProductPage = () => {
  return (
    <div className="min-h-screen bg-gray-50">

      <div className="lg:ml-47">        

        <main className="max-md:p-1 md:p-6 mt-16">
          <ProductForm />
        </main>
      </div>
    </div>
  );
};

export default AddProductPage;