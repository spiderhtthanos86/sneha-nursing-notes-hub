import { Link } from "react-router-dom";
import { Clock, Mail, MapPin, Phone, ShieldAlert } from "lucide-react";
import { EDUCATOR_EMAIL, SOCIAL_LINKS } from "../utils/socialLinks";
import SocialIcon from "../components/SocialIcon";

function PolicyShell({ tag, title, accent, subtitle, children }) {
  return (
    <>
      <section className="hero-bg py-11">
        <div className="wrap relative z-10">
          <span className="inline-block border border-[#ffffff66] bg-[#ffffff16] rounded-full px-3.5 py-1.5 text-[10px] tracking-[1.7px] font-bold uppercase">
            {tag}
          </span>
          <h1 className="text-[32px] md:text-[42px] font-bold mt-3 mb-2">
            {title} {accent && <span className="text-medgold">{accent}</span>}
          </h1>
          {subtitle && (
            <p className="text-[#e2f2ff] text-[14px] max-w-[650px]">
              {subtitle}
            </p>
          )}
        </div>
      </section>

      <section className="py-12 bg-medpale">
        <div className="wrap max-w-[860px]">
          <div className="bg-white border border-[#e0eaf2] rounded-[15px] p-6 md:p-9 shadow-[0_7px_22px_#173d5b0b] space-y-5 text-[14px] leading-[1.75] text-[#284562]">
            {children}
          </div>
        </div>
      </section>
    </>
  );
}

