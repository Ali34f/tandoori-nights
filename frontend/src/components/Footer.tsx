import Link from "next/link";
import { Clock, Flame, MapPin, Phone } from "lucide-react";
import { RESTAURANT_INFO } from "@/lib/restaurant";

export function Footer() {
  return (
    <footer className="border-t border-[#3E3B59] bg-[#19182B] text-[#D4D2E0]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F0A010] text-[#19182B]">
                <Flame className="h-5 w-5 fill-[#19182B]" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-[#F0A010]">
                  Tandoori <span className="text-white">nights</span>
                </h3>
                <p className="text-xs text-[#F7D7A8]">Preston, Paignton</p>
              </div>
            </div>
            <p className="text-sm text-[#C8C6D4] leading-relaxed">
              Authentic Indian &amp; Bangladeshi clay-oven cuisine, traditional curries,
              and sizzling balti dishes on Torquay Road.
            </p>
            <div className="space-y-1.5 text-sm">
              <p className="flex items-start gap-2 text-[#E4E2F0]">
                <MapPin className="h-4 w-4 text-[#F0A010] shrink-0 mt-0.5" />
                <span>{RESTAURANT_INFO.address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#F0A010] shrink-0" />
                <a
                  href={RESTAURANT_INFO.phoneHref}
                  className="hover:text-[#F0A010] font-bold text-white"
                >
                  {RESTAURANT_INFO.phone}
                </a>
              </p>
            </div>
          </div>

          {/* Hours & Delivery */}
          <div className="space-y-3">
            <h4 className="text-base font-bold text-[#F7D7A8] flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#F0A010]" />
              Opening Times &amp; Delivery
            </h4>
            <ul className="space-y-1.5 text-sm text-[#C8C6D4]">
              <li>
                <span className="text-white font-semibold">Mon, Tue, Thu–Sun:</span>
                <br />
                11:30am – 2:00pm &amp; 5:30pm – 10:30pm
              </li>
              <li className="text-[#FFD16E] font-semibold">
                6 Days a Week (Closed Wednesday)
              </li>
              <li className="pt-1 text-white">
                • £1.00 delivery over £15 (within 3 miles)
              </li>
              <li className="text-[#E4E2F0]">
                • £3.50 delivery to Torquay (over £15)
              </li>
              <li className="text-[#F7D7A8] font-medium">
                • Last delivery order: 10:00pm
              </li>
            </ul>
          </div>

          {/* Order & Account */}
          <div className="space-y-3">
            <h4 className="text-base font-bold text-[#F7D7A8]">
              Order &amp; Dining
            </h4>
            <ul className="space-y-2 text-sm text-[#C8C6D4]">
              <li>
                <Link href="/menu" className="hover:text-[#F0A010]">
                  Full Menu &amp; Customiser
                </Link>
              </li>
              <li>
                <Link href="/offers" className="hover:text-[#F0A010]">
                  £15.95 Set Meal &amp; Offers
                </Link>
              </li>
              <li>
                <Link href="/booking" className="hover:text-[#F0A010]">
                  Book a Table
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="hover:text-[#F0A010]">
                  Track Live Order
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-[#F0A010]">
                  My Order History
                </Link>
              </li>
              <li>
                <Link href="/help" className="hover:text-[#F0A010]">
                  Help &amp; FAQs
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer & Legal */}
          <div className="space-y-3">
            <h4 className="text-base font-bold text-[#F7D7A8]">
              Information &amp; Policies
            </h4>
            <ul className="space-y-2 text-sm text-[#C8C6D4]">
              <li>
                <Link href="/legal/allergens" className="hover:text-[#F0A010]">
                  Allergen Guide (14 Allergens)
                </Link>
              </li>
              <li>
                <Link href="/legal/privacy" className="hover:text-[#F0A010]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/legal/terms" className="hover:text-[#F0A010]">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/legal/cookies" className="hover:text-[#F0A010]">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link href="/reviews" className="hover:text-[#F0A010]">
                  Customer Reviews
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#F0A010]">
                  Contact &amp; Directions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 sm:mt-10 flex flex-col items-center justify-between gap-2 border-t border-[#3E3B59] pt-6 text-center sm:text-left text-xs text-[#A2A0B8] sm:flex-row">
          <p>
            © {new Date().getFullYear()} Tandoori Nights, 286 Torquay Road, Preston, Paignton TQ3 2EU.
          </p>
          <p>
            All Main Meals Include FREE Boiled/Pilau Rice or Plain Naan • £1.95 Upgrades
          </p>
        </div>
      </div>
    </footer>
  );
}
