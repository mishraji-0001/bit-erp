import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-16 bg-bit-ink text-slate-300">
      <div className="container-x grid gap-8 py-12 md:grid-cols-4">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-bit-gold font-bold text-bit-ink">
              BIT
            </span>
            <span className="font-semibold text-white">BIT Unified ERP</span>
          </div>
          <p className="text-sm text-slate-400">
            One integrated platform for academics, examinations, finance, admissions and
            placements across all seven BIT campuses.
          </p>
        </div>
        <div>
          <h4 className="mb-3 font-semibold text-white">Campuses</h4>
          <ul className="space-y-1 text-sm">
            <li><Link href="/campuses/MES">BIT Mesra</Link></li>
            <li><Link href="/campuses/JPR">BIT Jaipur</Link></li>
            <li><Link href="/campuses/PAT">BIT Patna</Link></li>
            <li><Link href="/campuses/DEO">BIT Deoghar</Link></li>
            <li><Link href="/campuses/LAL">BIT Lalpur</Link></li>
            <li><Link href="/campuses/NOI">BIT Noida</Link></li>
            <li><Link href="/campuses/UPOLY">University Polytechnic</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-semibold text-white">Quick Links</h4>
          <ul className="space-y-1 text-sm">
            <li><Link href="/programs">Programs</Link></li>
            <li><Link href="/admissions">Admissions</Link></li>
            <li><Link href="/notices">Notices</Link></li>
            <li><Link href="/placements">Placements</Link></li>
            <li><Link href="/research">Research</Link></li>
            <li><Link href="/login">Student / Staff Login</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-semibold text-white">Support</h4>
          <ul className="space-y-1 text-sm">
            <li>helpdesk@bit.ac.in</li>
            <li>+91 651 2276xxx</li>
            <li>Mon–Sat, 9:00–17:30 IST</li>
          </ul>
          <p className="mt-4 text-xs text-slate-500">
            Demo build · Not an official BIT website.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} BIT Unified ERP (demo). All rights reserved.
      </div>
    </footer>
  );
}