export function AboutPage() {
  return (
    <PolicyShell
      tag="ABOUT US"
      title="Sneha e-Medical Classes –"
      accent="Nursing Notes Hub"
      subtitle="Empowering nursing and healthcare students across India with clear, exam-oriented study resources."
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 pb-5 border-b border-[#e8f0f8]">
        <img
          src="/assets/sneha-youtube-logo.jpg"
          alt="Sneha e-Medical Classes"
          className="w-24 h-24 rounded-2xl object-cover border-2 border-[#f5d46b] shrink-0"
        />
        <div>
          <span className="text-[10px] tracking-[2px] text-medblue font-bold uppercase">
            EDUCATOR &amp; FOUNDER · SNEHA DIXIT
          </span>
          <h2 className="text-[22px] font-bold text-navy mb-1 mt-0.5">
            Our Nursing Education Mission
          </h2>
          <p className="text-medmuted text-[13px]">
            Built to simplify medical &amp; nursing subjects into clear study
            materials for students across India.
          </p>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-medpale border border-[#dce9f5] text-[13.5px] leading-[1.75] text-[#284562]">
        <p>
          &ldquo;Hi, this side <b>Sneha Dixit</b> — I welcome you to{" "}
          <b>Sneha e-Medical Classes</b>. I am here to provide you abundant
          medical study materials and explain medical and nursing topics in the
          simplest possible form. Have a doubt on any topic? Drop a question
          anytime — I actively reply to student doubts.&rdquo;
        </p>
      </div>

      <p>
        <b>Sneha e-Medical Classes – Nursing Notes Hub</b> is an online digital
        learning platform dedicated to students pursuing{" "}
        <b>B.Sc. Nursing, GNM, ANM, Post Basic B.Sc. Nursing, M.Sc. Nursing</b>,
        and competitive examinations such as <b>AIIMS NORCET</b>, <b>KGMU</b>,{" "}
        <b>SGPGI</b>, <b>DSSSB</b>, and <b>UP CNET</b>.
      </p>
      <p>
        Nursing syllabi cover vast clinical and theoretical concepts—from
        Anatomy &amp; Physiology and Pharmacology to Medical-Surgical Nursing and
        Obstetrics &amp; Gynaecology. Our mission is to simplify complex medical
        topics into structured, high-yield PDF revision notes paired with free
        YouTube video explanations.
      </p>

      <h3 className="text-[18px] font-bold text-navy pt-2">
        Why Students Choose Nursing Notes Hub
      </h3>
      <ul className="list-disc pl-5 space-y-1.5">
        <li>
          <b>Free 2-Page Sample Previews:</b> Inspect formatting and content
          clarity before purchasing any PDF.
        </li>
        <li>
          <b>Zero-Login Instant Checkout:</b> No lengthy signups—pay securely
          via Razorpay UPI, cards, or net banking and download right away.
        </li>
        <li>
          <b>Reliable Order Recovery:</b> Re-download purchased PDFs up to 3
          times using your Order ID and email or phone number.
        </li>
      </ul>

      <div className="pt-2 border-t border-[#e8f0f8]">
        <h3 className="text-[16px] font-bold text-navy mb-2.5">
          Join Sneha e-Medical Classes Online
        </h3>
        <div className="flex flex-wrap gap-2 mb-3">
          {SOCIAL_LINKS.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-1.5 text-[12px] font-bold px-3.5 py-2 rounded-lg border transition-colors ${item.pillClass}`}
            >
              <SocialIcon id={item.id} className="w-4 h-4 shrink-0" />
              {item.label} ↗
            </a>
          ))}
        </div>
        <p className="text-[13px] text-medmuted">
          For academic queries or collaborations:{" "}
          <a
            href={`mailto:${EDUCATOR_EMAIL}`}
            className="text-medblue font-bold hover:underline"
          >
            {EDUCATOR_EMAIL}
          </a>
        </p>
      </div>

      <div className="pt-3 flex flex-wrap gap-3">
        <Link
          to="/#notes"
          className="bg-navy text-white font-bold text-[13px] px-5 py-3 rounded-lg"
        >
          Browse Nursing Notes →
        </Link>
        <a
          href="https://www.youtube.com/@snehaemedicalclasses"
          target="_blank"
          rel="noreferrer"
          className="bg-[#f12c40] text-white font-bold text-[13px] px-5 py-3 rounded-lg"
        >
          Visit YouTube Channel ↗
        </a>
      </div>
    </PolicyShell>
  );
}

export function ContactPage() {
  return (
    <PolicyShell
      tag="CONTACT US"
      title="Student Support &"
      accent="Help Desk"
      subtitle="Have a question about a nursing note, payment confirmation, or PDF download link? Reach out to our team."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-medpale border border-[#dce9f5]">
          <div className="flex items-center gap-2 font-bold text-navy mb-1">
            <Mail className="w-4 h-4 text-medblue" />
            Support &amp; Educator Email
          </div>
          <p className="text-[13px]">Order Support: snehamedicalstudyhub@gmail.com</p>
          <p className="text-[13px] mt-0.5">Queries &amp; Business: {EDUCATOR_EMAIL}</p>
        </div>

        <div className="p-4 rounded-xl bg-medpale border border-[#dce9f5]">
          <div className="flex items-center gap-2 font-bold text-navy mb-1">
            <Phone className="w-4 h-4 text-medblue" />
            Phone / WhatsApp Support
          </div>
          <p className="text-[13px]">+91-94549-47065</p>
        </div>

        <div className="p-4 rounded-xl bg-medpale border border-[#dce9f5]">
          <div className="flex items-center gap-2 font-bold text-navy mb-1">
            <Clock className="w-4 h-4 text-medblue" />
            Response Hours
          </div>
          <p className="text-[13px]">
            Monday – Saturday, 10:00 AM to 7:00 PM IST (Typical reply within 24
            hours)
          </p>
        </div>

        <div className="p-4 rounded-xl bg-medpale border border-[#dce9f5]">
          <div className="flex items-center gap-2 font-bold text-navy mb-1">
            <MapPin className="w-4 h-4 text-medblue" />
            Registered Operating Address
          </div>
          <p className="text-[13px]">
            Sneha e-Medical Classes (Sneha Dixit), Kanpur, Uttar Pradesh, India
          </p>
        </div>
      </div>

      <div className="pt-2">
        <div className="text-[12px] font-bold text-navy mb-2">
          Official Social Channels:
        </div>
        <div className="flex flex-wrap gap-2">
          {SOCIAL_LINKS.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-lg border transition-colors ${item.pillClass}`}
            >
              <SocialIcon id={item.id} className="w-3.5 h-3.5 shrink-0" />
              {item.label} ↗
            </a>
          ))}
        </div>
      </div>

      <div className="p-4 rounded-xl bg-[#f1fbf5] border border-[#bce8ce] text-[13px]">
        <b className="text-navy">Need to re-download a purchased PDF?</b> Try our
        instant{" "}
        <Link to="/recover" className="text-medblue font-bold underline">
          Find My Order / Re-download
        </Link>{" "}
        page first using your Order ID (e.g. <code>SNH-2026-XXXX</code>) and
        Email or Phone number. If your download limit has been exhausted or a
        link failed, email us with your Razorpay Payment ID for prompt
        replacement assistance.
      </div>
    </PolicyShell>
  );
}

export function PrivacyPolicyPage() {
  return (
    <PolicyShell
      tag="LEGAL & PRIVACY"
      title="Privacy"
      accent="Policy"
      subtitle="Effective Date: December 2026 · Applies to Sneha e-Medical Classes – Nursing Notes Hub"
    >
      <p>
        Sneha e-Medical Classes (&ldquo;we&rdquo;, &ldquo;our&rdquo;,
        &ldquo;us&rdquo;) respects the privacy of every student visiting{" "}
        <b>Nursing Notes Hub</b>. This Privacy Policy explains what limited
        information we collect during guest checkout and how we safeguard it.
      </p>

      <h3 className="text-[17px] font-bold text-navy">
        1. Information We Collect
      </h3>
      <p>
        Because we operate a zero-login guest checkout, we only collect the
        details you voluntarily provide when purchasing a digital PDF note:
      </p>
      <ul className="list-disc pl-5 space-y-1">
        <li>Full Name</li>
        <li>Email Address</li>
        <li>WhatsApp / Phone Number</li>
        <li>
          Order &amp; Payment Metadata (Order ID, Razorpay Order ID, Razorpay
          Payment ID, and download count)
        </li>
      </ul>

      <h3 className="text-[17px] font-bold text-navy">
        2. Payment Security
      </h3>
      <p>
        All online payments are processed securely by <b>Razorpay</b>. We do not
        store your UPI PIN, credit/debit card numbers, CVV, or net-banking
        credentials on our servers.
      </p>

      <h3 className="text-[17px] font-bold text-navy">
        3. How We Use Your Information
      </h3>
      <ul className="list-disc pl-5 space-y-1">
        <li>To verify your Razorpay payment and issue a secure temporary PDF download link.</li>
        <li>To allow you to recover and re-download your purchased PDFs via Order Recovery.</li>
        <li>To provide customer support if you experience a technical download issue.</li>
      </ul>

      <h3 className="text-[17px] font-bold text-navy">
        4. Browser Storage (localStorage)
      </h3>
      <p>
        For your convenience, your recent Order ID and note title may be stored
        locally in your browser&apos;s <code>localStorage</code> so you can
        quickly auto-fill the Order Recovery form on the same device.
      </p>

      <h3 className="text-[17px] font-bold text-navy">5. Contact</h3>
      <p>
        For privacy inquiries or data deletion requests, email{" "}
        <b>snehamedicalstudyhub@gmail.com</b>.
      </p>
    </PolicyShell>
  );
}

