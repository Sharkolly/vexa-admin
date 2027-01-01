import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { AxiosError } from "axios";

import Swal from "sweetalert2";

import API from "../../../api/api";
import { useAuthContextStore } from "../../../store/useAuthContext";
import { useQueryProduct } from "../../../lib/useQuery";
import { categories } from "../../../data/categories";
import toast from "react-hot-toast";
import axios from "axios";

type userCategoryAndSubCategory = {
  category: string;
  subCategory: string;
};

const SignUp = () => {
  const {
    emailOnChange,
    firstNameOnChange,
    lastNameOnChange,
    passwordOnChange,
    email,
    firstName,
    lastName,
    password,
  } = useAuthContextStore();

  const { data: availableCategories, isLoading: isLoadingAvailableCategories } =
    useQueryProduct("/available-subcategories");
  const { data } = useQueryProduct("/get-all-banks");
  const allBanks = data?.data?.data || [];

  const CategoriesAvailable = availableCategories?.data || [];

  const [selectedCategory, setSelectedCategory] = useState<string>("groceries");

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1); 
  const [phoneNumber, setPhoneNumber] = useState("");
  const [userBankName, setUserBankName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [registeredBusinessName, setRegisteredBusinessName] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [businessCacNumber, setBusinessCacNumber] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [businessState, setBusinessState] = useState("lagos");

  const [bankName, setBankName] = useState({
    name: "Access Bank",
    code: "044",
  });
  const [accountNumber, setAccountNumber] = useState<string>("");

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [isFetchingBankDetails, setIsFetchingBankDetails] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  // const [errorBankDetails, setErrorBankDetails] = useState("");

  const navigate = useNavigate();
  const timerRef = useRef<number | null>(null);

  const accountName = `${lastName} ${firstName}`.trim();

  useEffect(() => {
    const fetchUserAccountName = async (
      accountNumber: string,
      bankCode: string,
    ) => {
      try {
        setUserBankName("");
        setIsFetchingBankDetails(true);
        const { data } = await API.post(`/get-user-bank-name`, {
          accountNumber,
          bankCode,
        });

        setUserBankName(data?.data?.data?.account_name);

        // const BankAccountName = data?.data?.data?.account_name;

        // const checkNameAndBankNameValidation =
        //   BankAccountName.toLowerCase().includes(firstName.toLowerCase()) &&
        //   BankAccountName.toLowerCase().includes(lastName.toLowerCase());

        // if (checkNameAndBankNameValidation === false) {
        //   toast.error(`Bank name doesn't match your full name.`);
        //   // setUserBankName('')
        //   return;
        // }
      } catch (error) {
        if (axios.isAxiosError(error)) {
          toast.error(
            error.response?.data?.success == false
              ? "Bank details not found, check your credentials well"
              : "",
            {
              style: {
                minWidth: "350px",
                maxWidth: "500px",
                padding: "16px 20px",
                backgroundColor: "red",
                color: "white",
              },
            },
          );
        }
      } finally {
        setIsFetchingBankDetails(false);
      }
    };
    const timeout = setTimeout(() => {
      if (accountNumber.length === 10 && bankName.code) {
        fetchUserAccountName(accountNumber, bankName.code);
      }
    }, 500);

    return () => clearTimeout(timeout);
  }, [accountNumber, bankName.code, firstName, lastName]);

  const [selectedCategoryAndSubCategory, setSelectedCategoryAndSubCategory] =
    useState<userCategoryAndSubCategory[]>([]);

  const activeCategory =
    Array.isArray(CategoriesAvailable) &&
    CategoriesAvailable.find(
      // const activeCategory = availableCategories.find(
      (c: { slug: string }) => c.slug === selectedCategory,
    );

  const categoryOnChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newCat = e.target.value;
    setSelectedCategory(newCat);

    const newCategoryObj = categories.find(
      (c: { slug: string }) => c.slug === newCat,
    );
    if (!newCategoryObj) return;
  };

  const handleCheckboxChange = (value: string) => {
    setSelectedCategoryAndSubCategory((prev) => {
      const exists = prev.some(
        (item) =>
          item.category === selectedCategory && item.subCategory === value,
      );

      if (!exists && prev.length >= 2) {
        Swal.fire({
          icon: "error",
          title: "Limit Reached",
          text: "You can only select a maximum of 2 subcategories.",
          confirmButtonColor: "#059669",
        });
        return prev;
      }

      return exists
        ? prev.filter(
            (item) =>
              item.category !== selectedCategory || item.subCategory !== value,
          )
        : [...prev, { category: selectedCategory, subCategory: value }];
    });
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleNextStep = () => {
    setMessage("");
    setIsError(false);

    if (step === 1) {
      if (
        !firstName.trim() ||
        !lastName.trim() ||
        !email.trim() ||
        !phoneNumber.trim()
      ) {
        setIsError(true);
        setMessage("Please fill in all personal and contact details.");
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (
        !businessName.trim() ||
        !businessDescription ||
        selectedCategoryAndSubCategory.length == 0 ||
        !businessAddress ||
        !businessCacNumber ||
        !registeredBusinessName
      ) {
        setIsError(true);
        setMessage("Please fill in your business profile information.");
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (!accountNumber.trim() || accountNumber.length < 10 || !bankName) {
        setIsError(true);
        setMessage(
          "Please enter a valid 10-digit account number and select your bank.",
        );
        return;
      }

      const checkNameAndBankNameValidation =
        userBankName.toLowerCase().includes(firstName.toLowerCase()) &&
        userBankName.toLowerCase().includes(lastName.toLowerCase());

      // const userFullName = `${firstName} ${lastName}`;

      // const checkNameAndBankNameValidation = userBankName
      //   .trim().toLowerCase()
      //   .includes(userFullName.trim().toLowerCase());

        // console.log(userFullName.toLowerCase())
        console.log('bank', userBankName.toLowerCase())

      if (checkNameAndBankNameValidation === false) {
        toast.error(`Bank name doesn't match your full name.`);
        // setUserBankName('')
        return;
      }
      setStep(4);
    }
  };

  const handleBackStep = () => {
    setMessage("");
    setIsError(false);
    if (step === 4) setStep(3);
    else if (step === 3) setStep(2);
    else if (step === 2) setStep(1);
  };

  const submitForm = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!password || password.length < 8) {
      setIsError(true);
      setMessage("Password must be at least 8 characters long.");
      return;
    }

    if (!acceptedTerms) {
      setIsError(true);
      setMessage(
        "You must agree to the Terms of Service to complete registration.",
      );
      return;
    }

    setIsFetching(true);
    setMessage("");
    setIsError(false);

    try {
      const { data } = await API.post(
        "/signup",
        {
          email,
          password,
          firstName,
          lastName,
          phoneNumber,
          businessName,
          businessAddress,
          businessCacNumber,
          businessState,
          registeredBusinessName,
          // category,
          // selectedCategory,
          selectedCategoryAndSubCategory,
          bankName,
          accountNumber,
          accountName,
          businessDescription,
        },
        { withCredentials: true },
      );

      if (data?.token) {
        localStorage.setItem("token", data.token);
      }

      setMessage(data?.message || "Vendor Account Created Successfully!");
      setIsError(false);

      timerRef.current = setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (error: unknown) {
      const err = error as AxiosError<{ message: string; status: boolean }>;
      if (err.response?.status === 429) {
        toast.error(
          err.response?.data.message || "Too many requests. Try again later.",
        );

        return;
      }
      setIsError(true);
      setMessage(
        err.response?.data?.message ||
          "Registration failed. Please verify your details and try again.",
      );
    } finally {
      setIsFetching(false);
    }
  };

  if (isLoadingAvailableCategories) return;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased selection:bg-emerald-600 selection:text-white">
      <main className="min-h-screen grid grid-cols-1 lg:grid-cols-12 ">
        {/* Left Side: Background Image Hero Panel */}
        <section className="relative hidden lg:flex lg:col-span-5 xl:col-span-5 flex-col justify-between p-12 overflow-hidden bg-slate-950 ">
          <div className="absolute inset-0 z-0">
            <img
              src="https://images.unsplash.com/photo-1556742049-0a67dd3f12d4?q=80&w=1200&auto=format&fit=crop"
              alt="Vendor Onboarding background"
              className="w-full h-full object-cover opacity-35 scale-105"
            />
          </div>
          <div className="absolute inset-0 z-10 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
          <img
            src="https://res.cloudinary.com/daqmey5dq/image/upload/v1791611726/fexa-logo.svg"
            alt="FEXA Logo"
            width="180"
          />

          {/* Glass Card Value Prop */}
          <div className="relative z-20 space-y-4">
            <div className="backdrop-blur-xl bg-white/10 border border-white/15 p-8 rounded-2xl shadow-2xl space-y-4">
              <h2 className="text-2xl font-extrabold text-white tracking-tight leading-snug">
                Power your sales network with automated bank payouts.
              </h2>
              <p className="text-slate-300 text-xs leading-relaxed">
                Connect your verified Nigerian bank account, receive fast
                automatic settlements, and manage inventory seamlessly on FEXA.
              </p>
              <div className="pt-2 border-t border-white/10 space-y-2">
                <div className="flex items-center gap-2.5 text-xs text-slate-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  Direct payouts to all major Nigerian Banks
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  Automated account name identity check
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right Side: Multi-Step Form */}
        <section className="lg:col-span-7 xl:col-span-7 flex flex-col justify-between px-6  smp-10 lg:p-14 bg-white max-md:py-0 ">
          <div className="max-w-xl   w-full mx-auto my-auto space-y-8">
            {/* Header & Login Link */}
            <div className="flex items-center justify-between">
              {/* <NavLink to="/" className="inline-block mb-4"> */}
              <img
                src="https://res.cloudinary.com/daqmey5dq/image/upload/v1791612665/fexa-dark-logo.svg"
                alt="FEXA Logo"
                width="180"
              />

              <p className="text-xs sm:text-sm text-slate-500 ml-auto">
                Already registered?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-emerald-600 hover:text-emerald-700"
                >
                  Sign in
                </Link>
              </p>
            </div>

            {/* Stepper Header (1 -> 2 -> 3 -> 4) */}
            <div>
              <div className="flex items-center justify-between relative z-10 mb-2">
                {/* Step 1 */}
                <div className="flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      step >= 1
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    1
                  </div>
                  <span
                    className={`text-xs font-semibold hidden sm:inline ${step >= 1 ? "text-slate-900" : "text-slate-400"}`}
                  >
                    Contact
                  </span>
                </div>

                <div
                  className={`flex-1 h-0.5 mx-2 ${step >= 2 ? "bg-emerald-600" : "bg-slate-100"}`}
                />

                {/* Step 2 */}
                <div className="flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      step >= 2
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    2
                  </div>
                  <span
                    className={`text-xs font-semibold hidden sm:inline ${step >= 2 ? "text-slate-900" : "text-slate-400"}`}
                  >
                    Business
                  </span>
                </div>

                <div
                  className={`flex-1 h-0.5 mx-2 ${step >= 3 ? "bg-emerald-600" : "bg-slate-100"}`}
                />

                {/* Step 3 */}
                <div className="flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      step >= 3
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    3
                  </div>
                  <span
                    className={`text-xs font-semibold hidden sm:inline ${step >= 3 ? "text-slate-900" : "text-slate-400"}`}
                  >
                    Bank Details
                  </span>
                </div>

                <div
                  className={`flex-1 h-0.5 mx-2 ${step >= 4 ? "bg-emerald-600" : "bg-slate-100"}`}
                />

                {/* Step 4 */}
                <div className="flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      step === 4
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    4
                  </div>
                  <span
                    className={`text-xs font-semibold hidden sm:inline ${step === 4 ? "text-slate-900" : "text-slate-400"}`}
                  >
                    Security
                  </span>
                </div>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={submitForm} className="space-y-5">
              {/* STEP 1: IDENTITY & CONTACT */}
              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                      Personal & Contact Info
                    </h1>
                    <p className="text-xs text-slate-500 mt-1">
                      Enter your personal information and active WhatsApp
                      contact.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        First Name
                      </label>
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={firstNameOnChange}
                        placeholder="e.g. Chukwuma"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 transition-all placeholder:text-slate-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Last Name
                      </label>
                      <input
                        type="text"
                        required
                        value={lastName}
                        onChange={lastNameOnChange}
                        placeholder="e.g. Adebayo"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 transition-all placeholder:text-slate-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={emailOnChange}
                      placeholder="chukwuma@example.com"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 transition-all placeholder:text-slate-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone / WhatsApp Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+234 801 234 5678"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 transition-all placeholder:text-slate-400"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-xs tracking-wider uppercase shadow-md shadow-emerald-600/20 active:scale-[0.99] transition-all mt-2"
                  >
                    Proceed to Business Info &rarr;
                  </button>
                </div>
              )}

              {/* STEP 2: BUSINESS PROFILE */}
              {step === 2 && (
                <div className="space-y-6  overflow-y-scroll h-[65vh] ">
                  <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                      Business Profile
                    </h1>
                    <p className="text-xs text-slate-500 mt-1">
                      Provide your registered store details.
                    </p>
                  </div>

                  <div className="hidde">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Public Business Name
                    </label>
                    <input
                      type="text"
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="e.g. Apex Ventures Nigeria"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 transition-all placeholder:text-slate-400"
                    />
                  </div>
                  <div className="hidde">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Registered Business Name
                    </label>
                    <input
                      type="text"
                      required
                      value={registeredBusinessName}
                      onChange={(e) =>
                        setRegisteredBusinessName(e.target.value)
                      }
                      placeholder="e.g. Fola's Gadgets"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 transition-all placeholder:text-slate-400"
                    />
                  </div>
                  <div className="hidde">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Business Operating Address
                    </label>
                    <input
                      type="text"
                      required
                      value={businessAddress}
                      onChange={(e) => setBusinessAddress(e.target.value)}
                      placeholder="e.g. 12 Goodness Plaza, Computer Village, Ikeja, Lagos, Nigeria"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 transition-all placeholder:text-slate-400"
                    />
                  </div>
                  <div className="hidde">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Business Description
                    </label>
                    <span className="text-[11px] font-medium text-gray-400">
                      {businessDescription.length}/160
                    </span>
                    <textarea
                      rows={3}
                      required
                      maxLength={160}
                      value={businessDescription}
                      onChange={(e) => setBusinessDescription(e.target.value)}
                      placeholder="A short description about your business"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 transition-all placeholder:text-slate-400"
                    ></textarea>
                  </div>

                  <div className="hidde">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Business CAC Registration Number{" "}
                      <span className="text-[11px]   text-slate-400 ">
                        ( To be verified by the admin, it must be valid)
                      </span>
                    </label>
                    <input
                      type="text"
                      required
                      value={businessCacNumber}
                      onChange={(e) => setBusinessCacNumber(e.target.value)}
                      placeholder="e.g. RC 123456"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 transition-all placeholder:text-slate-400"
                    />
                  </div>

                  <div className="hidde">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Business State Location
                    </label>
                    <select
                      name="location"
                      id=""
                      value={businessState}
                      onChange={(e) => {
                        console.log(e.target.value);
                        setBusinessState(e.target.value);
                      }}
                      className="w-full border px-3.5 py-2.5 border-slate-200 bg-slate-50 rounded-lg text-sm focus:outline-none"
                    >
                      <option value="lagos">Lagos</option>
                      <option value="ogun">Ogun</option>
                      <option value="oyo">Oyo</option>
                      <option value="ondo">Ondo</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Business Category
                    </label>
                    {CategoriesAvailable.length > 0 ? (
                      <select
                        value={selectedCategory}
                        onChange={(e) => {
                          categoryOnChange(e);
                          // handleOnChange(e);
                        }}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 transition-all capitalize cursor-pointer"
                      >
                        {CategoriesAvailable.map(
                          (category: { slug: string; name: string }) => (
                            <option key={category.slug} value={category.slug}>
                              {category.name}
                            </option>
                          ),
                        )}
                      </select>
                    ) : (
                      <div>
                        <p className="text-sm mt-2 text-gray-500">
                          No available business category at the moment, Please
                          try again later.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3 items-center mt-3">
                    {selectedCategoryAndSubCategory
                      .filter(
                        (item, index, self) =>
                          index ===
                          self.findIndex((t) => t.category === item.category),
                      )
                      .map((cat) => (
                        <p
                          key={cat.category}
                          className="border-emerald-600 capitalize px-3.5 py-2 border rounded-lg text-sm transition-all cursor-pointer select-none bg-emerald-50/50 text-slate-900 font-medium"
                        >
                          {cat.category}
                        </p>
                      ))}
                  </div>

                  <div className=" mt-4">
                    <label className="block text-xs font-semibold text-slate-700 mb-3">
                      Business Sub Category
                    </label>
                    {CategoriesAvailable.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        {activeCategory?.subCategories?.map(
                          (sub: { slug: string; name: string }) => {
                            const isChecked =
                              selectedCategoryAndSubCategory.some(
                                (item) =>
                                  item.category === selectedCategory &&
                                  item.subCategory === sub.slug,
                              );

                            return (
                              <label
                                key={sub.slug}
                                className={`flex items-center gap-2.5 px-3.5 py-2.5 bg-slate-50 border rounded-lg text-sm transition-all cursor-pointer select-none      ${
                                  isChecked
                                    ? "border-emerald-600 bg-emerald-50/50 text-slate-900 font-medium"
                                    : "border-slate-200 text-slate-700 hover:border-slate-300"
                                }
                         
                            `}
                              >
                                <input
                                  type="checkbox"
                                  value={sub.slug}
                                  checked={isChecked}
                                  onChange={() =>
                                    handleCheckboxChange(sub.slug)
                                  }
                                  className="w-4 h-4 text-emerald-600 bg-white border-slate-300 rounded focus:ring-emerald-600 focus:ring-2 cursor-pointer accent-emerald-600"
                                />
                                <span className="capitalize text-xs sm:text-sm truncate">
                                  {sub.name}
                                </span>
                              </label>
                            );
                          },
                        )}
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm mt-2 text-gray-500">
                          No available business sub category at the moment,
                          Please try again later.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3 items-center mt-3">
                    {selectedCategoryAndSubCategory.map((cat) => (
                      <p
                        key={`${cat.category}-${cat.subCategory}`}
                        className="border-emerald-600 capitalize  px-3.5 py-2 border rounded-lg text-sm transition-all cursor-pointer select-none  bg-emerald-50/50 text-slate-900 font-medium"
                      >
                        {cat.subCategory}
                      </p>
                    ))}
                  </div>

                  <div className="flex gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={handleBackStep}
                      className="w-1/3 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold text-xs tracking-wider uppercase transition-all"
                    >
                      &larr; Back
                    </button>
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="w-2/3 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-xs tracking-wider uppercase shadow-md shadow-emerald-600/20 active:scale-[0.99] transition-all"
                    >
                      Proceed to Bank Info &rarr;
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: BANK DETAILS */}
              {step === 3 && (
                <div className="space-y-4">
                  <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                      Bank & Payout Setup
                    </h1>
                    <p className="text-xs text-slate-500 mt-1">
                      Enter your bank account details for settlement payouts.
                    </p>
                  </div>

                  {/* Explicit Name Match Warning / Requirement Banner */}
                  <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 leading-relaxed">
                    <p className="font-bold flex items-center gap-1.5 mb-1 text-amber-800">
                      <svg
                        className="w-4 h-4 text-amber-600 shrink-0 fill-current"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                          clipRule="evenodd"
                        />
                      </svg>
                      Important Bank Verification Rule:
                    </p>
                    Your bank account full name{" "}
                    <strong>must be the exact same</strong> as the First Name
                    and Last Name you provided (
                    <strong>
                      {lastName || "Last"} {firstName || "First"}
                    </strong>
                    ). Payouts will fail if the names do not match.
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Select Bank
                    </label>
                    {allBanks.length > 0 ? (
                      <select
                        value={bankName.code}
                        onChange={(e) => {
                          const selectedBank = allBanks.find(
                            (bank: { name: string; code: string }) =>
                              bank.code === e.target.value,
                          );
                          if (selectedBank) setBankName(selectedBank);
                        }}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 transition-all cursor-pointer"
                      >
                        {allBanks.length > 0 ? (
                          allBanks.map(
                            (bank: { name: string; code: string }) => (
                              <>
                                <option
                                  key={bank.name}
                                  value={bank.code}
                                  className="capitalize"
                                >
                                  {bank.name}
                                </option>
                              </>
                            ),
                          )
                        ) : (
                          <div>
                            <h1>
                              The bank names are not loaded yet, please refresh
                              or try again
                            </h1>
                          </div>
                        )}
                      </select>
                    ) : (
                      <div>
                        <p className="text-sm mt-2 text-gray-500">
                          Lists of banks are not available at the moment, Please
                          try again later..
                        </p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Account Number (10 Digits)
                    </label>
                    <input
                      type="text"
                      required
                      disabled={allBanks.length > 0 ? false : true}
                      maxLength={10}
                      value={accountNumber}
                      onChange={(e) =>
                        setAccountNumber(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="0123456789"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 transition-all placeholder:text-slate-400 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Account Holder Full Name
                    </label>
                    <input
                      type="text"
                      disabled
                      value={
                        accountNumber.length == 10 ? userBankName : accountName
                      }
                      placeholder="First Name Last Name"
                      className="w-full px-3.5 py-2.5 uppercase bg-slate-100 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 cursor-not-allowed select-none"
                    />
                    <p className="text-[11px] text-slate-500 mt-1 hidden font-medium">
                      Locked to First Name + Last Name (
                      <strong>
                        {/* {lastName || "Last"} */}
                        {/* {firstName || "First"} */}

                        {userBankName}
                      </strong>
                      ). Go back to Step 1 if you need to edit your name.
                    </p>
                  </div>

                  <div className="flex gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={handleBackStep}
                      className="w-1/3 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold text-xs tracking-wider uppercase transition-all"
                    >
                      &larr; Back
                    </button>
                    <button
                      type="button"
                      disabled={isFetchingBankDetails}
                      onClick={handleNextStep}
                      className={` ${isFetchingBankDetails ? "bg-emerald-400 opacity-50 " : ""} w-2/3 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-xs tracking-wider uppercase shadow-md shadow-emerald-600/20 active:scale-[0.99] transition-all`}
                    >
                      Proceed to Security &rarr;
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: SECURITY & TERMS */}
              {step === 4 && (
                <div className="space-y-4">
                  <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                      Account Security
                    </h1>
                    <p className="text-xs text-slate-500 mt-1">
                      Create a password to complete your vendor registration.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={passwordOnChange}
                        placeholder="Min. 8 characters"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 transition-all placeholder:text-slate-400 pr-12"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="terms"
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600 cursor-pointer"
                    />
                    <label
                      htmlFor="terms"
                      className="text-xs text-slate-600 leading-snug cursor-pointer select-none"
                    >
                      I confirm that my account name matches my legal name and
                      agree to the{" "}
                      <a
                        href="#"
                        className="font-semibold text-emerald-600 hover:underline"
                      >
                        Terms of Service
                      </a>{" "}
                      and{" "}
                      <a
                        href="#"
                        className="font-semibold text-emerald-600 hover:underline"
                      >
                        Privacy Policy
                      </a>
                      .
                    </label>
                  </div>

                  <div className="space-y-2 pt-2">
                    <button
                      type="submit"
                      disabled={isFetching}
                      className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-xs tracking-wider uppercase shadow-md shadow-emerald-600/20 active:scale-[0.99] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                    >
                      {isFetching
                        ? "Creating Account..."
                        : "Complete Registration"}
                    </button>
                    <button
                      type="button"
                      onClick={handleBackStep}
                      className="w-full py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
                    >
                      &larr; Back to Bank Details
                    </button>
                  </div>
                </div>
              )}

              {/* Alert Message Banner */}
              {message && (
                <div
                  className={`p-3.5 rounded-xl capitalize border text-xs font-semibold text-center ${
                    isError
                      ? "bg-rose-50 border-rose-200 text-rose-700"
                      : "bg-emerald-50 border-emerald-200 text-emerald-800"
                  }`}
                >
                  {message}
                </div>
              )}
            </form>
          </div>

          <footer className="text-center text-xs text-slate-400 pt-6">
            &copy; {new Date().getFullYear()} VEXA Inc. All rights reserved.
          </footer>
        </section>
      </main>
    </div>
  );
};

export default SignUp;
