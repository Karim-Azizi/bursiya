import { ReactNode } from "react";
import Image from "next/image";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">

      {/* LEFT SIDE — ACADEMIC BRANDING */}
      <div className="hidden lg:flex flex-col justify-between p-14 bg-[radial-gradient(circle_at_top_left,_#4f46e5,_#1e1b4b,_#000)] text-white relative overflow-hidden">

        {/* subtle pattern */}
        <div className="absolute inset-0 opacity-10 bg-[url('/grid.svg')] bg-cover" />

        {/* LOGO */}
        <div className="flex items-center gap-3 z-10">
          <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur flex items-center justify-center border border-white/20 overflow-hidden">
            <Image
              src="/logo.png"
              alt="Bursiya"
              width={36}
              height={36}
              className="object-contain"
            />
          </div>
          <div>
            <h1 className="text-lg font-semibold">Bursiya</h1>
            <p className="text-xs text-gray-300">
              Global Scholarship Platform
            </p>
          </div>
        </div>

        {/* TEXT */}
        <div className="max-w-lg z-10">
          <h2 className="text-5xl font-bold leading-tight mb-6">
            Empowering students worldwide
          </h2>
          <p className="text-gray-300 text-lg leading-relaxed">
            Discover verified scholarships, manage global opportunities, and connect students with institutions across borders.
          </p>
        </div>

        {/* FOOTER */}
        <p className="text-xs text-gray-400 z-10">
          © {new Date().getFullYear()} Bursiya
        </p>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-6">
        {children}
      </div>

    </div>
  );
}