export function TermsPage() {
  return (
    <PolicyShell
      tag="LEGAL TERMS"
      title="Terms &"
      accent="Conditions"
      subtitle="Please read these terms carefully before purchasing digital PDF notes from Nursing Notes Hub."
    >
      <p>
        By accessing or purchasing digital study material from{" "}
        <b>Sneha e-Medical Classes – Nursing Notes Hub</b>, you agree to be
        bound by the following Terms &amp; Conditions.
      </p>

      <h3 className="text-[17px] font-bold text-navy">
        1. Digital Product License (Personal Study Use Only)
      </h3>
      <p>
        All PDF notes sold on this platform are proprietary educational
        materials of Sneha e-Medical Classes. Each purchase grants a single-user,
        non-transferable license for personal academic study and exam
        preparation. Reselling, redistributing, uploading to public Telegram/WhatsApp
        channels, or commercial sharing of our PDFs is strictly prohibited.
      </p>

      <h3 className="text-[17px] font-bold text-navy">
        2. Delivery &amp; Download Limits
      </h3>
      <p>
        Upon successful payment verification through Razorpay, a temporary
        15-minute presigned download URL is generated. To prevent unauthorized
        link sharing, each paid order is permitted up to{" "}
        <b>3 secure downloads</b> via the checkout screen or the{" "}
        <Link to="/recover" className="text-medblue font-bold underline">
          Find My Order
        </Link>{" "}
        page.
      </p>

      <h3 className="text-[17px] font-bold text-navy">
        3. Educational Disclaimer
      </h3>
      <p>
        Our notes are prepared strictly for nursing and medical exam education.
        They are not a substitute for official clinical guidelines, hospital
        protocols, or licensed medical advice.
      </p>

      <h3 className="text-[17px] font-bold text-navy">
        4. Pricing &amp; Modifications
      </h3>
      <p>
        All prices are listed in Indian Rupees (INR). We reserve the right to
        update note content, pricing, or syllabus coverage at any time without
        prior notice; existing paid orders retain access to their purchased PDF
        within the allowed download quota.
      </p>
    </PolicyShell>
  );
}

export function RefundPolicyPage() {
  return (
    <PolicyShell
      tag="REFUND & CANCELLATION"
      title="Refund & Cancellation"
      accent="Policy"
      subtitle="Clear policy for instant digital PDF downloads."
    >
      <div className="p-4 rounded-xl bg-[#fff8e1] border border-[#f5d46b] text-[#5e4200] flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <b>Digital Product Notice:</b> Because Nursing Notes Hub sells
          instant-access downloadable PDF files, all purchases are{" "}
          <b>non-refundable and non-cancellable</b> once payment is completed
          and the download link is delivered.
        </div>
      </div>

      <h3 className="text-[17px] font-bold text-navy">
        1. Preview Before Purchase
      </h3>
      <p>
        We provide a <b>Free 2-Page Sample PDF</b> button on every note listing
        so students can verify layout, readability, handwriting/formatting, and
        subject depth prior to paying.
      </p>

      <h3 className="text-[17px] font-bold text-navy">
        2. Guaranteed Replacement Links for Technical Issues
      </h3>
      <p>
        If your browser closes immediately after payment, your internet drops,
        or a 15-minute download link expires before your file finishes saving,
        you are guaranteed instant replacement access:
      </p>
      <ul className="list-disc pl-5 space-y-1">
        <li>
          Use the{" "}
          <Link to="/recover" className="text-medblue font-bold underline">
            Find My Order
          </Link>{" "}
          page with your Order ID and Email/Phone to generate up to 3 fresh
          15-minute download links at zero extra cost.
        </li>
        <li>
          If you received a corrupted file, experienced a double charge, or
          used all 3 attempts due to a network failure, email{" "}
          <b>snehamedicalstudyhub@gmail.com</b> with your Order ID and Razorpay
          Payment ID. Our support team will issue a replacement PDF link (or
          refund a verified duplicate payment within 5–7 business days).
        </li>
      </ul>
    </PolicyShell>
  );
}
