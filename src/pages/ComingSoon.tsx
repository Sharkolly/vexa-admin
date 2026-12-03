import React from "react";
import { Link } from "react-router-dom";
import { Clock, ArrowLeft } from "lucide-react";

interface VendorComingSoonProps {
  title?: string;
  subtitle?: string;
  backTo?: string;
  backLabel?: string;
}

const VendorComingSoon: React.FC<VendorComingSoonProps> = ({
  title = "Coming Soon",
  subtitle = "This vendor section is currently under development and will be available shortly.",
  backTo = "/my-products",
  backLabel = "Back to My Products",
}) => {
  return (
    <div className="h-screen justify-center items-center  bg-slate-50 text-slate-900 p-4 sm:p-6 flex flex-col">
        <div className=''>

        
      {/* Page Title & Breadcrumb */}
      <div className="hidden flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h1 className="text-xl font-bold text-slate-900">{title}</h1>

        <nav
          aria-label="Breadcrumb"
          className="text-xs font-medium text-slate-500"
        >
          <ol className="flex items-center gap-1.5">
            <li>
              <span className="text-emerald-600">Home</span>
            </li>
            <li className="text-slate-400">/</li>
            <li>
              <span className="text-emerald-600">Vendor</span>
            </li>
            <li className="text-slate-400">/</li>
            <li className="text-slate-400">{title}</li>
          </ol>
        </nav>
      </div>

      {/* Centered Coming Soon Card */}
      <div className="flex-1 flex items-center justify-center py-10">
        <div className="bg-whit  borde border-slate-200/90 rounded-2xl shadow-2xs max-w-md w-full p-7 sm:p-8 text-center space-y-4">
          <div className="h-14 w-14 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/70 flex items-center justify-center mx-auto">
            <Clock className="h-7 w-7" />
          </div>

          <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
            Coming Soon
          </span>

          <div className="space-y-1.5">
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              {title}
            </h2>
            <p className="text-sm text-slate-500 leading-relaxed">
              {subtitle}
            </p>
          </div>

          <div className="pt-2">
            <Link
              to={backTo}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium shadow-2xs transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{backLabel}</span>
            </Link>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default VendorComingSoon;