import Image from "next/image";
import { CmsLoginForm } from "@/features/cms/components/auth/CmsLoginForm";
export default function CmsLoginPage() {
  return (
    <main className="cms-login">
      <section className="cms-login-card cms-card">
        <Image
          src="/images/Logo_EGI-Media.webp"
          alt="EGI Media"
          width={194}
          height={104}
          unoptimized
          priority
        />
        <h1>EGI Media CMS</h1>
        <CmsLoginForm />
      </section>
    </main>
  );
}
