import { Bike, Clock, Mail, MapPin, MessageCircle, Navigation, Phone, Store, type LucideIcon } from "lucide-react";
import { useMenu } from "../context/MenuContext";
import { useNow } from "../hooks/useNow";
import { cn } from "../utils/cn";
import { getLocalDay, getOpenStatus } from "../utils/hours";
import { formatPrice } from "../utils/format";
import { FacebookIcon, InstagramIcon } from "./SocialIcons";
import { Reveal } from "./Reveal";

function ContactRow({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  href: string;
}) {
  const isExternal = href.startsWith("http");
  return (
    <li>
      <a
        href={href}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noopener noreferrer" : undefined}
        className="group -m-2 flex items-start gap-4 rounded-2xl p-2 transition hover:bg-white/5"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brand/30 bg-brand/10 text-brand transition duration-300 group-hover:bg-brand group-hover:text-ink">
          <Icon className="h-5 w-5" />
        </span>
        <span className="min-w-0">
          <span className="block text-[11px] font-bold uppercase tracking-widest text-white/40">{label}</span>
          <span className="mt-0.5 block break-words font-semibold text-white/90">{value}</span>
        </span>
      </a>
    </li>
  );
}

export function InfoSection() {
  const now = useNow();
  const { settings } = useMenu();
  const status = getOpenStatus(now, settings.openingHours, settings.timezone, settings.storeStatus);
  const today = getLocalDay(now, settings.timezone);
  const whatsappLink = `https://wa.me/${settings.whatsappNumber.replace(/\D/g, "")}`;
  const addressText = [settings.address, settings.cityWilaya].filter(Boolean).join(', ');

  return (
    <section id="infos" className="scroll-mt-16 px-4 pb-24 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <div className="mb-10 text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-brand">Infos pratiques</p>
            <h2 className="font-display mt-2 text-5xl uppercase leading-none sm:text-6xl">
              Horaires <span className="gold-text">&amp;</span> Contact
            </h2>
          </div>
        </Reveal>

        <div className="grid items-stretch gap-6 md:grid-cols-2">
          {/* Opening hours */}
          <Reveal>
            <div className="card-premium h-full p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display flex items-center gap-3 text-3xl uppercase">
                  <Clock className="h-6 w-6 text-brand" />
                  Horaires
                </h3>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-wider",
                    status.isOpen ? "bg-brand/15 text-brand" : "bg-red-500/15 text-red-400",
                  )}
                >
                  {status.label}
                </span>
              </div>

              <ul className="mt-6 divide-y divide-white/10">
                {settings.openingHours.map((day) => {
                  const isToday = day.day === today;
                  return (
                    <li
                      key={day.day}
                      className={cn(
                        "flex items-center justify-between gap-3 py-3.5",
                        isToday ? "text-brand" : "text-white/80",
                      )}
                    >
                      <span className="font-semibold">
                        {day.label}
                        {isToday && (
                          <span className="ml-2 rounded-full bg-brand/15 px-2 py-0.5 align-middle text-[10px] font-extrabold uppercase tracking-wider text-brand">
                            Aujourd’hui
                          </span>
                        )}
                      </span>
                      <span className={cn("tabular-nums", !(day.open && day.close) && "text-white/40")}>
                        {day.open && day.close ? `${day.open} — ${day.close}` : "Fermé"}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-4 text-xs text-white/40">Heure locale ({settings.timezone}).</p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex items-center gap-2 text-brand"><Bike className="h-4 w-4" /><span className="text-xs font-bold uppercase tracking-wider">Livraison</span></div>
                  <p className="mt-2 text-sm font-semibold">{settings.deliveryEnabled ? 'Disponible' : 'Non disponible'}</p>
                  <p className="mt-1 text-xs text-white/55">
                    {settings.deliveryEnabled ? (Number(settings.deliveryFee) > 0 ? `Frais : ${formatPrice(Number(settings.deliveryFee), settings.currency)}` : 'Frais à confirmer') : '—'}
                  </p>
                  {settings.deliveryAreas && <p className="mt-1 text-xs text-white/50">Zones : {settings.deliveryAreas}</p>}
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex items-center gap-2 text-brand"><Store className="h-4 w-4" /><span className="text-xs font-bold uppercase tracking-wider">À emporter</span></div>
                  <p className="mt-2 text-sm font-semibold">{settings.pickupEnabled ? 'Disponible' : 'Non disponible'}</p>
                  <p className="mt-1 text-xs text-white/55">Commandez et récupérez sur place.</p>
                </div>
              </div>
              {settings.deliveryInfo && <p className="mt-3 text-sm text-white/60">{settings.deliveryInfo}</p>}
            </div>
          </Reveal>

          {/* Contact */}
          <div id="contact" className="scroll-mt-24">
            <Reveal delay={120}>
              <div className="card-premium h-full p-6 sm:p-8">
                <h3 className="font-display text-3xl uppercase">Nous trouver</h3>

                <ul className="mt-6 space-y-5">
                  <ContactRow icon={MapPin} label="Adresse" value={addressText || settings.address} href={settings.mapsUrl} />
                  <ContactRow icon={Phone} label="Téléphone" value={settings.phoneDisplay} href={`tel:${settings.phoneHref}`} />
                  {settings.contactNumber2 && <ContactRow icon={Phone} label="Téléphone 2" value={settings.contactNumber2} href={`tel:${settings.contactNumber2.replace(/[^+0-9]/g,'')}`} />}
                  <ContactRow icon={Mail} label="Email" value={settings.email} href={`mailto:${settings.email}`} />
                </ul>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-whatsapp px-6 font-extrabold text-white shadow-[0_12px_30px_-12px_rgba(37,211,102,0.7)] transition duration-300 hover:brightness-110 active:scale-[0.98]"
                  >
                    <MessageCircle className="h-5 w-5" />
                    Commander sur WhatsApp
                  </a>
                  <a
                    href={settings.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost h-14 flex-1 px-6 text-sm"
                  >
                    <Navigation className="h-4 w-4" />
                    Itinéraire
                  </a>
                </div>

                <div className="mt-6 flex items-center gap-3 border-t border-white/10 pt-6">
                  <span className="mr-2 text-xs font-bold uppercase tracking-widest text-white/40">Suivez-nous</span>
                  {settings.instagramUrl && (
                    <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:border-brand hover:text-brand">
                      <InstagramIcon className="h-5 w-5" />
                    </a>
                  )}
                  {settings.facebookUrl && (
                    <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:border-brand hover:text-brand">
                      <FacebookIcon className="h-5 w-5" />
                    </a>
                  )}
                  {settings.tiktokUrl && (
                    <a href={settings.tiktokUrl} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:border-brand hover:text-brand">
                      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.3 0 .59.04.88.1V9.01a6.33 6.33 0 0 0-.88-.06 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.75a4.85 4.85 0 0 1-1.02-.06z"/></svg>
                    </a>
                  )}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
